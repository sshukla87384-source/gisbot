#!/usr/bin/env bash
# Deploy / update the Get It Sasta stack. Run from the repo root.
#   ./infrastructure/scripts/deploy.sh          # bot + worker + data stores + landing
#   ./infrastructure/scripts/deploy.sh full     # + api + admin panel
set -euo pipefail

PROFILE="${1:-}"
COMPOSE="docker compose --env-file .env -f infrastructure/docker/compose.prod.yml"
[ "$PROFILE" = "full" ] && COMPOSE="$COMPOSE --profile full"

cd "$(dirname "$0")/../.."
# .env holds the master key, DB password and bot token: owner-read only.
chmod 600 .env 2>/dev/null || true

[ -f .env ] || { echo "ERROR: .env missing (copy .env.example and fill it in)"; exit 1; }

# The API needs a JWT secret and the shared schema cannot demand it (the bot
# and worker run without one). Check it here, only for the profile that starts
# the API, so a bot-only deploy is never blocked by a variable it does not use.
if [ "$PROFILE" = "full" ]; then
  JWT_SECRET_VAL="$(grep -E '^JWT_SECRET=' .env | head -n1 | cut -d= -f2- || true)"
  JWT_SECRET_VAL="${JWT_SECRET_VAL%%#*}"; JWT_SECRET_VAL="${JWT_SECRET_VAL//[[:space:]]/}"
  JWT_SECRET_VAL="${JWT_SECRET_VAL//\"/}"; JWT_SECRET_VAL="${JWT_SECRET_VAL//\'/}"
  if [ "${#JWT_SECRET_VAL}" -lt 32 ]; then
    echo "ERROR: JWT_SECRET must be set (32+ chars) in .env for the api — generate one with: openssl rand -hex 32"
    exit 1
  fi
fi

# Sync FIRST. Everything below (nginx template, compose file, Dockerfiles, app
# source) has to come from the revision we are about to deploy — rendering the
# nginx config before the pull shipped the PREVIOUS release's template.
# Re-exec afterwards: git just rewrote this very file underneath the shell.
if [ "${GIS_DEPLOY_SYNCED:-}" != "1" ]; then
  echo "==> Syncing to origin/main"
  git fetch origin && git reset --hard origin/main
  export GIS_DEPLOY_SYNCED=1
  exec "$0" "$@"
fi

# Read one KEY=value from .env: no inline comment, spaces or quotes.
env_value() {
  local v
  v="$(grep -E "^$1=" .env | head -n1 | cut -d= -f2- || true)"
  v="${v%%#*}"; v="${v//[[:space:]]/}"; v="${v//\"/}"; v="${v//\'/}"
  printf '%s' "$v"
}

# Two layouts (see infrastructure/nginx/gis.conf):
#   A) ONE domain  — SHOP_DOMAIN only: site, API, webhooks and the admin panel
#      (under ADMIN_BASE_PATH) all live on the shop's own domain.
#   B) TWO domains — NGINX_DOMAIN as well: api.<domain> / admin.<domain>.
NGINX_DOMAIN="$(env_value NGINX_DOMAIN)"
SHOP_DOMAIN="$(env_value SHOP_DOMAIN)"
SHOP_DOMAIN="${SHOP_DOMAIN#https://}"; SHOP_DOMAIN="${SHOP_DOMAIN#http://}"; SHOP_DOMAIN="${SHOP_DOMAIN%%/*}"
[ -n "$NGINX_DOMAIN" ] || [ -n "$SHOP_DOMAIN" ] || { echo "ERROR: set SHOP_DOMAIN (or NGINX_DOMAIN) in .env"; exit 1; }

# The admin panel under a path of the shop's domain (e.g. /panel). One path
# segment; never a name the site or the API already answers on.
ADMIN_BASE_PATH="$(env_value ADMIN_BASE_PATH)"
ADMIN_BASE_PATH="${ADMIN_BASE_PATH%/}"
if [ -n "$ADMIN_BASE_PATH" ]; then
  if ! printf '%s' "$ADMIN_BASE_PATH" | grep -Eq '^/[A-Za-z0-9][A-Za-z0-9_-]{0,39}$'; then
    echo "ERROR: ADMIN_BASE_PATH must look like /panel (one path segment: letters, digits, - and _)"; exit 1
  fi
  case "$ADMIN_BASE_PATH" in
    /api|/media|/webhooks|/health|/login|/signup|/register|/about|/contact|/privacy|/terms|/refund-policy|/re-sellers|/resellers|/reseller|/shop|/_next)
      echo "ERROR: ADMIN_BASE_PATH=${ADMIN_BASE_PATH} is already a page of the site — pick another name"; exit 1 ;;
  esac
fi
# compose builds the admin panel with this value: hand it the cleaned-up one
# (the shell wins over .env), so nginx and the panel always agree on the path.
export ADMIN_BASE_PATH

# Does a TLS cert for the ROOT domain (landing page) already exist?
HAS_ROOT_CERT=0
if [ -n "$NGINX_DOMAIN" ] && docker run --rm -v gis_certbot_certs:/c alpine test -d "/c/live/${NGINX_DOMAIN}" 2>/dev/null; then
  HAS_ROOT_CERT=1
fi

# The web shop's own domain. Its block is only rendered once its certificate
# exists (get-shop-cert.sh).
HAS_SHOP_CERT=0
HAS_SHOP_WWW=0
if [ -n "$SHOP_DOMAIN" ] && docker run --rm -v gis_certbot_certs:/c alpine test -d "/c/live/${SHOP_DOMAIN}" 2>/dev/null; then
  HAS_SHOP_CERT=1
  # Does the certificate also cover www.<domain>? (certbot lists its names in the renewal file.)
  if docker run --rm -v gis_certbot_certs:/c alpine grep -q "www.${SHOP_DOMAIN}" "/c/renewal/${SHOP_DOMAIN}.conf" 2>/dev/null; then
    HAS_SHOP_WWW=1
  fi
fi

if [ -z "$NGINX_DOMAIN" ]; then
  echo "==> Rendering nginx config — one domain: ${SHOP_DOMAIN} (cert: ${HAS_SHOP_CERT}, admin panel: ${ADMIN_BASE_PATH:-off})"
else
  echo "==> Rendering nginx config for ${NGINX_DOMAIN} (root cert: ${HAS_ROOT_CERT}, shop domain: ${SHOP_DOMAIN:-none} cert: ${HAS_SHOP_CERT}, admin path: ${ADMIN_BASE_PATH:-none})"
fi
# Rendered into a temp file first. It is checked, and only installed after the
# images are built — a failed build must leave the running site as it was.
LIVE_CONF=infrastructure/nginx/gis.rendered.conf
RENDER_TMP="$(mktemp)"
PREV_TMP=""
cleanup() {
  # Interrupted in the middle of the config check: put the live file back.
  if [ -n "$PREV_TMP" ] && [ -f "$PREV_TMP" ]; then cat "$PREV_TMP" > "$LIVE_CONF"; rm -f "$PREV_TMP"; fi
  rm -f "$RENDER_TMP"
}
trap cleanup EXIT
sed -e "s/__DOMAIN__/${NGINX_DOMAIN:-main.invalid}/g" \
    -e "s/__SHOP_DOMAIN__/${SHOP_DOMAIN:-shop.invalid}/g" \
    -e "s#__ADMIN_PATH__#${ADMIN_BASE_PATH:-/admin-off}#g" \
    infrastructure/nginx/gis.conf > "$RENDER_TMP"
if [ -z "$NGINX_DOMAIN" ]; then
  sed -i '/# >>> MAIN_DOMAIN/,/# <<< MAIN_DOMAIN/d' "$RENDER_TMP"
else
  # The catch-all for unknown names belongs to the one-domain layout only.
  sed -i '/# >>> TLS_DEFAULT/,/# <<< TLS_DEFAULT/d' "$RENDER_TMP"
fi
if [ -z "$ADMIN_BASE_PATH" ]; then
  sed -i '/# >>> ADMIN_PATH/,/# <<< ADMIN_PATH/d' "$RENDER_TMP"
fi
if [ "$HAS_SHOP_WWW" != "1" ]; then
  sed -i '/# >>> SHOP_WWW/,/# <<< SHOP_WWW/d' "$RENDER_TMP"
fi
if [ "$HAS_SHOP_CERT" != "1" ]; then
  sed -i '/# >>> SHOP_DOMAIN/,/# <<< SHOP_DOMAIN/d' "$RENDER_TMP"
  if [ -n "$SHOP_DOMAIN" ]; then echo "    (shop domain ${SHOP_DOMAIN} waits for its certificate — run get-shop-cert.sh)"; fi
  if [ -z "$NGINX_DOMAIN" ]; then
    # Nothing would answer on https: leave :443 without a catch-all too, and say so.
    sed -i '/# >>> TLS_DEFAULT/,/# <<< TLS_DEFAULT/d' "$RENDER_TMP"
    echo "    WARNING: no certificate for ${SHOP_DOMAIN} yet — the site answers on http only until get-shop-cert.sh has run"
  fi
fi
if [ "$HAS_ROOT_CERT" != "1" ]; then
  # Remove the landing HTTPS block so nginx starts without the root cert.
  # (The landing page still serves over http until the cert is obtained.)
  sed -i '/# >>> LANDING_HTTPS/,/# <<< LANDING_HTTPS/d' "$RENDER_TMP"
  if [ -n "$NGINX_DOMAIN" ]; then echo "    (landing HTTPS disabled until cert exists — run get-landing-cert.sh)"; fi
fi

# Check the new config INSIDE the running nginx before anything else happens.
# That container also holds whatever other site configs were added to it, so
# this is the only test that sees the real picture. A config nginx refuses
# would take every site on this server down at the next reload — stop here
# instead, with the running site untouched.
if [ -f "$LIVE_CONF" ] && $COMPOSE exec -T nginx true >/dev/null 2>&1; then
  echo "==> Checking the new nginx config"
  PREV_TMP="$(mktemp)"
  cat "$LIVE_CONF" > "$PREV_TMP"
  cat "$RENDER_TMP" > "$LIVE_CONF"
  NGINX_TEST_OK=1
  NGINX_TEST_OUT="$($COMPOSE exec -T nginx nginx -t 2>&1)" || NGINX_TEST_OK=0
  cat "$PREV_TMP" > "$LIVE_CONF"
  rm -f "$PREV_TMP"; PREV_TMP=""
  if [ "$NGINX_TEST_OK" != "1" ]; then
    echo "ERROR: nginx refuses the new config — nothing was changed:"
    echo "$NGINX_TEST_OUT"
    exit 1
  fi
fi

# Build images ONE AT A TIME. Parallel builds (BuildKit bake) can exhaust RAM on
# a single VPS during the heavy Next.js admin build → "connection reset by peer".
echo "==> Building images (sequential)"
BUILD_SVCS="migrate bot worker"
[ "$PROFILE" = "full" ] && BUILD_SVCS="$BUILD_SVCS api admin"
export COMPOSE_BAKE=false
for svc in $BUILD_SVCS; do
  echo "  -> building $svc"
  $COMPOSE build --pull "$svc"
done
# Images are built: install the new nginx config. Written INTO the mounted file
# (compose bind-mounts this single file; replacing it with a new file left the
# running nginx reading the old copy for ever).
cat "$RENDER_TMP" > "$LIVE_CONF"
# A running nginx does not re-read its config by itself. Before the containers
# are swapped, so the new routes are already there when the new bot registers
# its webhook — and once more after, for a first start.
$COMPOSE exec -T nginx nginx -s reload >/dev/null 2>&1 || true
echo "==> Applying stack"; $COMPOSE up -d --remove-orphans
$COMPOSE exec -T nginx nginx -s reload >/dev/null 2>&1 || true

# Reclaim space: drop old images + build cache left by previous builds (safe — never touches volumes).
#
# NOT `docker image prune -af`. That removes every image no container is
# currently using, daemon-wide — on a VPS that also hosts anything else, one
# deploy of THIS stack deleted that service's images too, and it could not be
# restarted without pulling them again. Scoped to dangling layers (unreferenced
# by definition) plus images labelled with this compose project.
COMPOSE_PROJECT=gis # must match `name:` in compose.prod.yml
echo "==> Pruning old images & build cache (project: ${COMPOSE_PROJECT})"
docker image prune -f >/dev/null 2>&1 || true
docker image prune -af --filter "label=com.docker.compose.project=${COMPOSE_PROJECT}" >/dev/null 2>&1 || true
docker builder prune -af >/dev/null 2>&1 || true

echo "==> Waiting for bot health"
for i in $(seq 1 30); do
  if $COMPOSE ps bot --format '{{.Health}}' 2>/dev/null | grep -q healthy; then
    echo "==> Healthy."; $COMPOSE ps; exit 0
  fi
  sleep 2
done
echo "WARNING: bot not healthy after 60s — check: $COMPOSE logs bot"
$COMPOSE ps

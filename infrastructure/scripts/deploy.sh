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

NGINX_DOMAIN="$(grep -E '^NGINX_DOMAIN=' .env | head -n1 | cut -d= -f2- || true)"
NGINX_DOMAIN="${NGINX_DOMAIN%%#*}"          # drop any inline comment
NGINX_DOMAIN="${NGINX_DOMAIN//[[:space:]]/}"
NGINX_DOMAIN="${NGINX_DOMAIN//\"/}"
NGINX_DOMAIN="${NGINX_DOMAIN//\'/}"
[ -n "$NGINX_DOMAIN" ] || { echo "ERROR: set NGINX_DOMAIN in .env"; exit 1; }

# Does a TLS cert for the ROOT domain (landing page) already exist?
HAS_ROOT_CERT=0
if docker run --rm -v gis_certbot_certs:/c alpine test -d "/c/live/${NGINX_DOMAIN}" 2>/dev/null; then
  HAS_ROOT_CERT=1
fi

# Optional: the web shop on its own domain (SHOP_DOMAIN=mystore.com in .env).
# Its block is only rendered once its certificate exists (get-shop-cert.sh).
SHOP_DOMAIN="$(grep -E '^SHOP_DOMAIN=' .env | head -n1 | cut -d= -f2- || true)"
SHOP_DOMAIN="${SHOP_DOMAIN%%#*}"; SHOP_DOMAIN="${SHOP_DOMAIN//[[:space:]]/}"
SHOP_DOMAIN="${SHOP_DOMAIN//\"/}"; SHOP_DOMAIN="${SHOP_DOMAIN//\'/}"
SHOP_DOMAIN="${SHOP_DOMAIN#https://}"; SHOP_DOMAIN="${SHOP_DOMAIN#http://}"; SHOP_DOMAIN="${SHOP_DOMAIN%%/*}"
HAS_SHOP_CERT=0
HAS_SHOP_WWW=0
if [ -n "$SHOP_DOMAIN" ] && docker run --rm -v gis_certbot_certs:/c alpine test -d "/c/live/${SHOP_DOMAIN}" 2>/dev/null; then
  HAS_SHOP_CERT=1
  # Does the certificate also cover www.<domain>? (certbot lists its names in the renewal file.)
  if docker run --rm -v gis_certbot_certs:/c alpine grep -q "www.${SHOP_DOMAIN}" "/c/renewal/${SHOP_DOMAIN}.conf" 2>/dev/null; then
    HAS_SHOP_WWW=1
  fi
fi

echo "==> Rendering nginx config for ${NGINX_DOMAIN} (root cert: ${HAS_ROOT_CERT}, shop domain: ${SHOP_DOMAIN:-none} cert: ${HAS_SHOP_CERT})"
# Rendered into a temp file and then COPIED over the mounted one: compose
# bind-mounts this single file, and replacing it (sed -i makes a new file)
# left the running nginx reading the old copy for ever.
RENDER_TMP="$(mktemp)"
sed -e "s/__DOMAIN__/${NGINX_DOMAIN}/g" -e "s/__SHOP_DOMAIN__/${SHOP_DOMAIN:-shop.invalid}/g" infrastructure/nginx/gis.conf > "$RENDER_TMP"
if [ "$HAS_SHOP_WWW" != "1" ]; then
  sed -i '/# >>> SHOP_WWW/,/# <<< SHOP_WWW/d' "$RENDER_TMP"
fi
if [ "$HAS_SHOP_CERT" != "1" ]; then
  sed -i '/# >>> SHOP_DOMAIN/,/# <<< SHOP_DOMAIN/d' "$RENDER_TMP"
  if [ -n "$SHOP_DOMAIN" ]; then echo "    (shop domain ${SHOP_DOMAIN} waits for its certificate — run get-shop-cert.sh)"; fi
fi
if [ "$HAS_ROOT_CERT" != "1" ]; then
  # Remove the landing HTTPS block so nginx starts without the root cert.
  # (The landing page still serves over http until the cert is obtained.)
  sed -i '/# >>> LANDING_HTTPS/,/# <<< LANDING_HTTPS/d' "$RENDER_TMP"
  echo "    (landing HTTPS disabled until cert exists — run get-landing-cert.sh)"
fi
cat "$RENDER_TMP" > infrastructure/nginx/gis.rendered.conf
rm -f "$RENDER_TMP"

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
echo "==> Applying stack"; $COMPOSE up -d --remove-orphans
# A running nginx does not re-read its config by itself: apply the new routes now.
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

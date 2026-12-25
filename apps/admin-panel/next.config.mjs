// The panel can live under a path of the shop's domain (https://shop.com/panel)
// instead of on a host of its own: ADMIN_BASE_PATH in .env, passed to the build
// as NEXT_PUBLIC_BASE_PATH. One plain path segment, or nothing.
const rawBase = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim().replace(/\/+$/, "");
const basePath = /^\/[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(rawBase) ? rawBase : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  ...(basePath ? { basePath } : {}),
  reactStrictMode: true,
  // The repo has no eslint config at all, so `next build` would stop to offer
  // to create one — keep this until one is added.
  eslint: { ignoreDuringBuilds: true },
  // The workspace typechecks clean, so a type error must fail the build rather
  // than ship. This was how a broken page reached production as a runtime crash.
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const resolvedBasePath = (() => {
  const envBasePath = process.env.NEXT_BASE_PATH || "";
  if (!envBasePath || envBasePath === "/") return "";
  return envBasePath.replace(/\/$/, "");
})();

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    esmExternals: true,
  },
  // Enable static export for GitHub Pages
  output: "export",
  // Base path can be injected via env, derived in CI workflow
  basePath: resolvedBasePath || undefined,
  // Ensure images work without Image Optimization server on static hosting
  images: {
    unoptimized: true,
  },
  // Safer routing on static hosts like GitHub Pages
  trailingSlash: true,
};

export default nextConfig;



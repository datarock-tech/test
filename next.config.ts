import type { NextConfig } from 'next';

// Static export for GitHub Pages: `npm run build` writes the whole site to ./out as plain files.
// GitHub Pages cannot send custom HTTP headers, so the security policy is added to every page
// as a <meta> tag by scripts/postbuild.mjs (see DEPLOYMENT.md).
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,          // /about/ is served from about/index.html on any static host
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false
};

export default nextConfig;

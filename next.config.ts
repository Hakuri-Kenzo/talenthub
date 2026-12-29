import type { NextConfig } from "next";

/**
 * Static export: the site is plain files, so it runs on any free static host
 * (Vercel, Netlify, Cloudflare Pages, GitHub Pages). NEXT_PUBLIC_BASE_PATH is
 * only needed when the site lives in a sub-folder, as it does on GitHub Pages.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  poweredByHeader: false,
};

export default nextConfig;

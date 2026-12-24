import type { NextConfig } from "next";

// Set by the GitHub Pages workflow: the site is served from /<repo-name>/.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",
  basePath,
  trailingSlash: true,
  // The dev-only badge would sit on top of the buttons in the corners. Errors still show.
  devIndicators: false,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

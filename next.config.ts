import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Sandboxed training app — no external image hosts required for MVP */
  webpack: (config, { dev }) => {
    if (dev) {
      // Runtime JSON store must not trigger Fast Refresh / full reloads.
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          "**/node_modules/**",
          "**/.git/**",
          "**/data/**",
          "**/.next/**",
        ],
      };
    }
    return config;
  },
};

export default nextConfig;

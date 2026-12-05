import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turned off on purpose: these two defaults change how pages that read
  // cookies (our login check) work, and we don't need them for this app.
  cacheComponents: false,
  partialPrefetching: false,

  // Native password-hashing package must run as-is on the server.
  serverExternalPackages: ["@node-rs/argon2"],

  // Needed by this Tailwind setup, so keep it as it was.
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
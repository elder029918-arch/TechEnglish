import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Permite abrir el servidor de desarrollo desde el emulador Android (10.0.2.2)
  // y desde un celular en tu red local (192.168.x.x / 10.x.x.x).
  allowedDevOrigins: ["10.0.2.2", "192.168.*.*", "10.*.*.*"],
  partialPrefetching: true,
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

import type { NextConfig } from "next";

const config: NextConfig =
  process.env.NODE_ENV === "production"
    ? { output: "export", images: { unoptimized: true } }
    : {
        compress: false,
        rewrites: async () => [{ source: "/api/:path*", destination: "https://dockpilot-pk7w.onrender.com/:path*" }],
      };

export default config;
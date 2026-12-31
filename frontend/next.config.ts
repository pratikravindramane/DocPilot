import type { NextConfig } from "next";

const config: NextConfig =
  process.env.NODE_ENV === "production"
    ? { output: "export" }
    : {
        compress: false, // compression would buffer the streamed answer
        rewrites: async () => [{ source: "/api/:path*", destination: "http://127.0.0.1:8000/:path*" }],
      };

export default config;

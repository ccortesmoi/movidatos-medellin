import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/datos": ["./data/datos_mvp.json"],
  },
};

export default nextConfig;

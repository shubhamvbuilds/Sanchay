import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sanchay/types", "@sanchay/validators"],
  typedRoutes: true,
};

export default nextConfig;

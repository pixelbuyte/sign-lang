import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mediapipe/hands", "@mediapipe/camera_utils"],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;

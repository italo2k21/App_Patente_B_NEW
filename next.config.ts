import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    'preview-chat-951c626c-1b55-4a52-91da-77efbbe6da2f.space-z.ai',
  ],
};

export default nextConfig;

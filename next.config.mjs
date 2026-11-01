const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "dxqpqgu8s";

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  async rewrites() {
    return [
      {
        source: "/media/:path*",
        destination: `https://res.cloudinary.com/${cloudName}/image/upload/:path*`,
      },
    ];
  },
};

export default nextConfig;
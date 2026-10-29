const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "dxqpqgu8s";

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      {
        source: "/ads.txt",
        destination:
          "https://adstxt-ssp.pubfuture.com/site/6ae37645be5c0e003f88d352/www.gaavconnect.in/ads.txt",
        statusCode: 301,
      },
    ];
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
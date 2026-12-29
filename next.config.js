module.exports = {
  reactStrictMode: false,
  cacheComponents: true,
  // Preserve the existing link prefetch behavior while adopting Cache Components.
  partialPrefetching: false,
  serverExternalPackages: ["discord.js"],
  staticPageGenerationTimeout: 1000,
  experimental: {
    largePageDataBytes: 1028 * 1000,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "reinguide-assets.s3.eu-central-1.wasabisys.com",
      },
      {
        protocol: "https",
        hostname: "s3.eu-central-1.wasabisys.com",
      },
      {
        protocol: "https",
        hostname: "assets.nierrein.guide",
      },
      {
        protocol: "https",
        hostname: "cdn.nierrein.guide",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/loadout/:slug",
        headers: [
          {
            key: "Cache-Control",
            value: "public, maxage=86400",
          },
        ],
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

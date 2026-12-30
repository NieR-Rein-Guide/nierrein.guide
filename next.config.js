module.exports = {
  reactStrictMode: false,
  reactCompiler: true,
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
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        // API routes: cache at CDN edge, revalidate in background
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Database browse pages: short cache with background revalidation
        source: "/database/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=3600",
          },
        ],
      },
      {
        // Characters page
        source: "/characters",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=3600",
          },
        ],
      },
      {
        // Tools pages
        source: "/tools/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=3600",
          },
        ],
      },
    ];
  },
};

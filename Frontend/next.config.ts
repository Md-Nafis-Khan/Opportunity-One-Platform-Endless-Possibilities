import type { NextConfig } from "next";

function resolveApiBaseUrl() {
  const configured = (
    process.env.API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://localhost:5001"
  )
    .trim()
    .replace(/\/+$/, "");

  const withProtocol = /^https?:\/\//i.test(configured)
    ? configured
    : `http://${configured}`;

  return withProtocol.replace(/\/api$/i, "");
}

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  redirects: async () => [
    {
      source: "/user-management",
      destination: "/admin/users",
      permanent: false,
    },
  ],
  rewrites: async () => [
    {
      source: "/api/:path*",
      destination: `${resolveApiBaseUrl()}/api/:path*`,
    },
  ],
};

export default nextConfig;

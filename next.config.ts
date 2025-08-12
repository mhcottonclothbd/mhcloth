/* cSpell:ignore mhsecuredashbordadmin */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'zziwsyhoxfutetnrfnwu.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/product-images/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '54321',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '54321',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async rewrites() {
    return [
      // Human-friendly admin path rewrites to underlying /admin routes
      { source: "/mhsecuredashbordadmin", destination: "/admin" },
      { source: "/mhsecuredashbordadmin/:path*", destination: "/admin/:path*" },
    ];
  },
  async headers() {
    return [
      {
        source: "/_next/static/chunks/webpack.js",
        headers: [
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;

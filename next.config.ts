import type { NextConfig } from "next";

// Browser → Next.js → FastAPI.
// 1. Set API_INTERNAL_URL in Vercel (or Docker) to proxy /api/* to the external FastAPI server.
// 2. In local development without API_INTERNAL_URL, proxies to local FastAPI on http://127.0.0.1:8000.
const API_URL = process.env.API_INTERNAL_URL;

const nextConfig: NextConfig = {
  // Docker images use the standalone server (NEXT_OUTPUT=standalone); `next start` is used locally.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (API_URL) {
      return [{ source: "/api/:path*", destination: `${API_URL.replace(/\/$/, "")}/api/:path*` }];
    }
    if (process.env.NODE_ENV === "development") {
      return [{ source: "/api/:path*", destination: "http://127.0.0.1:8000/api/:path*" }];
    }
    return [];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

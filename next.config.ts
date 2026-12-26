import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

// BUILD_TARGET=native builds a static bundle (out/) for the iOS/Android app shell.
const native = process.env.BUILD_TARGET === "native";

const nextConfig: NextConfig = native
  ? { output: "export", images: { unoptimized: true }, trailingSlash: true }
  : {
      poweredByHeader: false,
      images: { formats: ["image/avif", "image/webp"] },
      async headers() {
        return [{ source: "/:path*", headers: securityHeaders }];
      },
    };

export default nextConfig;

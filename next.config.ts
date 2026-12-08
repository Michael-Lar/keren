import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // One address for search engines: www.kerenlifschitz.com → kerenlifschitz.com
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kerenlifschitz.com" }],
        destination: "https://kerenlifschitz.com/:path*",
        permanent: true,
      },
    ];
  },
  // Hidden exhibition study (lib/study.ts): serve the static pages in public/ at clean URLs
  async rewrites() {
    return [
      { source: "/study", destination: "/study/index.html" },
      { source: "/studystatistics", destination: "/studystatistics/index.html" },
    ];
  },
  images: {
    formats: ["image/webp"],
    // 2048 = the source photos' long edge, so full-screen views on retina screens stay sharp
    deviceSizes: [640, 1080, 1920, 2048],
    imageSizes: [64, 128, 256, 384],
    // 75 (default): hero, tiles, thumbnails. 85: photo grid, lightbox, bio portrait.
    qualities: [75, 85],
  },
};

export default nextConfig;

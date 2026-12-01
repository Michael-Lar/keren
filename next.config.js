/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/webp"],
    // 2048 = the source photos' long edge, so full-screen views on retina screens stay sharp
    deviceSizes: [640, 1080, 1920, 2048],
    imageSizes: [64, 128, 256, 384],
    // 75: tiles, hero, thumbnails. 85: photo grid, lightbox, bio portrait.
    qualities: [75, 85],
  },
};

module.exports = nextConfig;

import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // الصور والفيديوهات بتنحفظ عند الضيف يوم، وبتتجدد بالخلفية لأسبوع، فالموقع بيفتح أسرع بالمرة الثانية
  async headers() {
    return [{ source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
};
export default nextConfig;

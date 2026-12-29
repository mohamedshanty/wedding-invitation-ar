"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useScroll";

type Props = {
  poster: string;
  mobile: string;
  desktop: string;
  alt: string;
  /** يعيد المقطع من أوله (true) أو يشتغل مرة وبيوقف على آخر لقطة (false) */
  loop?: boolean;
  className?: string;
};

/**
 * مقطع فيديو خفيف:
 * - الصورة (poster) بتبين أول، والفيديو ما بينزل إلا لما القسم يقرب من الشاشة.
 * - بينزّل حجم واحد بس: الطولي للجوال أو العرضي للشاشات الكبيرة.
 * - بيشتغل لما يبين وبيوقف لما يطلع من الشاشة.
 * - مع تقليل الحركة أو وضع توفير البيانات: الصورة بس.
 */
export default function LoopVideo({ poster, mobile, desktop, alt, loop = true, className = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // نحدد المصدر لما القسم يقرب (شاشة ونص قبل)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (prefersReducedMotion() || conn?.saveData) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      setSrc(window.matchMedia("(min-width: 768px)").matches ? desktop : mobile);
      io.disconnect();
    }, { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mobile, desktop]);

  // تشغيل وإيقاف حسب الظهور
  useEffect(() => {
    const el = wrapRef.current;
    const v = videoRef.current;
    if (!el || !v || !src) return;
    let played = false;
    const io = new IntersectionObserver((entries) => {
      const vis = entries[0].isIntersecting;
      if (vis) {
        if (!loop && played && v.ended) return;
        v.play().then(() => { played = true; }).catch(() => {});
      } else {
        v.pause();
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [src, loop]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {src && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          playsInline
          loop={loop}
          preload="metadata"
          aria-hidden
          onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { invitation } from "@/invitation.config";
import { prefersReducedMotion } from "./useScroll";
import type { RingsScene } from "./ringsScene";
import { dottedDate } from "@/lib/dates";

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/**
 * الخاتمين على طول الصفحة: طبقة ثابتة فوق الأقسام (ما بتمسك اللمس)، والخواتم على أطراف الشاشة.
 * بقسم الوعد (آخر الصفحة) بيلتقوا بالنص وبيتشابكوا.
 * three.js بتنزل بعد ما الدعوة تنفتح بشوي، عشان ما تزاحم فيديو الافتتاح.
 */
export default function RingsJourney({ opened, finaleId }: { opened: boolean; finaleId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!opened || !invitation.rings.enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return; // بدون WebGL2: ما في خواتم، والصفحة عادي
    const reduced = prefersReducedMotion();
    let scene: RingsScene | null = null;
    let disposed = false;
    let raf = 0;
    let idleRaf = 0;
    let finaleNow = 0;

    const read = () => {
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const page = clamp01(window.scrollY / max);
      const fin = document.getElementById(finaleId);
      // من لما يطل قسم الوعد لآخر سكرول بالصفحة
      const finale = fin ? clamp01((vh - fin.getBoundingClientRect().top) / Math.max(1, fin.offsetHeight)) : 0;
      finaleNow = finale;
      return { page, finale: reduced ? (finale > 0.4 ? 1 : 0) : finale, journey: !reduced };
    };
    const render = () => {
      raf = 0;
      scene?.set(read());
      if (finaleNow > 0.6 && !reduced && !idleRaf) idleRaf = requestAnimationFrame(idle);
    };
    // لفّة هادية بس لما الخاتمين متشابكين وبالشاشة
    const idle = (t: number) => {
      idleRaf = 0;
      if (finaleNow <= 0.6 || !scene) return;
      scene.tick(t);
      idleRaf = requestAnimationFrame(idle);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(render); };
    const onResize = () => { scene?.resize(); onScroll(); };

    const start = async () => {
      try {
        const { createRingsScene } = await import("./ringsScene");
        if (disposed) return;
        scene = createRingsScene(canvas, { idle: !reduced });
        render();
        setLoaded(true);
      } catch { /* بدون خواتم */ }
    };
    const t = window.setTimeout(start, 1400);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      if (idleRaf) cancelAnimationFrame(idleRaf);
      scene?.dispose();
    };
  }, [opened, finaleId]);

  return (
    <canvas ref={canvasRef} aria-hidden
      className={`pointer-events-none fixed inset-0 z-30 h-full w-full transition-opacity duration-[1500ms] ${loaded ? "opacity-100" : "opacity-0"}`} />
  );
}

/** قسم الوعد بآخر الصفحة: هون بيلتقوا الخاتمين وبيتشابكوا، والكلام تحتهم. */
export function RingsPromise({ id }: { id: string }) {
  const r = invitation.rings;
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    setFallback(!document.createElement("canvas").getContext("webgl2"));
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const top = el.getBoundingClientRect().top;
      setShown((window.innerHeight - top) / Math.max(1, el.offsetHeight) > 0.6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  if (!r.enabled) return null;
  return (
    <section id={id} ref={ref} data-hide-cta aria-label={r.title} className="relative h-[220svh] bg-[#14010a]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-end overflow-hidden px-6 pb-[14svh] text-center">
        <div aria-hidden className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 60% 45% at 50% 34%, rgba(200,150,80,.16), transparent 70%)" }} />
        {fallback && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={invitation.media.svg.dayRing} alt="" aria-hidden
            className={`absolute left-1/2 top-[30%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${shown ? "opacity-80" : "opacity-0"}`} />
        )}
        <div className={`relative transition-all duration-1000 ${shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
          <p className="gold-glow font-display text-4xl font-bold text-[#f6e3bb] sm:text-5xl">{r.title}</p>
          <p className="mx-auto mt-4 max-w-sm text-lg leading-relaxed text-ivory/85">{r.body}</p>
          <p dir="ltr" className="mt-5 tracking-[.3em] text-gold">{dottedDate()}</p>
        </div>
      </div>
    </section>
  );
}

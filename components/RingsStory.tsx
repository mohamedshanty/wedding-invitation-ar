"use client";
import { useEffect, useRef, useState } from "react";
import { invitation } from "@/invitation.config";
import { dottedDate } from "@/lib/dates";
import { prefersReducedMotion, range, useScrollProgress } from "./useScroll";
import type { RingsScene } from "./ringsScene";

/**
 * قصة الخاتمين: قسم طويل، والمشهد ثابت بالشاشة وإنت نازل.
 * مكتبة three.js ما بتنزل إلا لما القسم يقرب، والرسم بيوقف لما يطلع من الشاشة.
 * إذا الجهاز ما بيدعم WebGL: بيبين خاتم ذهبي ثابت مكان المشهد.
 */
export default function RingsStory() {
  const r = invitation.rings;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<RingsScene | null>(null);
  const progressRef = useRef(0);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glowRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const wrapRef = useScrollProgress<HTMLElement>((p) => {
    progressRef.current = p;
    sceneRef.current?.setProgress(p);
    // كل سطر بيبين بمرحلته وبيختفي قبل اللي بعده
    const n = r.lines.length;
    lineRefs.current.forEach((el, i) => {
      if (!el) return;
      const a = i / n, b = (i + 1) / n;
      const last = i === n - 1;
      const o = last ? range(p, a, a + 0.08) : Math.min(range(p, a, a + 0.08), 1 - range(p, b - 0.06, b));
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(1 - o) * 18}px, 0)`;
    });
    if (glowRef.current) glowRef.current.style.opacity = String(0.35 + range(p, 0.45, 0.9) * 0.65);
  }, { span: true });

  useEffect(() => {
    if (!r.enabled) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let disposed = false;
    let visible = false;
    let raf = 0;
    const reduced = prefersReducedMotion();

    const loop = (t: number) => {
      sceneRef.current?.tick(t);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf && visible && !reduced) raf = requestAnimationFrame(loop); };

    // نحمّل المكتبة لما القسم يقرب شاشة
    const loadIo = new IntersectionObserver(async (entries) => {
      if (!entries[0].isIntersecting) return;
      loadIo.disconnect();
      const gl = document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl");
      if (!gl) { setFallback(true); return; }
      try {
        const { createRingsScene } = await import("./ringsScene");
        if (disposed) return;
        sceneRef.current = createRingsScene(canvas, { idle: !reduced });
        sceneRef.current.setProgress(progressRef.current);
        setLoaded(true);
        start();
      } catch {
        setFallback(true);
      }
    }, { rootMargin: "100% 0px" });
    loadIo.observe(wrap);

    // الرسم بس وهو بالشاشة
    const visIo = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
    });
    visIo.observe(wrap);

    const onResize = () => sceneRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      loadIo.disconnect();
      visIo.disconnect();
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [r.enabled, wrapRef]);

  if (!r.enabled) return null;

  return (
    <section ref={wrapRef} data-hide-cta className="relative bg-[#14010a]" style={{ height: "340svh" }} aria-label={r.lines.map((l) => l.title).join("، ")}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={glowRef} className="pointer-events-none absolute inset-0 opacity-40" aria-hidden
          style={{ background: "radial-gradient(ellipse 55% 45% at 50% 50%, rgba(217,180,124,.22), rgba(143,20,38,.18) 45%, transparent 75%)" }} />
        <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${loaded ? "opacity-100" : "opacity-0"}`} aria-hidden />
        {fallback && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={invitation.media.svg.dayRing} alt="" aria-hidden className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 opacity-80" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-[9%] px-6 text-center sm:bottom-[11%]">
          {r.lines.map((l, i) => (
            <div key={l.title} ref={(el) => { lineRefs.current[i] = el; }} className="absolute inset-x-0 bottom-0 px-6" style={{ opacity: i === 0 ? 1 : 0 }}>
              <p className="gold-glow font-display text-4xl font-bold text-[#f6e3bb] sm:text-5xl">{l.title}</p>
              {l.body && <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-ivory/85">{l.body}</p>}
              {i === r.lines.length - 1 && (
                <p dir="ltr" className="mt-4 text-xl font-medium tracking-[.3em] text-gold">{dottedDate()}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

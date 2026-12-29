"use client";
import { useEffect, useRef } from "react";

/** true إذا المستخدم مطفّي الحركة من الجهاز */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/** يحوّل قيمة p من مدى [a,b] إلى [0,1] */
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

type Options = {
  /** موضع أعلى العنصر (كنسبة من ارتفاع الشاشة) عند بداية الحركة. 1 = أسفل الشاشة */
  start?: number;
  /** موضع أعلى العنصر عند نهاية الحركة. 0 = أعلى الشاشة، والسالب يعني بعد ما يطلع */
  end?: number;
  /** إذا true: البداية والنهاية تُحسبان على طول العنصر (لأقسام sticky الطويلة) */
  span?: boolean;
};

/**
 * حركة مربوطة بالسكرول: تستدعي onProgress(p) بقيمة من 0 لـ1 حسب موضع العنصر.
 * تشتغل بـ requestAnimationFrame، وما بتعمل re-render لـ React.
 * مع تقليل الحركة: p = 1 مباشرة.
 */
export function useScrollProgress<T extends HTMLElement>(
  onProgress: (p: number, el: T) => void,
  { start = 1, end = 0, span = false }: Options = {},
) {
  const ref = useRef<T | null>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { cb.current(1, el); return; }
    let raf = 0;
    let last = -1;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      let p: number;
      if (span) {
        // من لحظة ما أعلى العنصر يوصل أعلى الشاشة لحد ما أسفله يوصل أسفل الشاشة
        const total = r.height - vh;
        p = total > 0 ? clamp01(-r.top / total) : r.top <= 0 ? 1 : 0;
      } else {
        const a = vh * start;
        const b = vh * end;
        p = clamp01((a - r.top) / (a - b));
      }
      if (Math.abs(p - last) > 0.0005) { last = p; cb.current(p, el); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [start, end, span]);

  return ref;
}

/**
 * مشهد ثابت (sticky): المشهد بيوقف بنص الشاشة، والسكرول بيحرّك الحركة من 0 لـ1.
 * الغلاف (wrapper) بياخد طول = طول المشهد + extraVh من الشاشة، وهاد مسافة الحركة.
 * مع تقليل الحركة أو إذا المشهد أطول من الشاشة: ما في sticky، وp = 1.
 */
export function useStickyScene(onProgress: (p: number, sticky: boolean) => void, extraVh = 1.1) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;
    if (prefersReducedMotion()) { cb.current(1, false); return; }

    let raf = 0;
    let stickyTop = 0;
    let distance = 1;
    let active = false;

    const layout = () => {
      const vh = window.innerHeight;
      const h = stage.offsetHeight;
      active = h <= vh * 0.98;
      if (!active) {
        wrap.style.height = "";
        stage.style.position = "";
        stage.style.top = "";
        return;
      }
      stickyTop = Math.max(12, (vh - h) / 2);
      distance = vh * extraVh;
      wrap.style.height = `${h + distance}px`;
      stage.style.position = "sticky";
      stage.style.top = `${stickyTop}px`;
    };

    const measure = () => {
      raf = 0;
      const r = wrap.getBoundingClientRect();
      if (active) {
        cb.current(clamp01((stickyTop - r.top) / distance), true);
      } else {
        // المشهد أطول من الشاشة: نربط الحركة بمرور العنصر عادي (أعلاه من 90% لأعلى الشاشة)
        const vh = window.innerHeight;
        cb.current(clamp01((vh * 0.9 - r.top) / (vh * 0.9)), false);
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    const onResize = () => { layout(); onScroll(); };

    layout();
    measure();
    const ro = new ResizeObserver(onResize);
    ro.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [extraVh]);

  return { wrapRef, stageRef };
}

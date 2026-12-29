"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function useInView<T extends HTMLElement>(threshold = 0.22) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setInView(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export default function Reveal({ children, className = "", tilt = false, delay = 0 }: { children: ReactNode; className?: string; tilt?: boolean; delay?: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${tilt ? "reveal-tilt" : ""} ${inView ? "in" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ title, dark = true }: { title: string; dark?: boolean }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  const words = title.split(" ");
  return (
    <div ref={ref} className={`mb-10 text-center ${inView ? "in" : ""}`}>
      <h2 aria-label={title} className={`font-display text-4xl font-bold sm:text-5xl ${dark ? "text-ivory gold-glow" : "text-[#4a0915]"}`}>
        {words.map((w, i) => (
          <span key={i} aria-hidden className="title-word" style={{ transitionDelay: `${i * 110}ms` }}>
            {w}{i < words.length - 1 ? "\u00a0" : ""}
          </span>
        ))}
      </h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/svg/divider.svg" alt="" aria-hidden className="title-rule mx-auto mt-4 h-6 w-56 object-contain opacity-90" loading="lazy" />
    </div>
  );
}

export function LaceEdge({ flip = false, dark = false }: { flip?: boolean; dark?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none h-7 w-full opacity-50 ${flip ? "rotate-180" : ""}`}
      style={{
        backgroundImage: `url(${dark ? "/media/svg/lace-edge-dark.svg" : "/media/svg/lace-edge.svg"})`,
        backgroundRepeat: "repeat-x",
        backgroundSize: "auto 100%",
        backgroundPosition: "center",
      }} />
  );
}

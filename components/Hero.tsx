"use client";
import { useRef } from "react";
import { invitation } from "@/invitation.config";
import { dottedDate } from "@/lib/dates";
import { useScrollProgress } from "./useScroll";

export default function Hero({ opened }: { opened: boolean }) {
  const { couple, copy, media, venue } = invitation;
  const bgRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  // وإنت نازل: الإطار بيكبر ويهبط شوي، والأسماء بتطلع لفوق وبتختفي
  const sectionRef = useScrollProgress<HTMLElement>((p) => {
    if (bgRef.current) bgRef.current.style.transform = `translate3d(0, ${p * 12}%, 0) scale(${1 + p * 0.16})`;
    if (textRef.current) {
      textRef.current.style.transform = `translate3d(0, ${-p * 90}px, 0)`;
      textRef.current.style.opacity = String(Math.max(0, 1 - p * 1.5));
    }
    if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, 1 - p * 4));
  }, { start: 0, end: -1 });

  return (
    <section ref={sectionRef} className="relative flex min-h-svh items-center justify-center overflow-hidden">
      <div ref={bgRef} className="absolute inset-0 will-change-transform" aria-hidden>
        <picture>
          <source media="(min-width: 768px)" srcSet={media.heroDesktop} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.heroMobile} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        </picture>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-wine/30 via-transparent to-wine/70" aria-hidden />
      <div ref={textRef} className="relative z-10 mx-auto w-full max-w-[560px] px-6 py-16 text-center will-change-transform">
        <div className={opened ? "hero-in" : "opacity-0"}>
          <p className="hero-line text-base font-light tracking-wide text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,.8)] sm:text-lg" style={{ animationDelay: "0ms" }}>{copy.hero.line}</p>
          <h1 className="gold-glow mt-3 font-display font-bold leading-[1.15] text-[#f6e3bb]">
            <span className="hero-line block text-[4.4rem] sm:text-8xl" style={{ animationDelay: "150ms" }}>{couple.groom.ar}</span>
            <span className="hero-line my-1 block text-4xl text-gold" style={{ animationDelay: "320ms" }}>{couple.joinerAr}</span>
            <span className="hero-line block text-[4.4rem] sm:text-8xl" style={{ animationDelay: "470ms" }}>{couple.bride.ar}</span>
          </h1>
          <p dir="ltr" className="hero-line mt-4 font-script text-4xl text-gold drop-shadow-[0_2px_12px_rgba(0,0,0,.8)] sm:text-5xl" style={{ animationDelay: "650ms" }}>
            {couple.groom.en} {couple.joinerEn} {couple.bride.en}
          </p>
          <p className="hero-line mt-5 text-lg text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]" style={{ animationDelay: "800ms" }}>{copy.hero.invite}</p>
          <p dir="ltr" className="hero-line mt-3 text-xl font-medium tracking-[.22em] text-gold drop-shadow-[0_2px_10px_rgba(0,0,0,.8)] sm:tracking-[.35em]" style={{ animationDelay: "950ms" }}>{dottedDate()}</p>
          <p className="hero-line mt-2 text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]" style={{ animationDelay: "1080ms" }}>{venue.nameAr}</p>
        </div>
      </div>
      {/* مؤشر السكرول تحت الإطار، مش فوقه */}
      <div ref={cueRef} className="absolute inset-x-0 bottom-0 z-10 flex justify-center pb-[max(10px,env(safe-area-inset-bottom))]" aria-hidden>
        <div className={opened ? "fade-up" : "opacity-0"} style={{ animationDelay: "1300ms" }}>
          <div className="scroll-cue flex flex-col items-center gap-0.5 text-gold drop-shadow-[0_2px_8px_rgba(0,0,0,.8)]">
            <span className="text-xs sm:text-sm">{copy.hero.scroll}</span>
            <svg width="16" height="20" viewBox="0 0 20 26" fill="none"><path d="M10 2v20m0 0l-7-7m7 7l7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>
    </section>
  );
}

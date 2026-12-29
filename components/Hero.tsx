import { invitation } from "@/invitation.config";
import { dottedDate } from "@/lib/dates";

export default function Hero({ opened }: { opened: boolean }) {
  const { couple, copy, media, venue } = invitation;
  return (
    <section className="relative flex min-h-svh items-center justify-center overflow-hidden">
      <picture>
        <source media="(min-width: 768px)" srcSet={media.heroDesktop} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.heroMobile} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-b from-wine/30 via-transparent to-wine/70" aria-hidden />
      <div aria-hidden className={`spotlight spotlight-start ${opened ? "on" : ""}`} />
      <div aria-hidden className={`spotlight spotlight-end ${opened ? "on" : ""}`} />
      <div aria-hidden className={`curtain curtain-start ${opened ? "open" : ""}`} />
      <div aria-hidden className={`curtain curtain-end ${opened ? "open" : ""}`} />
      <div className={`relative z-10 mx-auto w-full max-w-[560px] px-6 pb-12 pt-28 translate-y-6 text-center ${opened ? "fade-up" : "opacity-0"}`}>
        <p className="text-base font-light tracking-wide text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,.8)] sm:text-lg">{copy.hero.line}</p>
        <h1 className="gold-glow mt-3 font-display font-bold leading-[1.15] text-[#f6e3bb]">
          <span className="block text-[4.4rem] sm:text-8xl">{couple.groom.ar}</span>
          <span className="my-1 block text-4xl text-gold">{couple.joinerAr}</span>
          <span className="block text-[4.4rem] sm:text-8xl">{couple.bride.ar}</span>
        </h1>
        <p dir="ltr" className="mt-4 font-script text-4xl text-gold drop-shadow-[0_2px_12px_rgba(0,0,0,.8)] sm:text-5xl">
          {couple.groom.en} {couple.joinerEn} {couple.bride.en}
        </p>
        <p className="mt-5 text-lg text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]">{copy.hero.invite}</p>
        <p dir="ltr" className="mt-3 text-xl font-medium tracking-[.22em] sm:tracking-[.35em] text-gold drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]">{dottedDate()}</p>
        <p className="mt-2 text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]">{venue.nameAr}</p>
        <div className="scroll-cue mx-auto mt-5 flex w-fit flex-col items-center gap-1 text-gold" aria-hidden>
          <span className="text-sm">{copy.hero.scroll}</span>
          <svg width="20" height="26" viewBox="0 0 20 26" fill="none"><path d="M10 2v20m0 0l-7-7m7 7l7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </section>
  );
}

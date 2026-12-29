"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { invitation } from "@/invitation.config";
import { eventEnd, eventStart } from "@/lib/dates";
import Reveal, { SectionTitle, useInView } from "./Reveal";
import { prefersReducedMotion, useScrollProgress } from "./useScroll";
import LoopVideo from "./LoopVideo";
import DanceScrub from "./DanceScrub";

/** لقطة الرقصة الأولى: فيديو بعرض الشاشة مع عنوان فوقه، بيتحرك شوي مع السكرول */
export function FirstDance() {
  const m = invitation.moments.firstDance;
  const innerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const ref = useScrollProgress<HTMLElement>((p) => {
    if (innerRef.current) innerRef.current.style.transform = `scale(${1.06 - p * 0.06})`;
    if (textRef.current) textRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 16}px, 0)`;
  }, { start: 1, end: -0.2 });
  const [touch, setTouch] = useState(false);
  useEffect(() => { setTouch(window.matchMedia("(pointer: coarse)").matches); }, []);
  if (!m.enabled && !m.frames.enabled) return null;
  return (
    <section ref={ref} data-hide-cta className="relative overflow-hidden bg-[#1a0207]">
      {/* الصورة فوق والكلام تحتها بشريط غامق، عشان العنوان ما يمر على العروسين أو ذيل الفستان بأي شاشة */}
      <div className="relative h-[66svh] min-h-[360px] overflow-hidden md:h-[min(56.25vw,74svh)]">
        <div ref={innerRef} className="absolute inset-0 origin-[50%_30%] will-change-transform">
          {m.frames.enabled ? (
            <DanceScrub frames={m.frames} poster={m.poster} alt={m.alt} />
          ) : (
            <LoopVideo poster={m.poster} mobile={m.mobile} desktop={m.desktop} alt={m.alt} loop={m.loop} className="h-full w-full" />
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a0207]/70 via-transparent via-60% to-[#1a0207]" aria-hidden />
      </div>
      <div ref={textRef} className="pointer-events-none relative px-6 pb-14 pt-5 text-center will-change-transform sm:pb-16">
        <Reveal>
          <h2 className="gold-glow font-display text-5xl font-bold text-[#f6e3bb] sm:text-6xl">{m.titleAr}</h2>
          <p className="mt-3 text-lg text-ivory/90">{m.captionAr}</p>
          {m.frames.enabled && (
            <p className="mt-4 text-sm tracking-wide text-gold/80">{touch ? m.frames.hintTouch : m.frames.hintDesktop}</p>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function ScheduleItem({ item }: { item: (typeof invitation.schedule)[number] }) {
  const { ref, inView } = useInView<HTMLLIElement>(0.5);
  return (
    <li ref={ref} className={`sched-item relative ${inView ? "in" : ""}`}>
      <span className="sched-dot absolute -start-[2.42rem] top-1.5 h-3 w-3 rounded-full border-2 border-[#b98a4a] bg-[#f7eee6] sm:-start-[2.92rem]" aria-hidden />
      <p dir="ltr" className="text-start text-lg font-semibold tracking-[.2em] text-[#8f1426]">{item.time}</p>
      <h3 className="mt-1 font-display text-2xl font-bold text-[#4a0915]">{item.title}</h3>
      <p className="mt-1 leading-8 text-[#3d0a14]/85">{item.description}</p>
    </li>
  );
}

/** رقم بيعدّ من صفر لقيمته مرة وحدة لما يبين */
function CountUp({ value }: { value: number }) {
  const { ref, inView } = useInView<HTMLParagraphElement>(0.6);
  const [shown, setShown] = useState(0);
  const played = useRef(false);
  useEffect(() => {
    if (!inView) return;
    if (played.current || prefersReducedMotion()) { setShown(value); return; }
    played.current = true;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1600));
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return (
    <p ref={ref} dir="ltr" className="gold-glow font-display text-6xl font-bold tabular-nums text-[#f6e3bb] sm:text-7xl">{shown}</p>
  );
}

export function Schedule() {
  const lineRef = useRef<HTMLSpanElement>(null);
  const listRef = useScrollProgress<HTMLOListElement>((_p, el) => {
    if (!lineRef.current) return;
    if (prefersReducedMotion()) { lineRef.current.style.transform = "none"; return; }
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (window.innerHeight * 0.72 - r.top) / r.height));
    lineRef.current.style.transform = `scaleY(${t})`;
  }, { start: 1.2, end: -3 });
  if (!invitation.schedule.length) return null;
  return (
    <section className="relative bg-wine px-5 py-24 sm:py-28">
      <SectionTitle title={invitation.copy.schedule.title} />
      <Reveal tilt className="paper mx-auto max-w-2xl rounded-md px-7 py-10 sm:px-12">
        <ol ref={listRef} className="relative space-y-9 ps-8 sm:ps-10">
          {/* خط البرنامج: بيترسم من فوق لتحت مع السكرول */}
          <span className="absolute inset-y-0 start-0 w-px bg-[#b98a4a]/25" aria-hidden />
          <span ref={lineRef} className="sched-line absolute inset-y-0 start-0 w-px bg-gradient-to-b from-[#b98a4a] via-[#d9b47c] to-[#b98a4a]" aria-hidden />
          {invitation.schedule.map((item) => <ScheduleItem key={item.time} item={item} />)}
        </ol>
      </Reveal>
    </section>
  );
}

export function Venue() {
  const { venue, copy, media } = invitation;
  const imgRef = useRef<HTMLDivElement>(null);
  const frameRef = useScrollProgress<HTMLElement>((p) => {
    if (imgRef.current) imgRef.current.style.transform = `scale(${1.14 - p * 0.14}) translate3d(0, ${(0.5 - p) * 4}%, 0)`;
  }, { start: 1, end: 0.15 });
  return (
    <section className="relative bg-velvet px-5 py-24 sm:py-28" style={{ backgroundImage: "radial-gradient(ellipse at 50% 100%, rgba(143,20,38,.5), transparent 65%)" }}>
      <SectionTitle title={copy.venue.title} />
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <figure ref={frameRef} className="gold-frame overflow-hidden rounded-sm shadow-[0_35px_70px_rgba(0,0,0,.6)]">
            <div ref={imgRef} className="will-change-transform">
              {invitation.moments.venueEntrance.enabled ? (
                <LoopVideo poster={invitation.moments.venueEntrance.poster} mobile={invitation.moments.venueEntrance.mobile}
                  desktop={invitation.moments.venueEntrance.desktop} alt={media.venueAlt}
                  loop={invitation.moments.venueEntrance.loop} className="aspect-[4/3] w-full" />
              ) : (
                <Image src={media.venue} alt={media.venueAlt} width={1600} height={1200} sizes="(max-width:768px) 92vw, 768px" className="h-auto w-full object-cover" loading="lazy" />
              )}
            </div>
          </figure>
        </Reveal>
        <Reveal className="mt-10 text-center" delay={120}>
          <h3 className="font-display text-4xl font-bold text-ivory">{venue.nameAr}</h3>
          <p className="mt-2 text-lg text-ivory/85">{venue.addressAr}</p>
          <a href={venue.mapUrl} target="_blank" rel="noreferrer"
            className="mt-6 inline-block rounded-full bg-gold px-8 py-3 font-semibold text-[#2b0410] shadow-[0_14px_30px_rgba(0,0,0,.45)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold/70">
            {copy.venue.button}
          </a>
          {venue.mapEmbedUrl && (
            <iframe title={venue.nameAr} src={`${venue.mapEmbedUrl}${venue.mapEmbedUrl.includes("?") ? "&" : "?"}hl=ar`} loading="lazy"
              className="gold-frame mt-8 h-80 w-full rounded-sm" referrerPolicy="no-referrer-when-downgrade" />
          )}
          <div className="mx-auto mt-10 grid max-w-xl gap-4 text-start sm:grid-cols-2">
            {venue.notes.map((n) => (
              <div key={n.title} className="rounded-xl border border-gold/30 bg-wine/40 px-5 py-4 backdrop-blur">
                <h4 className="font-display text-xl font-bold text-gold">{n.title}</h4>
                <p className="mt-1 leading-7 text-ivory/85">{n.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function DressCode() {
  const d = invitation.dressCode;
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  // الأقمشة: الفردي والزوجي بيتحركوا عكس بعض شوي مع السكرول
  const gridRef = useScrollProgress<HTMLDivElement>((p) => {
    itemRefs.current.forEach((el, i) => {
      if (el) el.style.transform = `translate3d(0, ${(p - 0.5) * (i % 2 ? -36 : 36)}px, 0)`;
    });
  }, { start: 1.1, end: -0.2 });
  if (!d.enabled) return null;
  return (
    <section className="relative bg-wine px-5 py-24 sm:py-28">
      <SectionTitle title={invitation.copy.dressCode.title} />
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="mx-auto max-w-xl text-lg leading-9 text-ivory/90">{d.description}</p>
        <div ref={gridRef} className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
          {d.fabrics.map((f, i) => (
            <div key={f.image} ref={(el) => { itemRefs.current[i] = el; }} className="will-change-transform">
            <figure className={`overflow-hidden rounded-md border border-gold/35 shadow-[0_20px_40px_rgba(0,0,0,.5)] ${i % 2 ? "translate-y-3 rotate-[.8deg]" : "-rotate-[.8deg]"}`}>
              <Image src={f.image} alt={f.alt} width={900} height={1125} sizes="(max-width:640px) 44vw, 180px" className="aspect-[4/5] w-full object-cover" loading="lazy" />
              <figcaption className="bg-[#2b0410] py-2.5 text-sm text-gold">{f.captionAr}</figcaption>
            </figure>
            </div>
          ))}
        </div>
        <ul className="mt-12 flex flex-wrap items-start justify-center gap-6" aria-label="ألوان مقترحة">
          {d.colors.map((c) => (
            <li key={c.hex} className="flex flex-col items-center gap-2">
              <span className="h-12 w-12 rounded-full border border-gold/50 shadow-[0_10px_22px_rgba(0,0,0,.5)]" style={{ backgroundColor: c.hex }} aria-hidden />
              <span className="text-sm text-ivory/85">{c.nameAr}</span>
            </li>
          ))}
        </ul>
        <div className="paper mx-auto mt-12 max-w-2xl rounded-md px-7 py-8 text-start sm:px-10">
          {d.rows.map((r) => (
            <p key={r.label} className="border-b border-[#8f1426]/15 py-3 leading-8 last:border-0">
              <strong className="font-display text-lg text-[#8f1426]">{r.label}: </strong>
              <span className="text-[#3d0a14]/90">{r.text}</span>
            </p>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function Wishes() {
  const w = invitation.wishes;
  if (!w.enabled) return null;
  return (
    <section className="relative bg-velvet px-5 py-24 sm:py-28">
      <SectionTitle title={invitation.copy.wishes.title} />
      <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
        {w.items.map((item, i) => (
          <Reveal key={item.title} tilt={i === 1} delay={i * 120}>
            <article className="paper h-full rounded-md px-6 py-8 text-center">
              <h3 className="font-display text-2xl font-bold text-[#8f1426]">{item.title}</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={invitation.media.svg.divider} alt="" aria-hidden loading="lazy" className="mx-auto mt-3 h-4 w-32 object-contain opacity-70" />
              <p className="mt-4 leading-8 text-[#3d0a14]/90">{item.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  const f = invitation.faq;
  if (!f.enabled) return null;
  return (
    <section className="relative bg-wine px-5 py-24 sm:py-28">
      <SectionTitle title={invitation.copy.faq.title} />
      <Reveal className="paper mx-auto max-w-2xl rounded-md px-7 py-4 sm:px-10">
        {f.items.map((item) => (
          <details key={item.q} className="faq border-b border-[#8f1426]/15 last:border-0">
            <summary className="flex items-center justify-between gap-4 py-5 font-display text-xl font-bold text-[#4a0915] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8f1426]/50 rounded">
              {item.q}
              <span className="faq-plus shrink-0 text-2xl leading-none text-[#8f1426]" aria-hidden>+</span>
            </summary>
            <p className="pb-5 leading-8 text-[#3d0a14]/90">{item.a}</p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}

export function Countdown() {
  const c = invitation.copy.countdown;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const start = eventStart().getTime();
  const end = eventEnd().getTime();
  let body: React.ReactNode;
  if (now === null) {
    body = <p className="text-ivory/70">…</p>;
  } else if (now >= end) {
    body = <p className="font-display text-3xl font-bold text-ivory">{c.after}</p>;
  } else if (now >= start - 12 * 3600_000) {
    body = <p className="font-display text-3xl font-bold text-ivory">{c.today}</p>;
  } else {
    const diff = start - now;
    const days = Math.floor(diff / 86400_000);
    const hours = Math.floor((diff % 86400_000) / 3600_000);
    const minutes = Math.floor((diff % 3600_000) / 60_000);
    const units = [
      { value: days, label: c.days },
      { value: hours, label: c.hours },
      { value: minutes, label: c.minutes },
    ];
    body = (
      <div className="flex items-start justify-center gap-6 sm:gap-10" dir="rtl">
        {units.map((u) => (
          <div key={u.label} className="text-center">
            <CountUp value={u.value} />
            <p className="mt-1 text-gold">{u.label}</p>
          </div>
        ))}
      </div>
    );
  }
  return (
    <section className="relative overflow-hidden bg-velvet px-5 py-24 text-center sm:py-28"
      style={{ backgroundImage: "radial-gradient(ellipse at 50% 0%, rgba(143,20,38,.55), transparent 65%)" }}>
      <SectionTitle title={c.title} />
      <Reveal>{body}</Reveal>
      <Reveal delay={150} className="mt-16">
        <p className="text-lg text-ivory/90">{invitation.copy.closing.line}</p>
        <p className="gold-glow mt-4 font-display text-5xl font-bold text-[#f6e3bb]">
          {invitation.couple.groom.ar} {invitation.couple.joinerAr} {invitation.couple.bride.ar}
        </p>
        <p dir="ltr" className="mt-3 font-script text-4xl text-gold">
          {invitation.couple.groom.en} {invitation.couple.joinerEn} {invitation.couple.bride.en}
        </p>
        {invitation.isDemo && <p className="mt-10 text-sm text-ivory/50">نسخة تجريبية — الأسماء والمكان والموعد للعرض فقط</p>}
      </Reveal>
    </section>
  );
}

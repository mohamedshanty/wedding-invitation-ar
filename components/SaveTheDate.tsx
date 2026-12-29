"use client";
import { useRef, useState } from "react";
import { invitation } from "@/invitation.config";
import { downloadIcs, eventParts, fullDateAr, monthNameAr } from "@/lib/dates";
import Reveal, { SectionTitle } from "./Reveal";
import { range, useStickyScene } from "./useScroll";

const WEEKDAYS_SAT_FIRST = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const WEEKDAYS_SUN_FIRST = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function MonthPage({ year, month, eventDay, showRing }: { year: number; month: number; eventDay: number | null; showRing: boolean }) {
  const weekStartsOn = invitation.event.weekStartsOn; // 6=السبت، 0=الأحد
  const headers = weekStartsOn === 6 ? WEEKDAYS_SAT_FIRST : WEEKDAYS_SUN_FIRST;
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const offset = (firstWeekday - weekStartsOn + 7) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <div className="paper absolute inset-0 flex flex-col rounded-b-xl rounded-t-md px-5 pb-5 pt-4 sm:px-7"
      style={{ backgroundImage: `url(${invitation.media.textures.calendarPaper})` }}>
      <div className="flex items-baseline justify-between border-b border-[#8f1426]/20 pb-3">
        <span className="font-display text-3xl font-bold text-[#4a0915]">{monthNameAr(month)}</span>
        <span dir="ltr" className="text-lg font-medium tracking-[.25em] text-[#8f1426]">{year}</span>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[.72rem] font-semibold text-[#8f1426]/80 sm:text-xs">
        {headers.map((d) => <span key={d} className="py-1">{d}</span>)}
      </div>
      <div className="grid flex-1 grid-cols-7 content-start text-center">
        {cells.map((day, i) => (
          <span key={i} className="relative flex aspect-square items-center justify-center text-[.95rem] text-[#3d0a14]/85 sm:text-base">
            {day !== null && (
              <>
                <span className={day === eventDay ? "relative z-10 font-bold text-[#8f1426]" : ""}>{day}</span>
                {day === eventDay && showRing && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={invitation.media.svg.dayRing} alt="" aria-hidden className="day-ring absolute inset-0 m-auto h-[92%] w-[92%] object-contain" />
                )}
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SaveTheDate() {
  const { copy, couple, event } = invitation;
  const p = eventParts();
  const months = Array.from({ length: event.calendarMonthsBefore + 1 }, (_, i) => {
    const total = p.year * 12 + p.month - (event.calendarMonthsBefore - i);
    return { year: Math.floor(total / 12), month: total % 12 };
  });
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);

  // الصفحات بتقلب مع السكرول: كل صفحة بتلف لفوق وبتختفي، وآخر صفحة (شهر العرس) بتضل
  const { wrapRef, stageRef } = useStickyScene((p) => {
    const flips = months.length - 1;
    const q = range(p, 0.06, 0.82) * flips;
    pageRefs.current.forEach((el, i) => {
      if (!el || i >= flips) return;
      const t = Math.min(1, Math.max(0, q - i));
      el.style.transform = `rotateX(${-102 * t}deg)`;
      el.style.opacity = String(1 - range(t, 0.55, 1));
      el.style.visibility = t >= 1 ? "hidden" : "visible";
    });
    const isDone = p >= 0.84;
    if (isDone !== doneRef.current) { doneRef.current = isDone; setDone(isDone); }
  }, 1.3);

  return (
    <section data-hide-cta className="relative bg-velvet px-5 py-24 sm:py-28" style={{ backgroundImage: "radial-gradient(ellipse at 50% 0%, rgba(143,20,38,.55), transparent 65%)" }}>
      <div ref={wrapRef} className="relative">
      <div ref={stageRef} className="mx-auto max-w-md">
        <SectionTitle title={copy.saveTheDate.title} />
        <div className="cal-scene relative">
          {/* رأس التقويم المكتبي */}
          <div className="relative z-30 flex items-center justify-between rounded-t-xl border border-gold/40 bg-[#2b0410] px-6 py-3 shadow-[0_18px_35px_rgba(0,0,0,.5)]">
            <span className="font-display text-2xl font-bold text-gold">{couple.groom.initialAr} {couple.joinerAr} {couple.bride.initialAr}</span>
            <span dir="ltr" className="font-script text-2xl text-gold/90">{couple.groom.en} {couple.joinerEn} {couple.bride.en}</span>
            <span className="absolute inset-x-8 -bottom-1.5 flex justify-between" aria-hidden>
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="h-3.5 w-2 rounded-full border border-gold/80 bg-transparent" />
              ))}
            </span>
          </div>
          <div className="relative aspect-[4/4.4] sm:aspect-[4/4.1]">
            {months.map((m, i) => {
              const isEvent = i === months.length - 1;
              return (
                <div key={`${m.year}-${m.month}`} ref={(el) => { pageRefs.current[i] = el; }}
                  className="cal-page absolute inset-0 will-change-transform"
                  style={{ zIndex: months.length - i, transition: "none" }} aria-hidden={!isEvent}>
                  <MonthPage year={m.year} month={m.month} eventDay={isEvent ? p.day : null} showRing={isEvent && done} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </div>
      <Reveal className="mx-auto max-w-md">
        <p className="mt-8 text-center text-lg leading-8 text-ivory">{fullDateAr()}</p>
        <p className="mt-1 text-center text-ivory/75">{invitation.venue.nameAr}</p>
        <div className="mt-6 text-center">
          <button type="button" onClick={downloadIcs}
            className="rounded-full bg-gold px-8 py-3 font-semibold text-[#2b0410] shadow-[0_14px_30px_rgba(0,0,0,.45)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold/70 focus:ring-offset-2 focus:ring-offset-velvet">
            {copy.saveTheDate.button}
          </button>
        </div>
      </Reveal>
    </section>
  );
}

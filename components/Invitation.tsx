"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { invitation } from "@/invitation.config";
import Cover from "./Cover";
import Hero from "./Hero";
import Letter from "./Letter";
import SaveTheDate from "./SaveTheDate";
import RingsJourney, { RingsPromise } from "./RingsJourney";
import Rsvp from "./Rsvp";
import { Countdown, DressCode, Faq, FirstDance, Schedule, Venue, Wishes } from "./Sections";
import { LaceEdge } from "./Reveal";

export default function Invitation() {
  const [opened, setOpened] = useState(false);
  const [ctaShown, setCtaShown] = useState(false);
  const rsvpWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.classList.toggle("locked", !opened);
    if (!opened) window.scrollTo(0, 0);
    return () => document.body.classList.remove("locked");
  }, [opened]);

  // زر "أكّد حضورك" العائم: بيبين بعد الهيرو، وبيختفي فوق التقويم ونموذج الرد،
  // وبيختفي وإنت نازل بسرعة، وبيرجع لما تطلع لفوق أو توقف السكرول.
  useEffect(() => {
    if (!opened) return;
    const blockers = new Set<Element>();
    const targets = [...document.querySelectorAll("[data-hide-cta]")];
    if (rsvpWrapRef.current) targets.push(rsvpWrapRef.current);
    let overBlocker = false;
    let scrollingDown = false;
    let lastY = window.scrollY;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      setCtaShown(pastHero && !overBlocker && !scrollingDown);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? blockers.add(e.target) : blockers.delete(e.target)));
      overBlocker = blockers.size > 0;
      update();
    }, { rootMargin: "0px 0px -12% 0px" });
    targets.forEach((t) => io.observe(t));
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) { scrollingDown = y > lastY; lastY = y; }
      clearTimeout(idle);
      idle = setTimeout(() => { scrollingDown = false; update(); }, 700);
      update();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); clearTimeout(idle); };
  }, [opened]);

  const onOpened = useCallback(() => setOpened(true), []);

  return (
    <main>
      <Cover onOpened={onOpened} />
      <Hero opened={opened} />
      <LaceEdge />
      <Letter />
      <LaceEdge flip />
      <SaveTheDate />
      <Schedule />
      <FirstDance />
      <Venue />
      <DressCode />
      <Wishes />
      <div ref={rsvpWrapRef}>
        <Rsvp />
      </div>
      <Faq />
      <LaceEdge />
      <Countdown />
      <RingsPromise id="rings-promise" />
      <RingsJourney opened={opened} finaleId="rings-promise" />

      {invitation.rsvp.enabled && opened && (
        <a href="#rsvp" aria-hidden={!ctaShown} tabIndex={ctaShown ? 0 : -1}
          className={`float-cta fixed bottom-4 ${ctaShown ? "" : "hide"} left-1/2 z-40 -translate-x-1/2 rounded-full bg-gold px-6 py-2.5 text-[.95rem] font-semibold text-[#2b0410] shadow-[0_18px_38px_rgba(0,0,0,.55)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold/80`}
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
          {invitation.rsvp.copy.floatingButton}
        </a>
      )}
      {invitation.isDemo && opened && (
        <span className="fixed top-4 start-4 z-40 rounded-full border border-gold/50 bg-wine/60 px-3.5 py-1 text-xs text-gold backdrop-blur">
          نسخة تجريبية
        </span>
      )}
    </main>
  );
}

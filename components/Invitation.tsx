"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { invitation } from "@/invitation.config";
import Cover from "./Cover";
import Hero from "./Hero";
import Letter from "./Letter";
import SaveTheDate from "./SaveTheDate";
import Rsvp from "./Rsvp";
import { Countdown, DressCode, Faq, Schedule, Venue, Wishes } from "./Sections";
import { LaceEdge } from "./Reveal";

export default function Invitation() {
  const [opened, setOpened] = useState(false);
  const [rsvpVisible, setRsvpVisible] = useState(false);
  const rsvpWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.classList.toggle("locked", !opened);
    if (!opened) window.scrollTo(0, 0);
    return () => document.body.classList.remove("locked");
  }, [opened]);

  useEffect(() => {
    const el = rsvpWrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setRsvpVisible(e[0].isIntersecting), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
      <Venue />
      <DressCode />
      <Wishes />
      <div ref={rsvpWrapRef}>
        <Rsvp />
      </div>
      <Faq />
      <LaceEdge />
      <Countdown />

      {invitation.rsvp.enabled && opened && !rsvpVisible && (
        <a href="#rsvp"
          className="fade-up fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-gold px-6 py-2.5 text-[.95rem] font-semibold text-[#2b0410] shadow-[0_18px_38px_rgba(0,0,0,.55)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold/80"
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

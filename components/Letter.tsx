"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { invitation } from "@/invitation.config";
import { useInView } from "./Reveal";

export default function Letter() {
  const { copy, couple, media } = invitation;
  const { ref, inView } = useInView<HTMLDivElement>(0.18);
  const [guest, setGuest] = useState("");
  useEffect(() => { const q = new URLSearchParams(window.location.search); setGuest((q.get("to") || q.get("name") || "").slice(0, 40)); }, []);
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <picture>
        <source media="(min-width: 768px)" srcSet={media.letterBgDesktop} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.letterBgMobile} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <div className="absolute inset-0 bg-wine/45" aria-hidden />
      <div ref={ref} className={`envelope-scene relative z-10 mx-auto max-w-2xl px-5 ${inView ? "in" : ""}`}>
        {/* البطاقة ترتفع من الظرف */}
        <article className={`paper letter-rise relative z-20 mx-auto w-[92%] rounded-[4px] px-7 py-10 text-center sm:px-12 sm:py-12 ${inView ? "in" : ""}`}>
          <div className="pointer-events-none absolute inset-3 border border-[#8f1426]/25" aria-hidden />
          <p className="font-display text-2xl font-bold text-[#4a0915]">{guest ? `عزيزنا ${guest}،` : copy.letter.greeting}</p>
          {copy.letter.paragraphs.map((p) => (
            <p key={p} className="mx-auto mt-5 max-w-md text-[1.05rem] leading-9 text-[#3d0a14]/90">{p}</p>
          ))}
          <p className="mt-6 font-display text-xl font-bold text-[#8f1426]">{copy.letter.closing}</p>
          <p className="mt-3 font-display text-3xl font-bold text-[#4a0915]">
            {couple.groom.ar} {couple.joinerAr} {couple.bride.ar}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.svg.divider} alt="" aria-hidden loading="lazy" className="mx-auto mt-5 h-5 w-48 object-contain opacity-80" />
        </article>
        {/* الظرف أسفل البطاقة */}
        <div className="relative z-10 mx-auto -mt-20 w-full max-w-xl sm:-mt-28" aria-hidden>
          <div className="relative aspect-[1400/940]">
            <Image src={media.envelope.back} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain drop-shadow-[0_35px_45px_rgba(0,0,0,.6)]" />
            <Image src={media.envelope.flapOpen} alt="" width={1400} height={620} sizes="(max-width:640px) 92vw, 576px"
              className="flap-open absolute inset-x-0 top-0 w-full object-contain" />
            <Image src={media.envelope.front} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain" />
            <Image src={media.seal} alt="" width={120} height={120} className="absolute left-1/2 top-[46%] h-20 w-20 -translate-x-1/2 drop-shadow-[0_10px_20px_rgba(0,0,0,.55)] sm:h-24 sm:w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}

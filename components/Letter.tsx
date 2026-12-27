"use client";
import { useRef } from "react";
import Image from "next/image";
import { invitation } from "@/invitation.config";
import { range, useScrollProgress, useStickyScene } from "./useScroll";

/**
 * الرسالة بالظرف، مربوطة بالسكرول:
 * الختم بيختفي ← الغطا المسكّر بيلف لفوق ← الغطا المفتوح بينزل ← الكرت بيطلع من جوّا الظرف.
 * ترتيب الطبقات (من ورا لقدّام): ظهر الظرف، الغطا المفتوح، الكرت، وجه الظرف، الغطا المسكّر، الختم.
 * الكرت محطوط تحت وجه الظرف، وأسفله مقصوص بـ clip-path فما بيبين تحت الظرف أبدًا.
 */
export default function Letter() {
  const { copy, couple, media } = invitation;
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const flapClosedRef = useRef<HTMLDivElement>(null);
  const flapOpenRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);

  const sectionRef = useScrollProgress<HTMLElement>((p) => {
    if (bgRef.current) bgRef.current.style.transform = `translate3d(0, ${(p - 0.5) * -14}%, 0) scale(1.18)`;
  }, { start: 1, end: -1 });

  const { wrapRef, stageRef } = useStickyScene((p, sticky) => {
    let seal: number, closed: number, opened: number, rise: number;
    if (sticky || p >= 1) {
      seal = range(p, 0, 0.2);
      closed = range(p, 0.1, 0.36);
      opened = range(p, 0.34, 0.52);
      rise = range(p, 0.48, 1);
    } else {
      // الشاشة أقصر من المشهد (جوال قصير): الحركة مربوطة بموضع الظرف نفسه.
      // الغطا بيفتح لما الظرف يدخل الشاشة، وبعدها الكرت بيطلع مع استمرار السكرول.
      const vh = window.innerHeight;
      const envTop = envRef.current?.getBoundingClientRect().top ?? vh;
      const e = range(vh * 0.95 - envTop, 0, vh * 0.3);
      seal = range(e, 0, 0.35);
      closed = range(e, 0.2, 0.7);
      opened = range(e, 0.65, 1);
      rise = range(vh * 0.65 - envTop, 0, vh * 0.45);
    }
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    if (sealRef.current) {
      sealRef.current.style.opacity = String(1 - seal);
      sealRef.current.style.transform = `translate(-50%, -50%) scale(${1 + seal * 0.18})`;
    }
    if (flapClosedRef.current) {
      flapClosedRef.current.style.transform = `rotateX(${closed * 90}deg)`;
      flapClosedRef.current.style.visibility = closed >= 1 ? "hidden" : "visible";
    }
    if (flapOpenRef.current) {
      flapOpenRef.current.style.transform = `rotateX(${(1 - opened) * -90}deg)`;
      flapOpenRef.current.style.visibility = opened <= 0 ? "hidden" : "visible";
    }
    const card = cardRef.current;
    const env = envRef.current;
    if (card && env) {
      const overlap = env.offsetHeight * 0.62; // جزء الكرت اللي جوّا الظرف وهو طالع
      const down = Math.max(0, (card.offsetHeight - overlap + 14) * (1 - ease(rise)));
      card.style.transform = `translate3d(0, ${down}px, 0)`;
      card.style.clipPath = `inset(0 0 ${down}px 0)`;
    }
  }, 1.2);

  return (
    <section ref={sectionRef} className="relative overflow-clip py-16 sm:py-24">
      <div ref={bgRef} className="absolute inset-0 will-change-transform" aria-hidden>
        <picture>
          <source media="(min-width: 768px)" srcSet={media.letterBgDesktop} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.letterBgMobile} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
      </div>
      <div className="absolute inset-0 bg-wine/45" aria-hidden />

      <div ref={wrapRef} className="relative">
      <div ref={stageRef} className="relative mx-auto w-full max-w-xl px-5">
        {/* الكرت: نص حقيقي بيكبر مع الكلام */}
        <article ref={cardRef} className="paper relative z-20 mx-auto w-[86%] rounded-[4px] px-6 py-10 text-center will-change-transform sm:px-11 sm:py-12">
          <div className="pointer-events-none absolute inset-2.5 border border-[#b98a4a]/60" aria-hidden />
          <div className="pointer-events-none absolute inset-4 border border-[#b98a4a]/30" aria-hidden />
          <p className="font-display text-2xl font-bold text-[#4a0915]">{copy.letter.greeting}</p>
          {copy.letter.paragraphs.map((t) => (
            <p key={t} className="mx-auto mt-5 max-w-md text-[1.05rem] leading-9 text-[#3d0a14]/90">{t}</p>
          ))}
          <p className="mt-6 font-display text-xl font-bold text-[#8f1426]">{copy.letter.closing}</p>
          <p className="mt-3 font-display text-3xl font-bold text-[#4a0915]">
            {couple.groom.ar} {couple.joinerAr} {couple.bride.ar}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.svg.divider} alt="" aria-hidden loading="lazy" className="mx-auto mt-5 h-5 w-48 object-contain opacity-80" />
          {/* مساحة الكرت اللي بتضل جوّا الظرف */}
          <div className="h-16 sm:h-20" aria-hidden />
        </article>

        {/* الظرف: ما بيعمل stacking context عشان ترتيب z-index يشتغل مع الكرت */}
        <div ref={envRef} className="envelope-scene relative mt-[-41.6%] w-full" style={{ aspectRatio: "1400 / 940" }} aria-hidden>
          <Image src={media.envelope.back} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="z-10 object-contain drop-shadow-[0_35px_45px_rgba(0,0,0,.6)]" />
          <div ref={flapOpenRef} className="flap-open absolute inset-x-0 bottom-full z-[15] w-full" style={{ aspectRatio: "1400 / 620" }}>
            <Image src={media.envelope.flapOpen} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain" />
          </div>
          <Image src={media.envelope.front} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="z-30 object-contain" />
          <div ref={flapClosedRef} className="flap-closed absolute inset-x-0 top-0 z-40 w-full" style={{ aspectRatio: "1400 / 620" }}>
            <Image src={media.envelope.flapClosed} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain" />
          </div>
          <div ref={sealRef} className="absolute left-1/2 z-50 w-[24%]" style={{ top: "65.96%", transform: "translate(-50%, -50%)" }}>
            <Image src={media.seal} alt="" width={160} height={160} className="h-auto w-full drop-shadow-[0_10px_20px_rgba(0,0,0,.55)]" />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

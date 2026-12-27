"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { invitation } from "@/invitation.config";
import { prefersReducedMotion, range, useScrollProgress } from "./useScroll";

/**
 * الرسالة بالظرف، مربوطة بالسكرول:
 * الختم بيختفي ← الغطا المسكّر بيلف لفوق ← الغطا المفتوح بينزل ← الكرت بيطلع من جوّا الظرف.
 * ترتيب الطبقات (من ورا لقدّام): ظهر الظرف، الغطا المفتوح، الكرت، وجه الظرف، الغطا المسكّر، الختم.
 * الكرت محطوط تحت وجه الظرف، وأسفله مقصوص بـ clip-path فما بيبين تحت الظرف أبدًا.
 */
// كل طبقة من الظرف بتتحرك لحالها (مش الظرف كامل) عشان الكرت يقدر يكون بين الطبقات
const ENV_LAYER = {} as const;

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

  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  // الظرف بيبدأ مسكّر، والقسم بيثبت عالشاشة لحد ما تخلص الحركة كلها:
  // الختم بيختفي ← الغطا بيفتح ← الكرت بيطلع من الظرف ← (لو الكرت أطول من الشاشة) بيكمل لفوق، وبعدها السكرول عادي.
  useEffect(() => {
    const wrap = wrapRef.current, stage = stageRef.current, scene = sceneRef.current;
    const card = cardRef.current, env = envRef.current;
    if (!wrap || !stage || !scene || !card || !env) return;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const reduced = prefersReducedMotion();
    let vh = 0, Hc = 0, envTop = 0, He = 0, D = 0, S0 = 0, S1 = 0, Danim = 1, extra = 0;
    let raf = 0;

    const layout = () => {
      vh = window.innerHeight;
      Hc = card.offsetHeight;
      envTop = env.offsetTop;
      He = env.offsetHeight;
      D = Math.max(0, envTop + 8 - card.offsetTop); // قدّيش لازم ينزل الكرت عشان يكون كله جوّا الظرف
      const Hf = envTop + He; // طول المشهد لما الكرت يطلع
      const pad = Math.max(16, vh * 0.04);
      S0 = vh / 2 - (envTop + He / 2); // الظرف المسكّر بنص الشاشة
      S1 = Hf <= vh - pad * 2 ? (vh - Hf) / 2 : pad;
      extra = Math.max(0, S1 + Hf - (vh - pad));
      Danim = vh * 1.3;
      if (reduced) {
        wrap.style.height = "";
        stage.style.position = "relative";
        stage.style.height = "auto";
        scene.style.position = "relative";
        scene.style.transform = "";
        return;
      }
      wrap.style.height = `${vh + Danim + extra}px`;
    };

    const apply = (a: number, e: number) => {
      const seal = range(a, 0.02, 0.16);
      const closed = range(a, 0.12, 0.34);
      const opened = range(a, 0.3, 0.46);
      const rise = ease(range(a, 0.44, 1));
      const cardY = D * (1 - rise);
      const S = S0 + (S1 - S0) * rise - e;
      scene.style.transform = `translate3d(0, ${S}px, 0)`;
      card.style.transform = `translate3d(0, ${cardY}px, 0)`;
      // الكرت ما بيبين تحت الظرف، وما بيبين أبدًا والغطا مسكّر
      const below = Math.max(0, card.offsetTop + cardY + Hc - (envTop + He) + 4);
      card.style.clipPath = `inset(0 0 ${below}px 0)`;
      card.style.visibility = closed > 0.4 ? "visible" : "hidden";
      if (sealRef.current) {
        sealRef.current.style.opacity = String(1 - seal);
        sealRef.current.style.transform = `translate(-50%, -50%) scale(${1 + seal * 0.18})`;
      }
      if (flapClosedRef.current) {
        flapClosedRef.current.style.transform = `perspective(1200px) rotateX(${closed * 90}deg)`;
        flapClosedRef.current.style.visibility = closed >= 1 ? "hidden" : "visible";
      }
      if (flapOpenRef.current) {
        flapOpenRef.current.style.transform = `perspective(1200px) rotateX(${(1 - opened) * -90}deg)`;
        flapOpenRef.current.style.visibility = opened <= 0 ? "hidden" : "visible";
      }
    };

    const measure = () => {
      raf = 0;
      if (reduced) { apply(1, 0); scene.style.transform = ""; card.style.transform = ""; return; }
      const sc = Math.min(Danim + extra, Math.max(0, -wrap.getBoundingClientRect().top));
      apply(Math.min(1, sc / Danim), Math.max(0, sc - Danim));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    const onResize = () => { layout(); measure(); };

    layout();
    measure();
    const ro = new ResizeObserver(onResize);
    ro.observe(card);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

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
      <div ref={stageRef} className="sticky top-0 h-svh">
      <div ref={sceneRef} className="absolute inset-x-0 top-0 mx-auto w-full max-w-xl px-5 will-change-transform">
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
        <div ref={envRef} className="relative mt-[-41.6%] w-full" style={{ aspectRatio: "1400 / 940" }} aria-hidden>
          <Image src={media.envelope.back} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="z-10 object-contain drop-shadow-[0_35px_45px_rgba(0,0,0,.6)]" style={ENV_LAYER} />
          <div ref={flapOpenRef} className="flap-open absolute inset-x-0 bottom-full z-[15] w-full" style={{ aspectRatio: "1400 / 620" }}>
            <Image src={media.envelope.flapOpen} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain" />
          </div>
          <Image src={media.envelope.front} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="z-30 object-contain" style={ENV_LAYER} />
          <div ref={flapClosedRef} className="flap-closed absolute inset-x-0 top-0 z-40 w-full" style={{ aspectRatio: "1400 / 620" }}>
            <Image src={media.envelope.flapClosed} alt="" fill sizes="(max-width:640px) 92vw, 576px" className="object-contain" />
          </div>
          <div ref={sealRef} className="absolute left-1/2 z-50 w-[24%]" style={{ top: "65.96%", transform: "translate(-50%, -50%)" }}>
            <Image src={media.seal} alt="" width={160} height={160} className="h-auto w-full drop-shadow-[0_10px_20px_rgba(0,0,0,.55)]" />
          </div>
        </div>
      </div>
      </div>
      </div>
    </section>
  );
}

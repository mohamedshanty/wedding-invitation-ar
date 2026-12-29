"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { invitation } from "@/invitation.config";
import Glitter from "./Glitter";

type Phase = "cover" | "listening" | "curtain" | "done";

/**
 * الغلاف: نفخ على اللمعة (ميكروفون) أو ضغط.
 * أول ضغطة على جوال HTTPS تطلب الميكروفون؛ الرفض أو الديسكتوب يفتح فورًا،
 * وأثناء الاستماع أي ضغطة ثانية تفتح — الضيف لا يُحبس أبدًا.
 */
export default function Cover({ onOpened }: { onOpened: () => void }) {
  const [phase, setPhase] = useState<Phase>("cover");
  const [isTouch, setIsTouch] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const openedRef = useRef(false);
  const { copy, couple, media } = invitation;

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    setVideoSrc(window.innerWidth < 768 ? media.danceMobile : media.danceDesktop);
  }, [media.danceMobile, media.danceDesktop]);

  const stopMic = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
  }, []);

  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    stopMic();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setPhase("done"); onOpened(); return; }
    setPhase("curtain");
    videoRef.current?.play().catch(() => {});
  }, [onOpened, stopMic]);

  const finishVideo = useCallback(() => { setPhase("done"); onOpened(); }, [onOpened]);

  useEffect(() => () => stopMic(), [stopMic]);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      streamRef.current = stream;
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      let loud = 0;
      setPhase("listening");
      const tick = () => {
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length);
        loud = rms > copy.cover.blowThreshold ? loud + 1 : 0;
        if (loud >= copy.cover.blowFrames) { open(); return; }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      open(); // رُفض الميكروفون: نفتح بالضغطة نفسها
    }
  }, [copy.cover.blowFrames, copy.cover.blowThreshold, open]);

  const handleTap = () => {
    if (phase === "listening") { open(); return; }
    if (phase !== "cover") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canMic = !reduced && isTouch && window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;
    if (canMic) void startListening();
    else open();
  };

  if (phase === "done") return null;

  const opening = phase === "curtain";
  return (
    <div className="fixed inset-0 z-50 h-svh w-screen overflow-hidden bg-wine" role="dialog" aria-modal="true" aria-label={copy.cover.ariaLabel}>
      {/* فيديو رقصة العرسين بملء الشاشة خلف الستارة */}
      {videoSrc && (
        <video ref={videoRef} src={videoSrc} poster={isTouch ? media.heroMobile : media.heroDesktop}
          muted playsInline preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
          onEnded={finishVideo} onError={finishVideo} />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-wine/25 via-transparent to-wine/60" aria-hidden />
      {/* الأسماء تظهر فوق الرقصة بعد انفتاح الستارة */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end pb-[10svh] text-center transition-opacity duration-1000 delay-700 ${opening ? "opacity-100" : "opacity-0"}`}>
        <p className="gold-glow font-display text-6xl font-bold text-[#f6e3bb] sm:text-7xl">{couple.groom.ar} {couple.joinerAr} {couple.bride.ar}</p>
        <p dir="ltr" className="mt-2 font-script text-4xl text-gold">{couple.groom.en} {couple.joinerEn} {couple.bride.en}</p>
      </div>
      {/* الستارة المخملية: نصفان ينفتحان لليمين واليسار */}
      <div aria-hidden className={`stage-curtain stage-curtain-start ${opening ? "open" : ""}`} />
      <div aria-hidden className={`stage-curtain stage-curtain-end ${opening ? "open" : ""}`} />
      <div aria-hidden className="stage-valance" />
      {!opening && (
        <>
          <Glitter active />
          <button type="button" onClick={handleTap} aria-label={copy.cover.ariaLabel} className="absolute inset-0 z-30 h-full w-full cursor-pointer" />
          <div className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-between px-6 py-[7svh] text-center">
            <p className="fade-up text-lg font-light tracking-wide text-ivory/95 drop-shadow-[0_2px_10px_rgba(0,0,0,.7)] sm:text-xl">{copy.cover.line}</p>
            <div className={`relative ${phase === "listening" ? "listening rounded-full" : "breathe"}`}>
              <Image src={media.seal} alt="" width={190} height={190} priority className="h-40 w-40 drop-shadow-[0_18px_35px_rgba(0,0,0,.6)] sm:h-48 sm:w-48" />
              <span className="gold-glow absolute inset-0 flex items-center justify-center font-display text-5xl font-bold text-[#f3d9a8]">
                {couple.groom.initialAr} {couple.bride.initialAr}
              </span>
            </div>
            <div className="fade-up">
              {phase === "listening" ? (
                <><p className="text-2xl font-medium text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]">{copy.cover.listening}</p><p className="mt-1 text-ivory/80">{copy.cover.orTap}</p></>
              ) : isTouch ? (
                <><p className="text-2xl font-medium text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]">{copy.cover.blow}</p><p className="mt-1 text-ivory/80">{copy.cover.orTap}</p></>
              ) : (
                <p className="text-2xl font-medium text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]">{copy.cover.desktop}</p>
              )}
            </div>
          </div>
          <button type="button" onClick={(e) => { e.stopPropagation(); finishVideo(); }}
            className="absolute bottom-5 start-5 z-50 rounded-full border border-gold/50 bg-wine/50 px-4 py-1.5 text-sm text-gold backdrop-blur transition hover:bg-wine/80"
            style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
            {copy.cover.skip}
          </button>
        </>
      )}
    </div>
  );
}

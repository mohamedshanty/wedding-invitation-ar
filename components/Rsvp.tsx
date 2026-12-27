"use client";
import { useState, type FormEvent } from "react";
import { invitation } from "@/invitation.config";
import Reveal, { SectionTitle } from "./Reveal";

type Attendance = "yes" | "maybe" | "no";
type Status = "idle" | "sending" | "success" | "error";

function deadlineAr(): string {
  const [y, m, d] = invitation.rsvp.deadline.split("-").map(Number);
  const months = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
  return `${d} ${months[m - 1]} ${y}`;
}

export default function Rsvp() {
  const r = invitation.rsvp;
  const c = r.copy;
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<{ name?: string; attendance?: string }>({});
  const closed = new Date() > new Date(`${r.deadline}T23:59:59`);

  if (!r.enabled) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = c.nameRequired;
    if (!attendance) next.attendance = c.attendanceRequired;
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), attendance, guests, note: note.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (!res.ok || !data?.ok) throw new Error("rsvp failed");
      setStatus("success");
    } catch {
      setStatus("error"); // القيم تبقى كما هي لإعادة الإرسال
    }
  };

  const successText = attendance === "yes" ? c.successYes : attendance === "maybe" ? c.successMaybe : c.successNo;

  return (
    <section id="rsvp" className="relative scroll-mt-6 bg-velvet px-5 py-24 sm:py-28"
      style={{ backgroundImage: "radial-gradient(ellipse at 50% 100%, rgba(143,20,38,.5), transparent 65%)" }}>
      <SectionTitle title={c.title} />
      <Reveal className="paper mx-auto max-w-xl rounded-md px-7 py-10 sm:px-10">
        {closed ? (
          <p className="text-center text-lg leading-9 text-[#3d0a14]">{c.closed}</p>
        ) : status === "success" ? (
          <div className="text-center" role="status">
            <p className="font-display text-3xl font-bold text-[#8f1426]">{successText}</p>
            {r.storage === "demo" && <p className="mt-4 text-sm text-[#3d0a14]/70">{c.demoNotice}</p>}
            <button type="button" onClick={() => { setStatus("idle"); setName(""); setAttendance(""); setGuests(1); setNote(""); }}
              className="mt-6 rounded-full border border-[#8f1426]/40 px-6 py-2 text-[#8f1426] transition hover:bg-[#8f1426]/5">
              إرسال رد آخر
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="text-center leading-8 text-[#3d0a14]/90">{c.intro.replace("{deadline}", deadlineAr())}</p>
            {r.storage === "demo" && (
              <p className="mx-auto mt-4 w-fit rounded-full border border-[#b98a4a]/60 bg-[#d9b47c]/20 px-4 py-1 text-sm text-[#6b4a1f]">{c.demoNotice}</p>
            )}
            <div className="mt-7">
              <label htmlFor="rsvp-name" className="mb-2 block font-semibold text-[#4a0915]">{c.name}</label>
              <input id="rsvp-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name"
                aria-invalid={!!errors.name} aria-describedby={errors.name ? "rsvp-name-error" : undefined} />
              {errors.name && <p id="rsvp-name-error" className="mt-2 text-sm text-[#8f1426]">{errors.name}</p>}
            </div>
            <fieldset className="mt-7">
              <legend className="mb-3 font-semibold text-[#4a0915]">{c.attendance}</legend>
              <div className="grid gap-3">
                {c.options.map((o) => (
                  <label key={o.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${attendance === o.value ? "border-[#8f1426] bg-[#8f1426]/8 ring-1 ring-[#8f1426]/40" : "border-[#8f1426]/25 bg-white/50 hover:border-[#8f1426]/50"}`}>
                    <input type="radio" name="attendance" value={o.value} checked={attendance === o.value}
                      onChange={() => setAttendance(o.value as Attendance)} className="h-5 w-5 accent-[#8f1426]" />
                    <span className="text-[#3d0a14]">{o.label}</span>
                  </label>
                ))}
              </div>
              {errors.attendance && <p className="mt-2 text-sm text-[#8f1426]">{errors.attendance}</p>}
            </fieldset>
            {r.askGuestsCount && attendance !== "no" && attendance !== "" && (
              <div className="mt-7">
                <label htmlFor="rsvp-guests" className="mb-2 block font-semibold text-[#4a0915]">{c.guests}</label>
                <select id="rsvp-guests" className="field" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                  {Array.from({ length: r.maxGuests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="mt-7">
              <label htmlFor="rsvp-note" className="mb-2 block font-semibold text-[#4a0915]">{c.note}</label>
              <textarea id="rsvp-note" className="field min-h-24 resize-y" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
            </div>
            {status === "error" && <p role="alert" className="mt-5 rounded-xl border border-[#8f1426]/40 bg-[#8f1426]/8 px-4 py-3 text-[#8f1426]">{c.error}</p>}
            <button type="submit" disabled={status === "sending"}
              className="mt-8 w-full rounded-full bg-[#8f1426] py-3.5 text-lg font-semibold text-ivory shadow-[0_16px_32px_rgba(74,9,21,.4)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-[#8f1426]/60">
              {status === "sending" ? c.sending : status === "error" ? c.retry : c.submit}
            </button>
          </form>
        )}
      </Reveal>
    </section>
  );
}

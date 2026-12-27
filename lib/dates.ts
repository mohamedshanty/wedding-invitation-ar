import { invitation } from "@/invitation.config";

/** تحويل وقت محلي في منطقة زمنية معينة إلى لحظة UTC صحيحة. */
export function zonedToUtc(localIso: string, timeZone: string): Date {
  const [datePart, timePart = "00:00:00"] = localIso.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const [h, mi, s = 0] = timePart.split(":").map(Number);
  let utc = Date.UTC(y, mo - 1, d, h, mi, s);
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(new Date(utc));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
    const diff = Date.UTC(y, mo - 1, d, h, mi, s) - asUtc;
    if (diff === 0) break;
    utc += diff;
  }
  return new Date(utc);
}

export const eventStart = () => zonedToUtc(invitation.event.startLocal, invitation.event.timeZone);
export const eventEnd = () => zonedToUtc(invitation.event.endLocal, invitation.event.timeZone);

const MONTHS_AR = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
const DAYS_AR = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
export const monthNameAr = (m: number) => MONTHS_AR[m];
export const dayNameAr = (d: number) => DAYS_AR[d];

export function eventParts() {
  const [datePart, timePart] = invitation.event.startLocal.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  return { year: y, month: mo - 1, day: d, weekday, time: timePart.slice(0, 5) };
}

export function fullDateAr(): string {
  const p = eventParts();
  const [h, mi] = p.time.split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const period = h >= 12 ? "مساءً" : "صباحًا";
  const min = mi ? ` و${mi} دقيقة` : "";
  return `${dayNameAr(p.weekday)} ${p.day} ${monthNameAr(p.month)} ${p.year}، الساعة ${hour12}${min} ${period}`;
}

export function dottedDate(): string {
  const p = eventParts();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(p.day)} . ${pad(p.month + 1)} . ${p.year}`;
}

function icsEscape(t: string) {
  return t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
function localStamp(iso: string) {
  return iso.replace(/[-:]/g, "").replace("T", "T").slice(0, 15);
}

/** ملف .ics بمنطقة Asia/Hebron مع تعريف VTIMEZONE. */
export function buildIcs(): string {
  const { couple, event, venue, seo } = invitation;
  const names = `${couple.groom.ar} ${couple.joinerAr} ${couple.bride.ar}`;
  const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//wedding-invitation//AR//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", `TZID:${event.timeZone}`,
    "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0300", "TZNAME:EEST",
    "DTSTART:19700327T000000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1FR", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:+0300", "TZOFFSETTO:+0200", "TZNAME:EET",
    "DTSTART:19701030T010000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SA", "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${event.startLocal}-${couple.groom.en}-${couple.bride.en}@wedding-invitation`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=${event.timeZone}:${localStamp(event.startLocal)}`,
    `DTEND;TZID=${event.timeZone}:${localStamp(event.endLocal)}`,
    `SUMMARY:${icsEscape(`${event.typeAr} ${names}`)}`,
    `LOCATION:${icsEscape(`${venue.nameAr}، ${venue.addressAr}`)}`,
    `DESCRIPTION:${icsEscape(seo.description)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${icsEscape(`غدًا ${event.typeAr} ${names}`)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

export function downloadIcs() {
  const blob = new Blob([buildIcs()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wedding-invitation.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

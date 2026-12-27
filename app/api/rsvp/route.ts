import { NextResponse } from "next/server";
import { invitation } from "@/invitation.config";
import { saveRsvp, type RsvpPayload } from "@/lib/rsvp-store";

export async function POST(req: Request) {
  let body: Partial<RsvpPayload>;
  try {
    body = (await req.json()) as Partial<RsvpPayload>;
  } catch {
    return NextResponse.json({ ok: false, error: "bad-json" }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const attendance = body.attendance;
  if (!name || name.length > 120) return NextResponse.json({ ok: false, error: "name" }, { status: 422 });
  if (attendance !== "yes" && attendance !== "maybe" && attendance !== "no") {
    return NextResponse.json({ ok: false, error: "attendance" }, { status: 422 });
  }
  const guestsRaw = Number(body.guests ?? 1);
  const guests = Number.isFinite(guestsRaw) ? Math.min(Math.max(Math.round(guestsRaw), 1), invitation.rsvp.maxGuests) : 1;
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
  try {
    const result = await saveRsvp({ name, attendance, guests, note });
    return NextResponse.json({ ok: true, demo: result.demo, stored: result.stored });
  } catch {
    return NextResponse.json({ ok: false, error: "storage" }, { status: 503 });
  }
}

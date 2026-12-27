import { invitation } from "@/invitation.config";

export type RsvpPayload = { name: string; attendance: "yes" | "maybe" | "no"; guests: number; note: string };

/**
 * محوّل تخزين الردود. الوضع الحالي من invitation.config.ts:
 * - "demo": لا يُحفظ شيء، ويُعلم النموذج الضيف بذلك.
 * لاحقًا: أضف تنفيذ Neon أو Google Sheet هنا خلف نفس الواجهة.
 */
export async function saveRsvp(payload: RsvpPayload): Promise<{ stored: boolean; demo: boolean }> {
  void payload;
  if (invitation.rsvp.storage === "demo") return { stored: false, demo: true };
  throw new Error(`RSVP storage "${invitation.rsvp.storage}" is not configured yet`);
}

"use server";

import { createMember } from "@/lib/members";
import type { FormState } from "@/lib/form-state";

export async function joinAction(_prev: FormState, form: FormData): Promise<FormState> {
  // Honeypot filled in: pretend it worked so bots learn nothing.
  if (String(form.get("website") ?? "").trim()) {
    return { ok: true, message: "We'll review your profile soon." };
  }
  if (form.get("adult") !== "on" || form.get("consent") !== "on") {
    return { ok: false, message: "Please tick both boxes to continue." };
  }
  try {
    await createMember(form, { source: "self" });
    return {
      ok: true,
      message:
        "An admin will check your details and ID. Your profile appears in the gallery once it's approved.",
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
}

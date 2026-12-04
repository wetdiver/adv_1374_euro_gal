import { NATIONALITIES } from "./nationalities";

export type MemberFields = {
  screen_name: string;
  nationality: string;
  whatsapp: string;
  age: number;
  works_with_females: boolean;
};

/** Validates the text fields shared by the public sign-up and the admin add form. */
export function readMemberFields(form: FormData): MemberFields {
  const screen_name = String(form.get("screen_name") ?? "").trim();
  const nationality = String(form.get("nationality") ?? "").trim();
  const whatsapp = String(form.get("whatsapp") ?? "").replace(/[^\d+]/g, "");
  const age = Number(form.get("age"));
  const wwf = String(form.get("works_with_females") ?? "");

  if (screen_name.length < 2 || screen_name.length > 40)
    throw new Error("Screen name must be 2 to 40 characters.");
  if (!NATIONALITIES.includes(nationality)) throw new Error("Please choose a nationality.");
  if (!/^\+?\d{7,15}$/.test(whatsapp))
    throw new Error("WhatsApp number must include the country code, e.g. +44 7700 900123.");
  if (!Number.isInteger(age) || age < 18 || age > 99)
    throw new Error("You must be 18 or older.");
  if (wwf !== "yes" && wwf !== "no") throw new Error("Please answer the works with females question.");

  return { screen_name, nationality, whatsapp, age, works_with_females: wwf === "yes" };
}

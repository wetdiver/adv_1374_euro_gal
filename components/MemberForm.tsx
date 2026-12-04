"use client";

import { useActionState, useState, startTransition } from "react";
import { NATIONALITIES } from "@/lib/nationalities";
import { resizeImage } from "@/lib/resize";
import type { FormState } from "@/lib/form-state";

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  mode: "join" | "admin";
};

const PHOTO_MAX = 1600;
const ID_MAX = 2000;

export default function MemberForm({ action, mode }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const [busy, setBusy] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  function onPick(name: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPreviews((p) => {
      if (p[name]) URL.revokeObjectURL(p[name]);
      const next = { ...p };
      if (file) next[name] = URL.createObjectURL(file);
      else delete next[name];
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setBusy(true);
    try {
      const data = new FormData(formEl);
      for (const [key, max] of [
        ["photo1", PHOTO_MAX],
        ["photo2", PHOTO_MAX],
        ["id_photo", ID_MAX],
      ] as const) {
        const f = data.get(key);
        if (f instanceof File && f.size > 0) data.set(key, await resizeImage(f, max));
      }
      startTransition(() => formAction(data));
    } finally {
      setBusy(false);
    }
  }

  if (state?.ok && mode === "join") {
    return (
      <div className="card stack">
        <h2>Thanks, you're in the queue</h2>
        <p className="muted">
          {state.message}
        </p>
      </div>
    );
  }

  const working = busy || pending;

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      {state && (
        <div className={`alert ${state.ok ? "alert-ok" : "alert-error"}`} role="status">
          {state.message}
        </div>
      )}

      <div className="field">
        <span className="label">Photos</span>
        <div className="uploads">
          <Upload name="photo1" label="Main photo" required preview={previews.photo1} onPick={onPick} />
          <Upload name="photo2" label="Second photo" required={mode === "join"} preview={previews.photo2} onPick={onPick} />
        </div>
        <span className="hint">The main photo is shown in the gallery.</span>
      </div>

      <label className="field">
        <span className="label">Screen name</span>
        <input className="input" name="screen_name" required minLength={2} maxLength={40} autoComplete="nickname" />
      </label>

      <div className="row-2">
        <label className="field">
          <span className="label">Nationality</span>
          <select className="input" name="nationality" required defaultValue="">
            <option value="" disabled>
              Choose
            </option>
            {NATIONALITIES.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">Age</span>
          <input className="input" name="age" type="number" inputMode="numeric" min={18} max={99} required />
        </label>
      </div>

      <label className="field">
        <span className="label">WhatsApp number</span>
        <input
          className="input"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          placeholder="+44 7700 900123"
          autoComplete="tel"
          required
        />
        <span className="hint">Private. Only admins can see it.</span>
      </label>

      <div className="field">
        <span className="label">Works with females?</span>
        <div className="segmented">
          <label>
            <input type="radio" name="works_with_females" value="yes" required />
            <span>Yes</span>
          </label>
          <label>
            <input type="radio" name="works_with_females" value="no" />
            <span>No</span>
          </label>
        </div>
        <span className="hint">Private. Only admins can see it.</span>
      </div>

      <div className="field">
        <span className="label">ID photo{mode === "admin" ? " (optional)" : ""}</span>
        <div className="uploads">
          <Upload
            name="id_photo"
            label="Photo of your ID or passport"
            required={mode === "join"}
            wide
            preview={previews.id_photo}
            onPick={onPick}
          />
        </div>
        <span className="hint">Used only to check age. Kept private and never shown in the gallery.</span>
      </div>

      {mode === "join" && (
        <>
          <label className="check">
            <input type="checkbox" name="adult" required />
            <span>I confirm I am 18 or older.</span>
          </label>
          <label className="check">
            <input type="checkbox" name="consent" required />
            <span>I agree that my photos, screen name and nationality are shown publicly once approved.</span>
          </label>
          {/* Honeypot: real people never see or fill this. */}
          <div className="hp" aria-hidden="true">
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </>
      )}

      <button className="btn btn-primary btn-block" disabled={working}>
        {working ? "Sending…" : mode === "join" ? "Submit for approval" : "Add member"}
      </button>
    </form>
  );
}

function Upload({
  name,
  label,
  required,
  wide,
  preview,
  onPick,
}: {
  name: string;
  label: string;
  required?: boolean;
  wide?: boolean;
  preview?: string;
  onPick: (name: string, e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className={`upload${wide ? " wide" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview && <img src={preview} alt="" />}
      <span>
        <span className="plus">+</span>
        {label}
      </span>
      <input
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        required={required}
        onChange={(e) => onPick(name, e)}
      />
    </label>
  );
}

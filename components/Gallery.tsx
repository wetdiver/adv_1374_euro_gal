"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicProfile } from "@/lib/types";

export default function Gallery({ members }: { members: PublicProfile[] }) {
  const [open, setOpen] = useState<PublicProfile | null>(null);

  return (
    <>
      <div className="grid">
        {members.map((m) =>
          m.photos[0] ? (
            <button
              key={m.id}
              className="tile"
              onClick={() => setOpen(m)}
              aria-label={`Open ${m.screen_name}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.photos[0]} alt={m.screen_name} loading="lazy" decoding="async" />
              <span className="tile-caption">
                <div className="tile-name">{m.screen_name}</div>
                <div className="tile-sub">{m.nationality}</div>
              </span>
            </button>
          ) : null,
        )}
      </div>
      {open && <Lightbox member={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ member, onClose }: { member: PublicProfile; onClose: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = member.photos.length;

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = Math.max(0, Math.min(count - 1, i));
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [count],
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, go, index]);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={member.screen_name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lb-top">
        <span className="muted small">
          {index + 1} / {count}
        </span>
        <button className="lb-close" onClick={onClose} aria-label="Close" autoFocus>
          ×
        </button>
      </div>

      <div
        className="lb-track"
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
      >
        {member.photos.map((src, i) => (
          <div className="lb-slide" key={src} onClick={(e) => e.target === e.currentTarget && onClose()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${member.screen_name} photo ${i + 1}`} />
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button className="lb-arrow prev" onClick={() => go(index - 1)} aria-label="Previous">
            ‹
          </button>
          <button className="lb-arrow next" onClick={() => go(index + 1)} aria-label="Next">
            ›
          </button>
        </>
      )}

      <div className="lb-info">
        <h2>{member.screen_name}</h2>
        <div className="muted">{member.nationality}</div>
        {count > 1 && (
          <div className="dots">
            {member.photos.map((_, i) => (
              <button
                key={i}
                className={`dot${i === index ? " on" : ""}`}
                onClick={() => go(i)}
                aria-label={`Photo ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

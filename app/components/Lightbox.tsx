"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { Chevron } from "./icons";

export type Photo = { src: string; alt: string; caption: string };

/** Full-screen photo viewer: arrow keys, swipe, Escape to close. Returns focus to the opener. */
export default function Lightbox({
  photos,
  label,
  index,
  setIndex,
}: {
  photos: Photo[];
  /** Accessible name for the dialog. */
  label: string;
  index: number;
  setIndex: (i: number | null) => void;
}) {
  const n = photos.length;
  const p = photos[index];
  const go = useCallback((d: number) => setIndex((index + d + n) % n), [index, n, setIndex]);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, setIndex]);

  const navBtn =
    "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/90 text-ink shadow-sm transition-all duration-300 hover:scale-105 hover:bg-white";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fade-in fixed inset-0 z-[100] flex flex-col bg-navy/97 backdrop-blur"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 text-white sm:px-8">
        <p className="min-w-0 text-sm text-white/80">
          <span className="mr-3 tabular-nums text-white/50">
            {index + 1} / {n}
          </span>
          {p.caption}
        </p>
        <button
          type="button"
          onClick={() => setIndex(null)}
          className="flex h-11 shrink-0 items-center gap-2 px-2 text-sm"
          aria-label="Close full screen photos"
          autoFocus
        >
          Close <span aria-hidden className="text-xl leading-none">×</span>
        </button>
      </div>
      <div className="relative flex-1">
        <Image key={p.src} src={p.src} alt={p.alt} fill sizes="100vw" className="img-in object-contain p-2 sm:p-6" />
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${navBtn} left-3 sm:left-6`}>
              <Chevron dir="left" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${navBtn} right-3 sm:right-6`}>
              <Chevron dir="right" />
            </button>
          </>
        )}
      </div>
      <div className="h-6 sm:h-10" />
    </div>
  );
}

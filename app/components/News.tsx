"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { newsAlt, showsText, type NewsPost } from "../lib/news";
import { delay } from "../lib/motion";
import { Chevron } from "./icons";
import Lightbox from "./Lightbox";
import { Lines } from "./Lines";
import { SectionLabel } from "./ui";

const H2 = "text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[64px]";

export default function News({ posts }: { posts: NewsPost[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const track = useRef<HTMLUListElement>(null);

  // Arrows only make sense when the row overflows; disable each one at its end.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  if (!posts.length) return null;

  const scroll = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  const photos = posts.map((p) => ({
    src: p.image,
    alt: newsAlt(p),
    caption: showsText(p) ? p.title : "News & events",
  }));
  const arrow =
    "flex h-11 w-11 items-center justify-center border border-ink/15 text-ink transition-all duration-300 hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-30";

  return (
    <section id="news" className="gutter scroll-mt-16 py-20 lg:py-28" aria-labelledby="news-heading">
      <div className="mx-auto max-w-7xl">
        <SectionLabel n="06">News &amp; events</SectionLabel>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="news-heading" data-reveal="lines" className={`${H2} text-brand`}>
              <Lines lines={["Fresh off", "the water."]} />
            </h2>
            <p data-reveal style={delay(150)} className="mt-6 max-w-md leading-relaxed text-muted">
              Events, safety tips and news from the St Francis Yamaha team.
            </p>
          </div>
          {!(edge.start && edge.end) && (
            <div data-reveal className="flex gap-3">
              <button type="button" onClick={() => scroll(-1)} disabled={edge.start} aria-label="Previous posts" className={arrow}>
                <Chevron dir="left" />
              </button>
              <button type="button" onClick={() => scroll(1)} disabled={edge.end} aria-label="More posts" className={arrow}>
                <Chevron dir="right" />
              </button>
            </div>
          )}
        </div>

        <ul
          ref={track}
          className="no-scrollbar bleed mt-12 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto pb-4 [--h:420px] sm:gap-6 sm:[--h:480px] lg:mx-0 lg:mt-14 lg:px-0 lg:[--h:540px]"
        >
          {posts.map((p, i) => {
            const text = showsText(p);
            return (
              <li key={p.id} data-reveal style={delay(Math.min(i, 4) * 130)} className="shrink-0 snap-start">
                <figure className="inline-flex flex-col">
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-label={`View ${text ? p.title : "post"} full screen`}
                    // Height is fixed and width follows the image's shape, capped on narrow screens.
                    style={{ "--w": `calc(var(--h) * ${p.width / p.height})` } as CSSProperties}
                    className="group relative block w-[min(var(--w),82vw)] cursor-zoom-in overflow-hidden bg-navy shadow-[0_30px_60px_-30px_rgba(11,26,44,0.6)]"
                  >
                    <span className="block" style={{ aspectRatio: `${p.width} / ${p.height}` }} />
                    <Image
                      src={p.image}
                      alt={newsAlt(p)}
                      fill
                      sizes="(min-width: 1024px) 560px, (min-width: 640px) 480px, 82vw"
                      className="object-cover transition-[scale] duration-[1.2s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]"
                    />
                    <span className="absolute inset-0 bg-navy/0 transition-colors duration-500 group-hover:bg-navy/20" />
                    <span className="absolute bottom-4 right-4 flex h-11 w-11 translate-y-2 items-center justify-center bg-white text-ink opacity-0 shadow-lg transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      <ExpandIcon />
                    </span>
                  </button>
                  {text && (
                    // w-0 + min-w-full: the caption wraps to the image's width instead of widening the card.
                    <figcaption className="mt-6 w-0 min-w-full">
                      <h3 className="text-2xl font-semibold tracking-[-0.01em] text-ink">{p.title}</h3>
                      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted">{p.description}</p>
                    </figcaption>
                  )}
                </figure>
              </li>
            );
          })}
        </ul>
      </div>

      {open !== null && <Lightbox photos={photos} label="News and events" index={open} setIndex={setOpen} />}
    </section>
  );
}

function ExpandIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4" aria-hidden>
      <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

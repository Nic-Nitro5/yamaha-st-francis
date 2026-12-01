"use client";

import Image from "next/image";
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import Lightbox, { type Photo } from "./Lightbox";
import { CountUp } from "./Motion";
import { Lines } from "./Lines";
import { SectionLabel } from "./ui";
import { delay } from "../lib/motion";

const DIR = "/images/awards";

const AWARDS = [
  {
    id: "top-dealer",
    title: "Top WaveRunner & Jet Boat Dealer",
    copy: "Named Yamaha's top dealer in South Africa for WaveRunners and jet boats.",
    plaque: `${DIR}/top-dealer-plaque.webp`,
    cert: `${DIR}/top-dealer-certificate.webp`,
  },
  {
    id: "most-improved",
    title: "Most Improved Marine Dealer",
    copy: "Recognising the dealership that made the biggest leap forward in 2025.",
    plaque: `${DIR}/most-improved-plaque.webp`,
    cert: `${DIR}/most-improved-certificate.webp`,
  },
  {
    id: "tech-vibe",
    title: "The Tech Vibe",
    subtitle: "Information sharing",
    copy: "A special award for the technical know-how our workshop shares with the Yamaha network.",
    plaque: `${DIR}/tech-vibe-plaque.webp`,
    cert: `${DIR}/tech-vibe-certificate.webp`,
  },
];

const FAN = [
  {
    src: `${DIR}/helm-master-van-eeden.webp`,
    alt: "Yamaha Helm Master EX certificate of installation competency for Nakk van Eeden of St Francis Yamaha",
    caption: "Helm Master EX installation competency: Nakk van Eeden",
    pos: "left",
  },
  {
    src: `${DIR}/helm-master-lever.webp`,
    alt: "Yamaha Helm Master EX certificate of installation competency for Christopher Lever of St Francis Yamaha",
    caption: "Helm Master EX installation competency: Christopher Lever",
    pos: "right",
  },
  {
    src: `${DIR}/yamaha-motor-trophy.webp`,
    alt: "Yamaha Motor crystal award engraved to St Francis Yamaha in appreciation of its performance for Yamaha Motor products in South Africa",
    caption: "Crystal award from Yamaha Motor",
    pos: "center",
  },
] as const;

/** Every photo in the section, in lightbox order. */
const PHOTOS: Photo[] = [
  ...AWARDS.flatMap((a) => [
    { src: a.plaque, alt: `${a.title} 2025 plaque awarded to St Francis Yamaha`, caption: `${a.title} 2025: plaque` },
    { src: a.cert, alt: `${a.title} 2025 certificate awarded to St Francis Yamaha`, caption: `${a.title} 2025: certificate` },
  ]),
  ...FAN,
];
const photoIndex = (src: string) => PHOTOS.findIndex((p) => p.src === src);

const STATS = [
  { n: 3, label: "National Yamaha dealer awards in 2025" },
  { n: 2, label: "Helm Master EX certified installers" },
  { n: 1, label: "Crystal award from Yamaha Motor" },
];

const H2 = "text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[64px]";

export default function Awards() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="awards" className="relative scroll-mt-16 overflow-hidden bg-navy text-white">
      {/* Ambient background: drifting red glows and the Kando calligraphy from the plaques */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="awards-glow absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-brand/25 blur-[120px]" />
        <div className="awards-glow absolute -right-40 bottom-0 h-[600px] w-[600px] rounded-full bg-brand/15 blur-[140px] [animation-delay:-9s]" />
        <span className="awards-kanji absolute -right-8 top-16 select-none font-serif text-[220px] font-bold leading-none text-white/[0.022] sm:text-[320px] lg:right-10 lg:text-[420px]">
          感動
        </span>
      </div>

      <div className="gutter relative mx-auto max-w-7xl py-20 lg:py-28">
        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <SectionLabel n="02" light>
              Recognised by Yamaha
            </SectionLabel>
            <h2 data-reveal="lines" className={`${H2} mt-6`}>
              <Lines lines={["Award-winning,", "three times over."]} />
            </h2>
            <p data-reveal style={delay(150)} className="mt-8 max-w-xl leading-relaxed text-white/75">
              In 2025 Yamaha honoured St Francis Yamaha with three national dealer awards. It&apos;s proof of what our
              customers already know: whether you&apos;re buying, rigging or servicing, you&apos;re in the best hands.
            </p>
          </div>
          <Badge />
        </div>

        {/* Stats */}
        <dl className="mt-14 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-3 lg:mt-16">
          {STATS.map((s, i) => (
            <div key={s.label} data-reveal style={delay(i * 120)} className="flex items-baseline gap-5 bg-navy px-6 py-6 sm:block sm:py-8">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-5xl font-semibold tracking-tight text-white lg:text-6xl">
                <CountUp to={s.n} duration={1400 + i * 300} />
              </dd>
              <dd className="eyebrow max-w-[16rem] leading-relaxed text-white/60 sm:mt-3">{s.label}</dd>
            </div>
          ))}
        </dl>

        {/* Award cards */}
        <ul className="mt-16 grid gap-14 md:grid-cols-3 md:gap-6 lg:mt-20 lg:gap-8">
          {AWARDS.map((a, i) => (
            <AwardCard key={a.id} award={a} index={i} onZoom={(src) => setOpen(photoIndex(src))} />
          ))}
        </ul>

        {/* Trophy and certifications */}
        <div className="mt-24 grid items-center gap-14 border-t border-white/10 pt-20 lg:mt-28 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:pt-24">
          <div>
            <p data-reveal className="eyebrow text-brand-soft">
              Beyond the plaques
            </p>
            <h3 data-reveal="lines" className="mt-5 text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-[44px]">
              <Lines lines={["Trusted by Yamaha,", "all the way to the top."]} />
            </h3>
            <blockquote data-reveal style={delay(120)} className="relative mt-8 border-l-2 border-brand pl-6">
              <p className="text-lg leading-snug text-white/90 sm:text-xl">
                &ldquo;In appreciation of your activities, efforts and performance for Yamaha Motor products in the
                Republic of South Africa.&rdquo;
              </p>
              <footer className="eyebrow mt-4 text-white/55">Crystal award, Yamaha Motor</footer>
            </blockquote>
            <div data-reveal style={delay(200)} className="mt-10">
              <p className="font-semibold">Helm Master EX certified</p>
              <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-white/70">
                Nakk van Eeden and Christopher Lever completed Yamaha&apos;s Helm Master EX installation training at
                World of Yamaha, Johannesburg, and are certified to install the system on your boat.
              </p>
            </div>
          </div>

          <div data-reveal="fan" className="fan relative mx-auto aspect-[5/4] w-full max-w-[560px]">
            {FAN.map((p) => (
              <button
                key={p.src}
                type="button"
                data-pos={p.pos}
                onClick={() => setOpen(photoIndex(p.src))}
                aria-label={`View ${p.caption} full screen`}
                className="fan-card group absolute left-1/2 top-1/2 aspect-[5/7] w-[40%] cursor-zoom-in overflow-hidden bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
              >
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 230px, 40vw" className="object-cover" />
                <span className="sheen" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </div>

      {open !== null && <Lightbox photos={PHOTOS} label="Awards and certificates" index={open} setIndex={setOpen} />}
    </section>
  );
}

function AwardCard({
  award: a,
  index,
  onZoom,
}: {
  award: (typeof AWARDS)[number];
  index: number;
  onZoom: (src: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);

  // 3D tilt and glare that follow the mouse. Writes CSS variables directly so it never re-renders.
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    for (const p of ["--rx", "--ry", "--mx", "--my"]) e.currentTarget.style.removeProperty(p);
  };

  return (
    <li data-reveal="award" style={delay(index * 160)}>
      <div className="award-stage">
        <div className="award-tilt" onPointerMove={onMove} onPointerLeave={onLeave}>
          <div className="award-flip relative aspect-[10/7]" data-flipped={flipped || undefined}>
            {/* Front: the brushed-metal plaque */}
            <div className="award-face absolute inset-0 overflow-hidden bg-[#c9c9c9] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
              <Image
                src={a.plaque}
                alt={`${a.title} 2025 plaque awarded to St Francis Yamaha`}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
              <span className="sheen" style={delay(index * 900)} aria-hidden />
              <span className="glare" aria-hidden />
            </div>
            {/* Back: the matching certificate */}
            <div className="award-face award-back absolute inset-0 overflow-hidden bg-[#e9e8e4] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
              <Image
                src={a.cert}
                alt={`${a.title} 2025 certificate awarded to St Francis Yamaha`}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
              <span className="glare" aria-hidden />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-[32px_1fr] md:grid-cols-[36px_1fr]">
        <span className="pt-1.5 text-xs text-white/50">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3 className="text-[22px] font-semibold leading-tight tracking-[-0.01em] lg:text-2xl">{a.title}</h3>
          {"subtitle" in a && <p className="eyebrow mt-2 text-brand-soft">{a.subtitle}</p>}
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/65">{a.copy}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-pressed={flipped}
              className="group inline-flex items-center gap-2 py-1 text-brand-soft"
            >
              <FlipIcon className="transition-transform duration-500 group-hover:rotate-180" />
              <span className="link-line">{flipped ? "Show plaque" : "Show certificate"}</span>
            </button>
            <button
              type="button"
              onClick={() => onZoom(flipped ? a.cert : a.plaque)}
              className="group inline-flex items-center gap-2 py-1 text-white/80 hover:text-white"
            >
              <ZoomIcon />
              <span className="link-line">View full size</span>
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

/** Slowly spinning circular badge. */
function Badge() {
  return (
    <div data-reveal style={delay(300)} className="relative hidden h-36 w-36 shrink-0 sm:block lg:h-44 lg:w-44" aria-hidden>
      <svg viewBox="0 0 200 200" className="badge-spin absolute inset-0 h-full w-full">
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-white/80 text-[13px] font-semibold uppercase">
          {/* textLength stretches the letter spacing so the text closes the circle exactly */}
          <textPath href="#badge-circle" textLength="488" lengthAdjust="spacing">
            Award-winning · Yamaha dealer · 2025 ·
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-[26%] flex flex-col items-center justify-center rounded-full bg-brand text-white shadow-[0_0_0_8px_rgba(212,42,48,0.18)]">
        <TrophyIcon className="h-7 w-7 lg:h-8 lg:w-8" />
      </div>
    </div>
  );
}

function FlipIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-4 w-4 ${className}`} aria-hidden>
      <path d="M2.5 6.5a5.5 5.5 0 0 1 10-2.2M13.5 9.5a5.5 5.5 0 0 1-10 2.2" strokeLinecap="round" />
      <path d="M12.8 1.5v3h-3M3.2 14.5v-3h3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4" aria-hidden>
      <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrophyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" strokeLinejoin="round" />
      <path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8.5 20h7M9.5 17h5v3h-5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

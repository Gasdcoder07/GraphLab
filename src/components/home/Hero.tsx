import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HomeNav } from "./HomeNav";
import { SpecimenPanel } from "./SpecimenPanel";
import { HERO_TITLE, WHY_LINK_HREF } from "../../data/heroContent";
import { useT } from "../../prefs/PrefsProvider";

/*
 * Recorte del título como polígono que excede la caja del h1: los spans usan
 * scaleY(1.35) desde arriba y desbordan ~35% por debajo; un inset() sobre la
 * caja cortaría ese desborde (el título se veía a 3/4 de altura).
 */
const TITLE_CLIP_HIDDEN = "polygon(0% -10%, 100% -10%, 100% -10%, 0% -10%)";
const TITLE_CLIP_SHOWN = "polygon(0% -10%, 100% -10%, 100% 150%, 0% 150%)";

interface HeroProps {
  onOpenGraph: () => void;
}

export function Hero({ onOpenGraph }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const t = useT();

  /*
   * Secuencia de entrada: negro → espécimen → título → nav y bloques.
   * Los estados iniciales se aplican en layout effect (antes del primer
   * paint). Con prefers-reduced-motion todo aparece estático.
   */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = (name: string) => `[data-hero-anim="${name}"]`;
      const slides = `${q("block")}, ${q("status")}`;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .set(q("specimen"), { opacity: 0, scale: 1.04 })
          .set(q("title"), {
            opacity: 0,
            yPercent: 18,
            clipPath: TITLE_CLIP_HIDDEN,
          })
          .set(q("nav"), { yPercent: -100, opacity: 0 })
          .set(slides, { y: 40, opacity: 0 })
          // 1. Fondo negro sostenido y fundido.
          .to(
            q("curtain"),
            { opacity: 0, duration: 0.9, ease: "power2.inOut" },
            0.4,
          )
          // 2. Espécimen (vuelve a la opacidad de reposo 0.82).
          .to(q("specimen"), { opacity: 0.82, scale: 1, duration: 1.4 }, "<0.2")
          // 3. Título.
          .to(
            q("title"),
            {
              opacity: 1,
              yPercent: 0,
              clipPath: TITLE_CLIP_SHOWN,
              duration: 1.1,
              ease: "expo.out",
            },
            "-=0.6",
          )
          // 4. Nav y párrafos se deslizan.
          .to(q("nav"), { yPercent: 0, opacity: 1, duration: 0.8 }, "-=0.4")
          .to(
            slides,
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.12 },
            "<0.1",
          )
          .set(q("curtain"), { display: "none" })
          .set(q("title"), { clearProps: "clipPath,transform" });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(q("curtain"), { display: "none" });
      });
    },
    { scope: heroRef },
  );

  return (
    <section
      ref={heroRef}
      className="hero relative isolate w-full h-[100svh] min-h-[720px] overflow-hidden flex flex-col bg-[image:var(--hero-bg)] text-hero-text max-[767px]:min-h-[640px]"
      aria-labelledby="hero-title"
    >
      <SpecimenPanel pointerTarget={heroRef} />

      {/* Cortina negra inicial: se funde al arrancar la secuencia. */}
      <div
        data-hero-anim="curtain"
        className="absolute inset-0 z-30 bg-[var(--bg)] pointer-events-none"
        aria-hidden="true"
      />

      <HomeNav onOpenGraph={onOpenGraph} />

      {/* z-10: el título siempre por delante del espécimen (z-0). */}
      <div className="relative z-10 flex-1">
        <h1
          data-hero-anim="title"
          id="hero-title"
          className="hero-title absolute inset-x-0 top-[19%] z-10 mx-auto w-fit max-w-[96vw] text-[clamp(84px,23.6vw,380px)]"
        >
          <span className="hero-title__solid">{HERO_TITLE}</span>
          <span className="hero-title__dither" aria-hidden="true">
            {HERO_TITLE}
          </span>
        </h1>
      </div>

      {/* Bloques informativos + indicador de fase. */}
      <div className="relative z-5 mt-auto px-[clamp(20px,4.4vw,64px)] pb-[clamp(104px,12vh,132px)] max-[767px]:pb-[112px]">
        <div className="grid grid-cols-[minmax(0,420px)_minmax(0,1fr)_minmax(0,336px)] items-end gap-6 max-[1199px]:grid-cols-[minmax(0,1fr)_minmax(0,300px)] max-[767px]:grid-cols-1 max-[767px]:gap-5">
          <div data-hero-anim="block" className="min-w-0">
            <span className="block font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-accent">
              {t.home.leetcode.label}
            </span>
            <p className="m-0 mt-[10px] max-w-[420px] font-display-hero text-[clamp(22px,2.1vw,30px)] leading-[1.04] tracking-[0.01em] text-hero-text uppercase">
              {t.home.leetcode.title}
            </p>
            <p className="m-0 mt-[10px] max-w-[44ch] text-[14px] leading-[1.6] text-hero-secondary [text-wrap:pretty]">
              {t.home.leetcode.body}
            </p>
          </div>

          <div aria-hidden="true" className="max-[1199px]:hidden" />

          <aside
            data-hero-anim="block"
            className="min-w-0 rounded-[16px]  p-[20px_22px] max-[767px]:hidden"
          >
            <span className="block font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-accent">
              {t.home.why.label}
            </span>
            <p className="m-0 mt-[10px] text-[13px] leading-[1.6] text-hero-tertiary [text-wrap:pretty]">
              {t.home.why.body}
            </p>
            <a
              className="group mt-[14px] inline-flex items-center gap-[6px] text-[13px] text-hero-muted no-underline transition-colors duration-150 ease-in-out hover:text-hero-text"
              href={WHY_LINK_HREF}
            >
              {t.home.why.link}
              <svg
                className="transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

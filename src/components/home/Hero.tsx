import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HomeNav } from "./HomeNav";
import { SpecimenPanel } from "./SpecimenPanel";
import { HeroArrow } from "../ui/HeroList";
import { hasLessonView } from "../../lib/lessonView";
import { HERO_TITLE } from "../../data/heroContent";
import { CURRICULUM } from "../../data/curriculum";
import { lessonHref } from "../../lib/router";
import type { Messages } from "../../i18n";
import { useT } from "../../prefs/PrefsProvider";

/*
 * Recorte del título como polígono que excede la caja del h1: los spans usan
 * scaleY(1.35) desde arriba y desbordan ~35% por debajo; un inset() sobre la
 * caja cortaría ese desborde (el título se veía a 3/4 de altura).
 */
const TITLE_CLIP_HIDDEN = "polygon(0% -10%, 100% -10%, 100% -10%, 0% -10%)";
const TITLE_CLIP_SHOWN = "polygon(0% -10%, 100% -10%, 100% 150%, 0% 150%)";

/** Primera lección, en orden de estudio, con vista propia (teoría + lab). */
function firstLessonHref(t: Messages): string {
  for (const topic of CURRICULUM) {
    for (const lesson of topic.lessons) {
      if (hasLessonView(t, topic.id, lesson.id)) return lessonHref(topic.id, lesson.id);
    }
  }
  return "#laboratorios";
}

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const t = useT();
  /* CTA principal: la primera lección del temario con vista propia. */
  const ctaHref = useMemo(() => firstLessonHref(t), [t]);

  /*
   * Secuencia de entrada: negro → espécimen → título → nav, propuesta y CTA.
   * Los estados iniciales se aplican en layout effect (antes del primer
   * paint). Con prefers-reduced-motion todo aparece estático.
   */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = (name: string) => `[data-hero-anim="${name}"]`;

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
          .set(q("block"), { y: 24, opacity: 0 })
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
          // 4. Nav, propuesta y CTA se deslizan.
          .to(q("nav"), { yPercent: 0, opacity: 1, duration: 0.8 }, "-=0.4")
          .to(q("block"), { y: 0, opacity: 1, duration: 0.8 }, "<0.1")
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

      <HomeNav />

      {/*
        z-10: título, propuesta y CTA por delante del espécimen (z-0), en una
        columna centrada para que el CTA quede siempre pegado al título.
      */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-[clamp(20px,4.4vw,64px)] pt-[64px] pb-[clamp(64px,12vh,140px)]">
        {/*
          mb-[0.32em] solo compensa el desborde del scaleY(1.35) de los spans
          (no es aire): el hueco visible título → propuesta lo da el mt del bloque.
        */}
        <h1
          data-hero-anim="title"
          id="hero-title"
          className="hero-title relative m-0 w-fit max-w-[96vw] mb-[0.32em] text-[clamp(84px,min(23.6vw,40svh),380px)]"
        >
          <span className="hero-title__solid">{HERO_TITLE}</span>
          <span className="hero-title__dither" aria-hidden="true">
            {HERO_TITLE}
          </span>
        </h1>

        <div
          data-hero-anim="block"
          className="flex flex-col items-center text-center mt-[clamp(24px,4.5vh,48px)]"
        >
          <p className="m-0 max-w-[26ch] font-hero-lead font-normal text-[clamp(20px,1.7vw,26px)] leading-[1.3] tracking-[-0.011em] text-hero-text [text-wrap:balance]">
            {t.home.hero.title}
          </p>
          <p className="m-0 mt-[12px] max-w-[40ch] text-[clamp(15px,1vw,17px)] leading-[1.55] text-hero-secondary [text-wrap:balance] [text-shadow:0_0_12px_var(--hero-ink)]">
            {t.home.hero.body}
          </p>
          <a
            className="group mt-[32px] inline-flex items-center justify-center gap-[10px] h-[48px] px-[24px] rounded-full bg-[var(--hero-cta-bg)] text-[15px] font-medium text-hero-text no-underline whitespace-nowrap transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-text"
            href={ctaHref}
          >
            {t.home.hero.cta}
            <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
              <HeroArrow />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

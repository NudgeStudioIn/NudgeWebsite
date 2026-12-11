"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { useAnimationFrame } from "@/lib/motion";
import { LiquidRenderer } from "./liquidRenderer";
import styles from "./Hero.module.css";

const PLAY_DELAY_MS = 380;
const PLAY_DURATION_MS = 1300;
const MICRO_NUDGE_INTERVAL_MS = 6400;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markRef = useRef<HTMLImageElement>(null);
  const rendererRef = useRef<LiquidRenderer | null>(null);
  const [played, setPlayed] = useState(false);
  const [inView, setInView] = useState(true);

  // Liquid background: size to the section and keep it sized.
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const renderer = new LiquidRenderer(canvas, performance.now());
    rendererRef.current = renderer;
    const fit = () => {
      const r = section.getBoundingClientRect();
      renderer.resize(r.width, r.height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(section);

    // Only animate while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(section);

    return () => {
      ro.disconnect();
      io.disconnect();
      rendererRef.current = null;
    };
  }, []);

  useAnimationFrame((now) => rendererRef.current?.render(now), inView);

  // Entrance, then a small periodic "nudge" of the wordmark.
  useEffect(() => {
    const mountedAt = performance.now();
    const playTimer = window.setTimeout(() => setPlayed(true), PLAY_DELAY_MS);
    let settleTimer = 0;

    const microNudge = () => {
      const mark = markRef.current;
      const section = sectionRef.current;
      if (!mark || !section) return;
      if (performance.now() < mountedAt + PLAY_DELAY_MS + PLAY_DURATION_MS) return;
      if (section.getBoundingClientRect().bottom < window.innerHeight * 0.4) return;

      mark.style.transition = "transform .16s cubic-bezier(.4,0,.6,1)";
      mark.style.transform = "translateX(2.2%)";
      settleTimer = window.setTimeout(() => {
        mark.style.transition = "transform .72s cubic-bezier(.34,1.56,.5,1)";
        mark.style.transform = "none";
      }, 175);
    };
    const nudgeTimer = window.setInterval(microNudge, MICRO_NUDGE_INTERVAL_MS);

    return () => {
      window.clearTimeout(playTimer);
      window.clearTimeout(settleTimer);
      window.clearInterval(nudgeTimer);
    };
  }, []);

  return (
    <section ref={sectionRef} id="landing" className={styles.hero} data-played={played || undefined}>
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />
      <div aria-hidden="true" className={styles.fade} />
      <span aria-hidden="true" className={styles.year}>
        {site.heroYear}
      </span>

      <h1 aria-label="Every brand needs the right NUDGE" className={styles.title}>
        <span aria-hidden="true" className={styles.tag}>
          Every brand
          <br />
          needs the right
        </span>
        <Image
          ref={markRef}
          src="/brand/nudge-wordmark.svg"
          alt="NUDGE"
          width={5027}
          height={1885}
          className={styles.mark}
          preload
          fetchPriority="high"
        />
      </h1>

      <div aria-hidden="true" className={styles.chevron}>
        <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
          <path
            d="M1 1L10 10L19 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </section>
  );
}

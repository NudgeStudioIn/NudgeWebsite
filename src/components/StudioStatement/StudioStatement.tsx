"use client";

import { useEffect, useRef } from "react";
import { manifesto, palette, studioStatement, studioStats } from "@/content/site";
import { clamp01 } from "@/lib/format";
import { NAV_HEIGHT, useAnimationFrame } from "@/lib/motion";
import styles from "./StudioStatement.module.css";

/** Tuning for the scroll sequence (the original design's defaults). */
const PUSH_INTENSITY = 1;
const COVERAGE = 1;
const FLOOD_COLOR = palette.navy;

type Spring = { x: number; v: number };

/**
 * Right-edge x of the blue pill (width `tipX`, height `h`, corner radius
 * min(h/2, tipX)) at height `y`, including the clamped radius while narrow.
 */
function edgeX(tipX: number, h: number, y: number) {
  if (tipX <= 0) return -1e9;
  const r = Math.min(h / 2, tipX);
  if (y >= r && y <= h - r) return tipX;
  const dy = y < r ? r - y : y - (h - r);
  const inside = r * r - dy * dy;
  return tipX - r + (inside > 0 ? Math.sqrt(inside) : 0);
}

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * Pinned 320vh scroll scene: the statement rises in line by line, then a blue
 * flood sweeps in from the left and springs each line aside, revealing the
 * manifesto inside the blue.
 */
export function StudioStatement() {
  const rootRef = useRef<HTMLDivElement>(null);
  const floodRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLElement | null)[]>([]);
  const springs = useRef<Spring[]>(studioStatement.map(() => ({ x: 0, v: 0 })));
  const dims = useRef({ W: 0, H: 0 });

  useEffect(() => {
    const onResize = () => {
      const root = rootRef.current;
      const flood = floodRef.current;
      if (!root) return;
      dims.current = { W: root.clientWidth, H: window.innerHeight };
      if (flood) {
        const radius = `${(dims.current.H - NAV_HEIGHT) / 2}px`;
        flood.style.borderTopRightRadius = radius;
        flood.style.borderBottomRightRadius = radius;
      }
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useAnimationFrame(() => {
    const root = rootRef.current;
    const { W, H } = dims.current;
    if (!root || !W) return;

    const rect = root.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const p = total > 0 ? clamp01(-rect.top / total) : 0;

    const hEff = H - NAV_HEIGHT;
    const radius = hEff / 2;
    // Hold the statement readable, then start the blue push.
    const tipX = easeInOutQuad(clamp01((p - 0.45) / 0.25)) * (COVERAGE * W + radius);

    if (floodRef.current) floodRef.current.style.width = `${Math.max(0, tipX)}px`;

    if (copyRef.current) {
      // Manifesto fades in once the blue has taken over, holds, then fades as Work rises.
      const opIn = clamp01((p - 0.72) / 0.05);
      const opOut = clamp01((0.99 - p) / 0.04);
      copyRef.current.style.opacity = String(Math.min(opIn, opOut));
    }
    if (hintRef.current) hintRef.current.style.opacity = String(Math.max(0, 1 - p * 6));

    const baseLeft = 0.045 * W;
    const gap = 0.032 * W + 26;
    lineRefs.current.forEach((el, i) => {
      if (!el) return;
      // Clear the widest point of the blue edge across this line's glyph height.
      const b = el.getBoundingClientRect();
      let fx = -1e9;
      for (let k = 0; k <= 5; k++) {
        const y = b.top + (b.bottom - b.top) * (k / 5);
        fx = Math.max(fx, edgeX(tipX, hEff, y - NAV_HEIGHT));
      }
      const target = Math.max(0, (fx - baseLeft) * PUSH_INTENSITY + gap);

      const s = springs.current[i];
      const stiffness = 0.15 - Math.abs(i - 3) * 0.006;
      s.v += (target - s.x) * stiffness;
      s.v *= 0.76;
      s.x += s.v;
      if (s.x < 0) {
        s.x = 0;
        s.v = 0;
      }
      // Never let the blue overtake the line: hold a constant gap on contact.
      if (s.x < target) {
        s.x = target;
        if (s.v < 0) s.v = 0;
      }
      const rot = Math.max(-2.4, Math.min(2.4, s.v * 0.015));

      // Gentle staggered rise-in over the first part of the scroll.
      const rise = 1 - Math.pow(1 - clamp01((p - i * 0.03) / 0.16), 3);
      el.style.opacity = String(rise);
      el.style.transform = `translateX(${s.x}px) translateY(${(1 - rise) * 46}px) rotate(${rot}deg)`;
    });
  });

  return (
    <>
      {/* Drain from the liquid blue of the hero into the off-white studio. */}
      <div aria-hidden="true" className={styles.drain} />

      <div ref={rootRef} id="studio" className={styles.root}>
        <div className={styles.stage}>
          <div ref={floodRef} className={styles.flood} style={{ background: FLOOD_COLOR }} />

          {studioStatement.map(({ as: Tag, segments }, i) => (
            <Tag
              key={i}
              ref={(el: HTMLElement | null) => {
                lineRefs.current[i] = el;
              }}
              className={styles.line}
              style={{ top: `${10.5 + i * 13}vh` }}
            >
              {segments.map((seg, j) =>
                seg.color ? (
                  <span key={j} style={{ color: seg.color }}>
                    {seg.text}
                  </span>
                ) : (
                  seg.text
                ),
              )}
            </Tag>
          ))}

          <div ref={copyRef} className={styles.copy}>
            <p className={styles.lead}>{manifesto[0]}</p>
            <p className={styles.body}>{manifesto[1]}</p>
            <dl className={styles.stats}>
              {studioStats.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <dt className={styles.statLabel}>{stat.label}</dt>
                  <dd className={styles.statValue}>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div ref={hintRef} aria-hidden="true" className={styles.hint}>
            <span>Scroll</span>
            <span className={styles.hintRule} />
          </div>
        </div>
      </div>
    </>
  );
}

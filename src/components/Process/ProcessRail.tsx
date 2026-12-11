"use client";

import { useRef } from "react";
import { clamp01 } from "@/lib/format";
import { useAnimationFrame } from "@/lib/motion";
import styles from "./Process.module.css";

/** Horizontal rail that draws itself as the enclosing section scrolls into view. */
export function ProcessRail() {
  const fillRef = useRef<HTMLDivElement>(null);

  useAnimationFrame(() => {
    const fill = fillRef.current;
    const section = fill?.closest("section");
    if (!fill || !section) return;
    const r = section.getBoundingClientRect();
    const draw = clamp01((window.innerHeight * 0.82 - r.top) / (r.height || 1));
    fill.style.transform = `translateY(-50%) scaleX(${draw})`;
  });

  return (
    <>
      <div aria-hidden="true" className={styles.railTrack} />
      <div ref={fillRef} aria-hidden="true" className={styles.railFill} />
    </>
  );
}

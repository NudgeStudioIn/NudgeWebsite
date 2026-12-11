"use client";

import { useRef, useState } from "react";
import { services } from "@/content/site";
import { clamp01, pad2 } from "@/lib/format";
import { useAnimationFrame } from "@/lib/motion";
import styles from "./Services.module.css";

export function Services() {
  /** Hovered service, or null when the pointer has left the list. */
  const [active, setActive] = useState<number | null>(null);
  /** The counter and progress bar keep showing the last service visited. */
  const [lastActive, setLastActive] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const descRefs = useRef<(HTMLDivElement | null)[]>([]);
  const descHeights = useRef<number[]>(services.map(() => 0));

  const onEnter = (index: number, nameRow: HTMLElement) => {
    setActive(index);
    setLastActive(index);
    const rows = rowsRef.current;
    if (!rows) return;
    // Node + tick connect the rail to the active service name.
    const rr = rows.getBoundingClientRect();
    const ar = nameRow.getBoundingClientRect();
    const top = `${ar.top - rr.top + ar.height / 2}px`;
    markerRefs.current.forEach((el) => el?.style.setProperty("top", top));
  };

  useAnimationFrame(() => {
    const section = sectionRef.current;
    if (section && railFillRef.current) {
      const sr = section.getBoundingClientRect();
      const draw = clamp01((window.innerHeight * 0.85 - sr.top) / (sr.height || 1));
      railFillRef.current.style.transform = `translateX(-50%) scaleY(${draw})`;
    }

    // Ease each description open/closed so neighbouring rows move naturally.
    descRefs.current.forEach((el, i) => {
      if (!el) return;
      const target = i === active ? el.scrollHeight : 0;
      let cur = descHeights.current[i];
      cur = Math.abs(target - cur) < 0.5 ? target : cur + (target - cur) * 0.2;
      if (cur === descHeights.current[i]) return;
      descHeights.current[i] = cur;
      el.style.height = `${cur}px`;
    });
  });

  return (
    <section ref={sectionRef} id="services" className={styles.section}>
      <div aria-hidden="true" className={styles.rail}>
        <div className={styles.railTrack} />
        <div ref={railFillRef} className={styles.railFill} />
      </div>

      <div className={styles.grid}>
        <div className={styles.intro}>
          <h2 className={styles.title}>
            The full spectrum of brand building<span className={styles.dot}>.</span>
          </h2>
          <div className={styles.counter} aria-hidden="true">
            <span className={styles.counterText}>
              {pad2(lastActive + 1)} / {pad2(services.length)}
            </span>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${((lastActive + 1) / services.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div
          ref={rowsRef}
          className={styles.rows}
          data-has-active={active !== null || undefined}
          onMouseLeave={() => setActive(null)}
        >
          <div
            ref={(el) => {
              markerRefs.current[0] = el;
            }}
            aria-hidden="true"
            className={styles.tick}
          />
          <div
            ref={(el) => {
              markerRefs.current[1] = el;
            }}
            aria-hidden="true"
            className={styles.node}
          />

          {services.map((service, i) => (
            <div
              key={service.name}
              className={styles.service}
              data-active={active === i || undefined}
              onMouseEnter={(e) => onEnter(i, e.currentTarget.firstElementChild as HTMLElement)}
            >
              <div className={styles.nameRow}>
                <span className={styles.num}>{pad2(i + 1)}</span>
                <h3 className={styles.name}>{service.name}</h3>
              </div>
              <div
                ref={(el) => {
                  descRefs.current[i] = el;
                }}
                className={styles.desc}
              >
                <p className={styles.descText}>{service.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

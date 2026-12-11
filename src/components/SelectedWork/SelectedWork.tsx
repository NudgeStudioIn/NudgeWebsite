"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { projects, type Project } from "@/content/site";
import { clamp01, pad2 } from "@/lib/format";
import { useAnimationFrame } from "@/lib/motion";
import { buildFilters, filterProjects, type FilterLabel } from "@/lib/work";
import { ProjectMedia } from "./ProjectMedia";
import styles from "./SelectedWork.module.css";

const filters = buildFilters(projects);

/** Width of the media panel that slides open on hover. */
const panelWidth = (sectionWidth: number) => Math.min(360, Math.max(190, sectionWidth * 0.24));

const projectHref = (p: Project) => `/work/${p.id}`;

export function SelectedWork() {
  const [activeFilter, setActiveFilter] = useState<FilterLabel>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = useMemo(() => filterProjects(projects, activeFilter), [activeFilter]);

  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const railNodeRef = useRef<HTMLDivElement>(null);
  const railTickRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef(0);
  /** Row opened by a first tap on touch devices; a second tap follows the link. */
  const touchOpenId = useRef<string | null>(null);
  /** Current (tweened) width of each row's media panel. */
  const panelWidths = useRef(new Map<string, number>());

  const showRailMarker = (row: HTMLElement) => {
    const section = sectionRef.current;
    if (!section) return;
    const sr = section.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    const top = `${rr.top - sr.top + rr.height / 2}px`;
    railNodeRef.current?.style.setProperty("top", top);
    railTickRef.current?.style.setProperty("top", top);
    section.dataset.railActive = "";
  };

  const hideRailMarker = () => {
    if (sectionRef.current) delete sectionRef.current.dataset.railActive;
  };

  const openRow = (row: HTMLElement, id: string) => {
    window.clearTimeout(hideTimer.current);
    setOpenId(id);
    showRailMarker(row);
  };

  const onRowLeave = () => {
    setOpenId(null);
    touchOpenId.current = null;
    hideTimer.current = window.setTimeout(hideRailMarker, 150);
  };

  const onRowClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!window.matchMedia("(hover: none)").matches) return; // Mouse: just navigate.
    if (touchOpenId.current !== id) {
      e.preventDefault();
      openRow(e.currentTarget, id);
      touchOpenId.current = id;
    }
  };

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // Reveal rows as they scroll into view (re-run when the filter changes the list).
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    list.querySelectorAll<HTMLElement>("[data-work-row]:not([data-revealed])").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [visible]);

  useAnimationFrame(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    // Draw the rail as the section scrolls through the viewport.
    const sr = section.getBoundingClientRect();
    const draw = clamp01((window.innerHeight - sr.top) / (sr.height || 1));
    railFillRef.current?.style.setProperty("transform", `translateX(-50%) scaleY(${draw})`);

    // Ease each row's media panel towards its target width.
    const openWidth = panelWidth(section.clientWidth);
    list.querySelectorAll<HTMLElement>("[data-work-row]").forEach((row) => {
      const id = row.dataset.workRow!;
      const panel = row.firstElementChild as HTMLElement | null;
      if (!panel) return;
      const target = row.dataset.open !== undefined ? openWidth : 0;
      let cur = panelWidths.current.get(id) ?? 0;
      cur = Math.abs(target - cur) < 0.4 ? target : cur + (target - cur) * 0.18;
      if (cur === panelWidths.current.get(id)) return;
      panelWidths.current.set(id, cur);
      panel.style.width = `${cur}px`;
      panel.style.paddingRight = cur > 4 ? "clamp(1.5rem,3vw,3.25rem)" : "0";
    });
  });

  return (
    <section ref={sectionRef} id="work" className={styles.section}>
      <div aria-hidden="true" className={styles.rail}>
        <div className={styles.railTrack} />
        <div ref={railFillRef} className={styles.railFill} />
        <div ref={railTickRef} className={styles.railTick} />
        <div ref={railNodeRef} className={styles.railNode} />
      </div>

      <div className={styles.heading}>
        <h2 className={styles.title}>
          Selected <span className={styles.navy}>Work</span>
          <span className={styles.amber}>.</span>
        </h2>
      </div>

      <div className={styles.toolbar}>
        <div role="group" aria-label="Filter projects by discipline" className={styles.filters}>
          {filters.map((f) => {
            const active = f.label === activeFilter;
            return (
              <button
                key={f.label}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(f.label)}
                className={styles.pill}
                style={
                  active ? { background: f.activeBg, color: f.activeFg, borderColor: f.activeBg } : undefined
                }
              >
                {f.label} · {f.count}
              </button>
            );
          })}
        </div>
        <span className={styles.count} aria-live="polite">
          [ {visible.length} ]
        </span>
      </div>

      <ul ref={listRef} className={styles.list}>
        {visible.map((p, i) => (
          <li key={p.id}>
            <a
              href={projectHref(p)}
              data-work-row={p.id}
              data-open={openId === p.id || undefined}
              className={styles.row}
              style={{ "--reveal-delay": `${i * 0.04}s` } as CSSProperties}
              onMouseEnter={(e) => openRow(e.currentTarget, p.id)}
              onMouseLeave={onRowLeave}
              onClick={(e) => onRowClick(e, p.id)}
            >
              <div className={styles.panel}>
                <ProjectMedia project={p} />
              </div>
              <div className={styles.rowBody}>
                <div className={styles.meta}>
                  <span className={styles.num}>{pad2(i + 1)}</span>
                  <span className={styles.category}>{p.category}</span>
                </div>
                <div className={styles.text}>
                  <h3 className={styles.projectTitle}>{p.title}</h3>
                  <p className={styles.headline}>{p.headline}</p>
                </div>
                <span className={styles.year}>{p.year}</span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

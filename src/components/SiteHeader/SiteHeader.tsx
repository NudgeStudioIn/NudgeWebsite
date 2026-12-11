"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { mobileNavLinks, navLinks, site, trackedSections, type SectionId } from "@/content/site";
import { clamp01 } from "@/lib/format";
import styles from "./SiteHeader.module.css";

type NavState = {
  /** Header sits over the dark hero: light logo and links. */
  overHero: boolean;
  /** Scrolled past the hero: frosted glass background. */
  frosted: boolean;
  active: SectionId;
};

const initialState: NavState = { overHero: true, frosted: false, active: "studio" };

function readNavState(): NavState {
  const landing = document.getElementById("landing");
  const overHero = !!landing && landing.getBoundingClientRect().bottom > 90;
  const frosted = window.scrollY > 80 && !overHero;

  let active: SectionId = "studio";
  const trigger = window.innerHeight * 0.35;
  for (const id of trackedSections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= trigger) active = id;
  }
  return { overHero, frosted, active };
}

export function SiteHeader() {
  const [nav, setNav] = useState<NavState>(initialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const update = useCallback(() => {
    const next = readNavState();
    setNav((prev) =>
      prev.overHero === next.overHero && prev.frosted === next.frosted && prev.active === next.active
        ? prev
        : next,
    );

    // Continuous value: write straight to the DOM instead of re-rendering per scroll event.
    const doc = document.documentElement;
    const progress = clamp01(window.scrollY / (doc.scrollHeight - window.innerHeight || 1));
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
  }, []);

  useEffect(() => {
    // Sync once after first paint (the page may load already scrolled), then on every scroll.
    const initial = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // Lock page scroll and allow Escape to dismiss while the mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        className={styles.header}
        data-over-hero={nav.overHero || undefined}
        data-frosted={nav.frosted || undefined}
      >
        <div className={styles.inner}>
          <a href="#landing" aria-label={site.name} className={styles.logoLink}>
            <Image
              src="/brand/nudge-studio-logo.svg"
              alt={site.name}
              width={372}
              height={218}
              className={styles.logo}
              loading="eager"
            />
          </a>

          <nav aria-label="Main navigation" className={styles.links}>
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={styles.link}
                aria-current={nav.active === link.id ? "true" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a href="#contact" className={styles.cta}>
            <span>Start a project</span>
            <span aria-hidden="true" className={styles.arrow}>
              →
            </span>
          </a>

          <button
            type="button"
            className={styles.hamburger}
            data-open={menuOpen || undefined}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={styles.bar} />
            <span className={styles.bar} />
          </button>
        </div>
        <div ref={progressRef} aria-hidden="true" className={styles.progress} />
      </header>

      <div id="mobile-menu" className={styles.mobileMenu} data-open={menuOpen || undefined}>
        <nav aria-label="Mobile navigation" className={styles.mobileLinks}>
          {mobileNavLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={closeMenu} className={styles.mobileLink}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className={styles.mobileFooter}>
          <span>
            {site.location} · Est. {site.established}
          </span>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
    </>
  );
}

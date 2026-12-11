import { palette, site } from "@/content/site";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section id="contact" className={styles.section}>
      <span className={styles.eyebrow}>
        <svg width="40" height="40" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M12 40 C12 30 20 26 27 30 L27 20 C27 15 34 15 34 20 L34 27 C40 25 48 28 48 37 C48 48 40 52 30 52 C20 52 12 48 12 40 Z"
            stroke={palette.paper}
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="55" cy="24" r="5" fill={palette.amber} />
        </svg>
        05 / Get in touch
      </span>

      <h2 className={styles.title}>
        {site.tagline}
        <span className={styles.dot}>.</span>
      </h2>

      <a href={`mailto:${site.email}`} className={styles.email}>
        <span>{site.email}</span>
        <span aria-hidden="true" className={styles.arrow}>
          →
        </span>
      </a>

      <footer className={styles.footer}>
        <span className={styles.location}>
          {site.location} · Est. {site.established}
        </span>
        <div className={styles.social}>
          {site.social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              {s.label}
            </a>
          ))}
        </div>
      </footer>
    </section>
  );
}

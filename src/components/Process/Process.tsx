import { palette, processSteps } from "@/content/site";
import { pad2 } from "@/lib/format";
import { ProcessRail } from "./ProcessRail";
import styles from "./Process.module.css";

const { navy, amber, paper } = palette;

/** One icon per step, in order: Curiosity, Strategy, Design, Delivery. */
const icons = [
  <svg key="curiosity" width="70" height="70" viewBox="0 0 64 64" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8 26a18 18 0 1 1 36 0 18 18 0 0 1-36 0Zm10 0a8 8 0 1 0 16 0 8 8 0 0 0-16 0Z"
      fill={navy}
    />
    <rect x="38.5" y="36" width="20" height="10" rx="5" transform="rotate(45 42 41)" fill={navy} />
    <circle cx="26" cy="26" r="5" fill={amber} />
  </svg>,
  <svg key="strategy" width="70" height="70" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="15" y="9" width="8" height="46" rx="4" fill={navy} />
    <path d="M23 12 L52 20 L23 33 Z" fill={navy} />
    <circle cx="46" cy="18.5" r="4.5" fill={amber} />
  </svg>,
  <svg key="design" width="70" height="70" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 7 L47 31 L32 56 L17 31 Z" fill={navy} />
    <circle cx="32" cy="27" r="5" fill={paper} />
    <circle cx="32" cy="45" r="4.5" fill={amber} />
  </svg>,
  <svg key="delivery" width="70" height="70" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="13" y="25" width="38" height="29" rx="5" fill={navy} />
    <rect x="28.5" y="25" width="7" height="29" fill={paper} />
    <path d="M32 25 C25 13 14 18 23 25 Z M32 25 C39 13 50 18 41 25 Z" fill={navy} />
    <circle cx="32" cy="25" r="4.5" fill={amber} />
  </svg>,
];

export function Process() {
  return (
    <section id="process" className={styles.section}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>04 / How we work</span>
        <h2 className={styles.title}>
          From first <em className={styles.emphasis}>nudge</em> to finished brand
          <span className={styles.dot}>.</span>
        </h2>
      </header>

      <div className={styles.grid}>{icons.map((icon) => <div key={icon.key} className={styles.icon}>{icon}</div>)}</div>

      <div className={styles.spine}>
        <ProcessRail />
        {processSteps.map((step) => (
          <div key={step.name} className={styles.nodeCell}>
            <div className={styles.node} />
          </div>
        ))}
      </div>

      <ol className={`${styles.grid} ${styles.steps}`}>
        {processSteps.map((step, i) => (
          <li key={step.name} className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepNum}>{pad2(i + 1)}</span>
              <h3 className={styles.stepName}>{step.name}</h3>
            </div>
            <p className={styles.stepDesc}>{step.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

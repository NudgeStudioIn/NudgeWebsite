import type { Project } from "@/content/site";
import { isVideo, projectGradient } from "@/lib/work";
import styles from "./SelectedWork.module.css";

/** The discipline gradient, with the project's image or looping video on top when it has one. */
export function ProjectMedia({ project }: { project: Project }) {
  const { media } = project;
  return (
    <div className={styles.media} style={{ background: projectGradient(project) }}>
      {media &&
        (isVideo(media) ? (
          <video src={media} className={styles.mediaFill} autoPlay muted loop playsInline aria-hidden="true" />
        ) : (
          // Decorative and sized by its panel; next/image's layout constraints don't fit here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media} alt="" className={styles.mediaFill} loading="lazy" decoding="async" />
        ))}
    </div>
  );
}

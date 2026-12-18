import { Card } from "./Card";
import styles from "./FeatureCard.module.css";

export function FeatureCard({
  image,
  imageAlt = "",
  icon,
  title,
  description,
  interactive = false,
  className,
}) {
  return (
    <Card interactive={interactive} padding="none" className={className}>
      <article className={styles.article}>
        {image && (
          <div className={styles.mediaStage}>
            <img src={image} alt={imageAlt} className={styles.img} />
          </div>
        )}
        <div className={styles.content}>
          {icon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          {title && <h3 className={styles.title}>{title}</h3>}
          {description && <p className={styles.description}>{description}</p>}
        </div>
      </article>
    </Card>
  );
}

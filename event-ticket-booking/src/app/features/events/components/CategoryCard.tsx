import type { LucideIcon } from "lucide-react";
import type { EventCategory } from "../types/event.types";
import styles from "./CategoryCard.module.scss";

type CategoryCardProps = {
  category: EventCategory;
  icon: LucideIcon;
  selected: boolean;
  onSelect: () => void;
};

export default function CategoryCard({
  category,
  icon: Icon,
  selected,
  onSelect,
}: CategoryCardProps) {
  return (
    <button
      className={`${styles.categoryCard} ${selected ? styles.selected : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className={styles.iconBox}>
        <Icon aria-hidden="true" />
      </span>
      <span className={styles.textContent}>
        <span className={styles.title}>{category.title}</span>
        <span className={styles.count}>
          {category.upcomingCount} upcoming shows
        </span>
      </span>
    </button>
  );
}

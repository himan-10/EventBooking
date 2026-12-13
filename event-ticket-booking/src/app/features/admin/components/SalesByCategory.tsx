import type { AdminDashboardData } from "../types/adminDashboard.types";
import styles from "./SalesByCategory.module.scss";

export default function SalesByCategory({
  data,
}: {
  data: AdminDashboardData["salesByCategory"];
}) {
  return (
    <section className={styles.card} aria-labelledby="category-sales-title">
      <header className={styles.header}>
        <h2 id="category-sales-title">Sales by Category</h2>
        <p>Ticket sales by event type</p>
      </header>
      <ul className={styles.categories}>
        {data.map((category) => (
          <li className={styles.category} key={category.name}>
            <div className={styles.categoryHeader}>
              <span>{category.name}</span>
              <strong>{category.share}%</strong>
            </div>
            <div
              className={styles.track}
              role="progressbar"
              aria-label={`${category.name} sales`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={category.share}
            >
              <span
                className={styles.fill}
                style={{ width: `${category.share}%` }}
              />
            </div>
          </li>
        ))}
        {data.length === 0 && (
          <li className={styles.emptyState}>No ticket sales yet.</li>
        )}
      </ul>
    </section>
  );
}

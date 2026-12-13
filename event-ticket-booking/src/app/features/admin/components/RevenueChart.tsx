import type { AdminDashboardData } from "../types/adminDashboard.types";
import styles from "./RevenueChart.module.scss";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function RevenueChart({
  data,
}: {
  data: AdminDashboardData["revenueByMonth"];
}) {
  const maxRevenue = Math.max(...data.map((item) => item.revenue), 0);

  return (
    <section className={styles.card} aria-labelledby="revenue-chart-title">
      <header className={styles.header}>
        <div>
          <h2 id="revenue-chart-title">Ticket Revenue Trend</h2>
          <p>Confirmed ticket revenue for the last seven months</p>
        </div>
        <span className={styles.unit}>USD ($)</span>
      </header>

      <div
        className={styles.chart}
        role="img"
        aria-label={`Monthly ticket revenue: ${data
          .map(
            (month) =>
              `${month.month} ${month.year} ${currency.format(month.revenue)}`,
          )
          .join(", ")}`}
      >
        <div className={styles.bars}>
          {data.map((month, index) => {
            const height =
              maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
            return (
              <div
                className={styles.month}
                key={`${month.year}-${month.month}`}
              >
                <div className={styles.barSlot}>
                  <div
                    className={`${styles.bar} ${
                      index === data.length - 1 ? styles.currentMonth : ""
                    }`}
                    style={{
                      height: `${height}%`,
                      opacity: index === data.length - 1 ? 1 : 0.72,
                    }}
                    title={`${month.month} ${month.year}: ${currency.format(
                      month.revenue,
                    )}`}
                  />
                </div>
                <span
                  className={
                    index === data.length - 1 ? styles.currentLabel : undefined
                  }
                >
                  {month.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

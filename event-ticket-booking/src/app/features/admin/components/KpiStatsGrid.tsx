import {
  CalendarDays,
  CircleDollarSign,
  Percent,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { AdminDashboardData } from "../types/adminDashboard.types";
import styles from "./KpiStatsGrid.module.scss";

type Kpi = {
  label: string;
  value: string;
  icon: LucideIcon;
  statuses?: Array<{ label: string; tone: "neutral" | "warning" }>;
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function KpiStatsGrid({
  summary,
}: {
  summary: AdminDashboardData["summary"];
}) {
  const kpis: Kpi[] = [
    {
      label: "Total Revenue",
      value: currency.format(summary.totalRevenue),
      icon: CircleDollarSign,
    },
    {
      label: "Tickets Sold",
      value: summary.ticketsSold.toLocaleString(),
      icon: Ticket,
    },
    {
      label: "Active Events",
      value: summary.activeEvents.toLocaleString(),
      icon: CalendarDays,
      statuses: [
        { label: `${summary.soldOutEvents} Sold Out`, tone: "neutral" },
        { label: `${summary.lowStockEvents} Low Stock`, tone: "warning" },
      ],
    },
    {
      label: "Occupancy Rate",
      value: `${summary.occupancyRate.toFixed(1)}%`,
      icon: Percent,
    },
  ];

  return (
    <section className={styles.grid} aria-label="Key performance indicators">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <article className={styles.card} key={kpi.label}>
            <div className={styles.cardHeader}>
              <p>{kpi.label}</p>
              <span className={styles.iconBox}>
                <Icon aria-hidden="true" />
              </span>
            </div>
            <strong className={styles.value}>{kpi.value}</strong>
            {kpi.statuses ? (
              <div className={styles.statuses}>
                {kpi.statuses?.map((status) => (
                  <span
                    className={`${styles.status} ${styles[status.tone]}`}
                    key={status.label}
                  >
                    {status.label}
                  </span>
                ))}
              </div>
            ) : <span className={styles.metricCaption}>All-time totals</span>}
          </article>
        );
      })}
    </section>
  );
}

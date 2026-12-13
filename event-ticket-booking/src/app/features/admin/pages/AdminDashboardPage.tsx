"use client";

import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/apiClient";
import { getAdminDashboard } from "@/shared/api/adminApi";
import type { AdminDashboardData } from "../types/adminDashboard.types";
import KpiStatsGrid from "../components/KpiStatsGrid";
import RecentBookingsTable from "../components/RecentBookingsTable";
import RevenueChart from "../components/RevenueChart";
import SalesByCategory from "../components/SalesByCategory";
import styles from "./AdminDashboardPage.module.scss";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void getAdminDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(
              requestError,
              "Could not load dashboard analytics.",
            ),
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  if (error) {
    return (
      <div className={styles.state} role="alert">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setError(null);
            setRefreshVersion((version) => version + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (isLoading || !dashboard) {
    return (
      <div className={styles.state} role="status">
        Loading dashboard analytics…
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <KpiStatsGrid summary={dashboard.summary} />
      <div className={styles.chartsGrid}>
        <RevenueChart data={dashboard.revenueByMonth} />
        <SalesByCategory data={dashboard.salesByCategory} />
      </div>
      <RecentBookingsTable bookings={dashboard.recentBookings} />
    </div>
  );
}

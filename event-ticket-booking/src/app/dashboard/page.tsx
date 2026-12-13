import type { Metadata } from "next";
import RequireAuth from "@/shared/auth/RequireAuth";
import UserDashboardPage from "@/features/dashboard/pages/UserDashboardPage";

export const metadata: Metadata = {
  title: "Your Dashboard | Eventra",
  description: "See your upcoming Eventra bookings and account activity.",
};

export default function DashboardRoute() {
  return (
    <RequireAuth>
      <UserDashboardPage />
    </RequireAuth>
  );
}

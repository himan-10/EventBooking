import type { Metadata } from "next";
import AdminDashboardPage from "@/features/admin/pages/AdminDashboardPage";

export const metadata: Metadata = {
  title: "Admin Dashboard | Eventra",
};

export default function AdminHomePage() {
  return <AdminDashboardPage />;
}

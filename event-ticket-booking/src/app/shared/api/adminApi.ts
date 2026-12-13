import { apiClient } from "./apiClient";
import type { AdminDashboardData } from "@/features/admin/types/adminDashboard.types";

type AdminDashboardResponse = {
  success: true;
} & AdminDashboardData;

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const { data } =
    await apiClient.get<AdminDashboardResponse>("/admin/dashboard");
  return data;
}

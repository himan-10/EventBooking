export type DashboardBookingStatus = "confirmed" | "cancelled" | "completed";

export type AdminDashboardData = {
  summary: {
    totalRevenue: number;
    ticketsSold: number;
    activeEvents: number;
    occupancyRate: number;
    soldOutEvents: number;
    lowStockEvents: number;
  };
  revenueByMonth: Array<{
    month: string;
    year: number;
    revenue: number;
  }>;
  salesByCategory: Array<{
    name: string;
    tickets: number;
    share: number;
  }>;
  recentBookings: Array<{
    id: string;
    customer: string;
    event: string;
    tickets: number;
    amount: number;
    status: DashboardBookingStatus;
    bookedAt: string;
  }>;
};

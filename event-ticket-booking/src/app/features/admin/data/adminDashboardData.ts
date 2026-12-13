export type DashboardBookingStatus = "confirmed" | "cancelled" | "completed";

export type DashboardBooking = {
  id: string;
  customer: string;
  event: string;
  tickets: number;
  amount: number;
  status: DashboardBookingStatus;
};

export const revenueByMonth = [
  { month: "Apr", height: 42, opacity: 0.5 },
  { month: "May", height: 58, opacity: 0.6 },
  { month: "Jun", height: 68, opacity: 0.7 },
  { month: "Jul", height: 62, opacity: 0.65 },
  { month: "Aug", height: 76, opacity: 0.8 },
  { month: "Sep", height: 88, opacity: 0.9 },
  { month: "Oct", height: 96, opacity: 1 },
];

export const salesByCategory = [
  { name: "Music & Concerts", share: 48 },
  { name: "Tech & SaaS", share: 29 },
  { name: "Esports & Gaming", share: 15 },
  { name: "Arts & Culture", share: 8 },
];

export const recentBookings: DashboardBooking[] = [
  {
    id: "BKG-90418",
    customer: "Alex Rivera",
    event: "Neon Horizon Live Tour",
    tickets: 2,
    amount: 190,
    status: "confirmed",
  },
  {
    id: "BKG-90392",
    customer: "Priya Sharma",
    event: "Cloud & AI Summit 2026",
    tickets: 1,
    amount: 135,
    status: "confirmed",
  },
  {
    id: "BKG-90381",
    customer: "Jordan Lee",
    event: "Luminary Digital Art Gala",
    tickets: 2,
    amount: 162,
    status: "cancelled",
  },
  {
    id: "BKG-90367",
    customer: "Morgan Chen",
    event: "Apex World Esports Finals",
    tickets: 3,
    amount: 477,
    status: "confirmed",
  },
  {
    id: "BKG-90351",
    customer: "Sam Patel",
    event: "Skyline Rooftop Jazz Quartet",
    tickets: 2,
    amount: 118,
    status: "completed",
  },
];

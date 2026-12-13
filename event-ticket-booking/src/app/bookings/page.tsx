import type { Metadata } from "next";
import MyBookingsPage from "@/features/bookings/pages/MyBookingsPage";
import RequireAuth from "@/shared/auth/RequireAuth";

export const metadata: Metadata = {
  title: "My Bookings | Eventra",
  description: "Review and manage your Eventra event reservations.",
};

export default function BookingsRoute() {
  return (
    <RequireAuth>
      <MyBookingsPage />
    </RequireAuth>
  );
}

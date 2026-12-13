import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type {
  AdminDashboardData,
  DashboardBookingStatus,
} from "../types/adminDashboard.types";
import styles from "./RecentBookingsTable.module.scss";

const statusLabels: Record<DashboardBookingStatus, string> = {
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function RecentBookingsTable({
  bookings,
}: {
  bookings: AdminDashboardData["recentBookings"];
}) {
  return (
    <section className={styles.card} aria-labelledby="recent-bookings-title">
      <header className={styles.header}>
        <h2 id="recent-bookings-title">Recent Bookings</h2>
        <Link href="/admin/events">
          Manage All Events
          <ArrowRight aria-hidden="true" />
        </Link>
      </header>
      <div className={styles.tableScroller}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Booking ID</th>
              <th scope="col">Customer</th>
              <th scope="col">Event</th>
              <th scope="col">Tickets</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td className={styles.bookingId}>{booking.id}</td>
                <td className={styles.customer}>{booking.customer}</td>
                <td className={styles.event}>{booking.event}</td>
                <td className={styles.numeric}>{booking.tickets}</td>
                <td className={styles.amount}>
                  {currency.format(booking.amount)}
                </td>
                <td>
                  <span
                    className={`${styles.status} ${styles[booking.status]}`}
                  >
                    {statusLabels[booking.status]}
                  </span>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td className={styles.emptyState} colSpan={6}>
                  No bookings have been made yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

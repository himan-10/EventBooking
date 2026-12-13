"use client";

import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppFooter from "@/shared/components/AppFooter";
import AppHeader from "@/shared/components/AppHeader";
import { getMyBookings } from "@/shared/api/bookingsApi";
import { getApiErrorMessage } from "@/shared/api/apiClient";
import { useAuth } from "@/shared/auth/AuthProvider";
import { toBookingItem } from "@/features/bookings/utils/bookingMappers";
import type { Booking } from "@/features/bookings/types/booking.types";
import styles from "./UserDashboardPage.module.scss";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatBookingDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function StatusBadge({ status }: { status: Booking["status"] }) {
  const label = status[0].toUpperCase() + status.slice(1);
  return <span className={`${styles.status} ${styles[status]}`}>{label}</span>;
}

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void getMyBookings()
      .then((response) => {
        if (active) {
          setBookings(response.map(toBookingItem));
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(requestError, "Could not load your bookings."),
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

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.status === "confirmed",
        )
        .sort(
          (left, right) =>
            new Date(left.eventDateTime).getTime() -
            new Date(right.eventDateTime).getTime(),
        ),
    [bookings],
  );
  const recentBookings = useMemo(
    () =>
      [...bookings]
        .sort(
          (left, right) =>
            new Date(right.bookedAt).getTime() -
            new Date(left.bookedAt).getTime(),
        )
        .slice(0, 4),
    [bookings],
  );
  const ticketsBooked = bookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce((total, booking) => total + booking.quantity, 0);
  const totalSpent = bookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce((total, booking) => total + booking.totalPrice, 0);

  return (
    <main className={`${styles.page} min-h-screen bg-eventra-background text-eventra-text`}>
      <AppHeader active="dashboard" />
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div>
            <p className={styles.eyebrow}>YOUR EVENTRA</p>
            <h1>Welcome back, {user?.name ?? "there"}</h1>
            <p>Here&apos;s what&apos;s happening with your event plans.</p>
          </div>
          <Link className={styles.primaryLink} href="/events">
            Explore Events
            <ArrowRight aria-hidden="true" />
          </Link>
        </header>

        {error && (
          <div className={styles.error} role="alert">
            <span>{error}</span>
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
        )}

        <section className={styles.summaryGrid} aria-label="Booking summary">
          <article className={styles.summaryCard}>
            <span className={styles.summaryIcon}><Ticket aria-hidden="true" /></span>
            <div>
              <span>Tickets booked</span>
              <strong>{isLoading ? "—" : ticketsBooked.toLocaleString()}</strong>
            </div>
          </article>
          <article className={styles.summaryCard}>
            <span className={styles.summaryIcon}><CalendarDays aria-hidden="true" /></span>
            <div>
              <span>Upcoming events</span>
              <strong>{isLoading ? "—" : upcomingBookings.length.toLocaleString()}</strong>
            </div>
          </article>
          <article className={styles.summaryCard}>
            <span className={styles.summaryIcon}><CircleDollarSign aria-hidden="true" /></span>
            <div>
              <span>Confirmed spend</span>
              <strong>{isLoading ? "—" : currency.format(totalSpent)}</strong>
            </div>
          </article>
        </section>

        <div className={styles.contentGrid}>
          <section className={styles.panel} aria-labelledby="upcoming-title">
            <header className={styles.panelHeader}>
              <div>
                <h2 id="upcoming-title">Your next event</h2>
                <p>Keep your upcoming tickets close at hand.</p>
              </div>
              <Link href="/bookings">
                All bookings <ArrowRight aria-hidden="true" />
              </Link>
            </header>
            {isLoading ? (
              <p className={styles.panelState} role="status">Loading your events…</p>
            ) : upcomingBookings[0] ? (
              <article className={styles.nextEvent}>
                <span className={styles.nextEventIcon}><CalendarDays aria-hidden="true" /></span>
                <div className={styles.nextEventInfo}>
                  <span className={styles.nextEventDate}>
                    {formatBookingDate(upcomingBookings[0].eventDateTime)}
                  </span>
                  {upcomingBookings[0].eventId ? (
                    <Link href={`/events/${upcomingBookings[0].eventId}`}>
                      {upcomingBookings[0].eventName}
                    </Link>
                  ) : (
                    <strong>{upcomingBookings[0].eventName}</strong>
                  )}
                  <span>{upcomingBookings[0].venue}</span>
                </div>
                <StatusBadge status={upcomingBookings[0].status} />
              </article>
            ) : (
              <div className={styles.panelState}>
                <p>No upcoming bookings yet.</p>
                <Link href="/events">Find your next event</Link>
              </div>
            )}
          </section>

          <section className={styles.panel} aria-labelledby="recent-title">
            <header className={styles.panelHeader}>
              <div>
                <h2 id="recent-title">Recent activity</h2>
                <p>Your latest ticket reservations.</p>
              </div>
              <Link href="/bookings">
                View all <ArrowRight aria-hidden="true" />
              </Link>
            </header>
            {isLoading ? (
              <p className={styles.panelState} role="status">Loading activity…</p>
            ) : recentBookings.length > 0 ? (
              <ul className={styles.recentList}>
                {recentBookings.map((booking) => (
                  <li key={booking.id}>
                    <span className={styles.recentIcon}><Ticket aria-hidden="true" /></span>
                    <div className={styles.recentInfo}>
                      {booking.eventId ? (
                        <Link href={`/events/${booking.eventId}`}>
                          {booking.eventName}
                        </Link>
                      ) : (
                        <strong>{booking.eventName}</strong>
                      )}
                      <span>
                        {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"} · {booking.eventDate}
                      </span>
                    </div>
                    <div className={styles.recentMeta}>
                      <strong>{currency.format(booking.totalPrice)}</strong>
                      <StatusBadge status={booking.status} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.panelState}>Your bookings will appear here.</p>
            )}
          </section>
        </div>
      </div>
      <AppFooter />
    </main>
  );
}

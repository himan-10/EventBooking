"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import AppFooter from "@/shared/components/AppFooter";
import AppHeader from "@/shared/components/AppHeader";
import {
  cancelBooking as cancelBookingRequest,
  getMyBookings,
} from "@/shared/api/bookingsApi";
import { getApiErrorMessage } from "@/shared/api/apiClient";
import BookingReceiptDialog from "../components/BookingReceiptDialog";
import BookingsTable from "../components/BookingsTable";
import CancelBookingDialog from "../components/CancelBookingDialog";
import { toBookingItem } from "../utils/bookingMappers";
import type { Booking, BookingStatus } from "../types/booking.types";
import styles from "./MyBookingsPage.module.scss";

type BookingFilter = "all" | BookingStatus;

const filters: Array<{ value: BookingFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [query, setQuery] = useState("");
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [bookingReceipt, setBookingReceipt] = useState<Booking | null>(null);

  useEffect(() => {
    let active = true;
    void getMyBookings()
      .then((response) => {
        if (active) setBookings(response.map(toBookingItem));
      })
      .catch((requestError: unknown) => {
        if (active) {
          setLoadError(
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

  const counts = useMemo(
    () => ({
      all: bookings.length,
      confirmed: bookings.filter((booking) => booking.status === "confirmed").length,
      cancelled: bookings.filter((booking) => booking.status === "cancelled").length,
      completed: bookings.filter((booking) => booking.status === "completed").length,
    }),
    [bookings],
  );

  const visibleBookings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = filter === "all" || booking.status === filter;
      const matchesSearch =
        !normalizedQuery ||
        `${booking.id} ${booking.eventName}`.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, filter, query]);

  async function confirmCancellation() {
    if (!bookingToCancel) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      await cancelBookingRequest(bookingToCancel.id);
      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingToCancel.id
            ? { ...booking, status: "cancelled" }
            : booking,
        ),
      );
      setBookingToCancel(null);
    } catch (requestError) {
      setCancelError(
        getApiErrorMessage(requestError, "Could not cancel this booking."),
      );
    } finally {
      setIsCancelling(false);
    }
  }

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
  }

  return (
    <main className={`${styles.page} min-h-screen bg-eventra-background text-eventra-text`}>
      <AppHeader active="bookings" />
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div>
            <h1>My Bookings</h1>
            <p>Manage your tickets and keep track of your experiences.</p>
          </div>
          <Link className={styles.bookAnother} href="/events">
            Book Another Event
            <ArrowRight aria-hidden="true" />
          </Link>
        </header>

        <section className={styles.bookingsPanel} aria-label="Your bookings">
          <div className={styles.toolbar}>
            <div className={styles.filterTabs} role="tablist" aria-label="Filter bookings">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === item.value}
                  className={filter === item.value ? styles.activeTab : ""}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label} <span>{counts[item.value]}</span>
                </button>
              ))}
            </div>
            <label className={styles.searchField}>
              <Search aria-hidden="true" />
              <span className={styles.visuallyHidden}>Search booking ID or event name</span>
              <input
                type="search"
                placeholder="Search bookings..."
                value={query}
                onChange={handleSearch}
              />
            </label>
          </div>

          {loadError ? (
            <div className={styles.loadError} role="alert">
              <p>{loadError}</p>
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setLoadError(null);
                  setRefreshVersion((version) => version + 1);
                }}
              >
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div className={styles.loadError} role="status">
              Loading your bookings…
            </div>
          ) : (
            <BookingsTable
              bookings={visibleBookings}
              onCancel={(booking) => {
                setCancelError(null);
                setBookingToCancel(booking);
              }}
              onReceipt={setBookingReceipt}
            />
          )}
        </section>
      </div>
      <AppFooter />
      <CancelBookingDialog
        booking={bookingToCancel}
        error={cancelError}
        isSubmitting={isCancelling}
        onKeep={() => setBookingToCancel(null)}
        onConfirm={() => void confirmCancellation()}
      />
      <BookingReceiptDialog
        booking={bookingReceipt}
        onClose={() => setBookingReceipt(null)}
      />
    </main>
  );
}

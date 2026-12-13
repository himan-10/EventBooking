"use client";

import { Minus, Plus, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EventItem } from "@/features/events/types/event.types";
import { createBooking } from "@/shared/api/bookingsApi";
import { getApiErrorMessage, getApiStatus } from "@/shared/api/apiClient";
import { useAuth } from "@/shared/auth/AuthProvider";
import styles from "./BookingCard.module.scss";

type Props = {
  event: EventItem;
  onConfirmed: (reference: string) => void;
};

export default function BookingCard({ event, onConfirmed }: Props) {
  const router = useRouter();
  const { user, status: authStatus, error: authError } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const availableSeats =
    event.availability === "past" || event.availability === "sold-out"
      ? 0
      : Math.min(event.seatsLeft ?? 42, 10);
  const maxQuantity = Math.max(0, availableSeats);
  const subtotal = quantity * event.price;
  const total = subtotal;

  async function confirmBooking() {
    if (confirming || quantity < 1 || quantity > maxQuantity) return;
    if (!user) {
      if (authStatus === "error") {
        setError("Your session could not be checked. Please try again.");
        return;
      }
      router.push(
        `/auth?returnTo=${encodeURIComponent(`/events/${event.id}`)}`,
      );
      return;
    }

    setConfirming(true);
    setError(null);
    try {
      const booking = await createBooking(event.id, quantity);
      onConfirmed(booking._id);
    } catch (requestError) {
      if (getApiStatus(requestError) === 401) {
        router.push(
          `/auth?returnTo=${encodeURIComponent(`/events/${event.id}`)}`,
        );
        return;
      }
      setError(getApiErrorMessage(requestError, "Could not create your booking."));
    } finally {
      setConfirming(false);
    }
  }

  const disabled =
    maxQuantity < 1 || authStatus === "loading" || authStatus === "error";

  return (
    <aside className={styles.bookingCard} aria-label="Ticket booking">
      <header className={styles.bookingHeader}>
        <div className={styles.priceBlock}>
          <strong>${event.price.toFixed(2)}</strong>
          <span>per seat</span>
        </div>
        <p>{event.seatsLeft ?? 0} / {event.capacity ?? 500} seats left</p>
      </header>

      <div className={styles.quantitySection}>
        <span className={styles.quantityLabel}>Quantity</span>
        <div className={styles.stepper}>
          <button
            type="button"
            aria-label="Decrease ticket quantity"
            disabled={quantity <= 1 || disabled}
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-live="polite" aria-label="Ticket quantity">{quantity}</output>
          <button
            type="button"
            aria-label="Increase ticket quantity"
            disabled={quantity >= maxQuantity || disabled}
            onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.breakdown}>
        <div>
          <span>Tickets ({quantity} × ${event.price.toFixed(2)})</span>
          <strong>${subtotal.toFixed(2)}</strong>
        </div>
        <div className={styles.totalRow}>
          <span>Total Due</span>
          <strong>${total.toFixed(2)}</strong>
        </div>
      </div>

      {(error || authError) && (
        <p className={styles.bookingError} role="alert">
          {error ?? authError}
        </p>
      )}

      <button
        className={styles.confirmButton}
        type="button"
        disabled={disabled || confirming}
        onClick={confirmBooking}
      >
        {confirming ? (
          <>
            <LoaderCircle className={styles.spinner} aria-hidden="true" />
            Confirming...
          </>
        ) : (
          authStatus === "loading"
            ? "Checking account..."
            : `Confirm Booking • $${total.toFixed(2)}`
        )}
      </button>
    </aside>
  );
}

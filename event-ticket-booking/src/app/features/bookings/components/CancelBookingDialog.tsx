"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Booking } from "../types/booking.types";
import styles from "./CancelBookingDialog.module.scss";

type Props = {
  booking: Booking | null;
  error?: string | null;
  isSubmitting?: boolean;
  onKeep: () => void;
  onConfirm: () => void;
};

export default function CancelBookingDialog({
  booking,
  error,
  isSubmitting = false,
  onKeep,
  onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (booking && !dialog.open) dialog.showModal();
    if (!booking && dialog.open) dialog.close();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [booking]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="cancel-booking-title"
      aria-describedby="cancel-booking-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onKeep();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onKeep();
      }}
    >
      {booking && (
        <div className={styles.content}>
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Close cancellation dialog"
            onClick={onKeep}
          >
            <X aria-hidden="true" />
          </button>
          <span className={styles.warningIcon}>
            <AlertTriangle aria-hidden="true" />
          </span>
          <h2 id="cancel-booking-title">Cancel this booking?</h2>
          <p className={styles.bookingReference}>
            {booking.id} <span>•</span> {booking.eventName}
          </p>
          <p id="cancel-booking-description" className={styles.warningText}>
            Your booking will be cancelled and the tickets returned to the
            event&apos;s available inventory.
          </p>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button
              className={styles.keepButton}
              type="button"
              disabled={isSubmitting}
              onClick={onKeep}
            >
              Keep Booking
            </button>
            <button
              className={styles.confirmButton}
              type="button"
              disabled={isSubmitting}
              onClick={onConfirm}
            >
              {isSubmitting ? "Cancelling…" : "Confirm Cancellation"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

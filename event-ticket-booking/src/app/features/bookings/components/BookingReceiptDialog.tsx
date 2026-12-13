"use client";

import { useEffect, useRef } from "react";
import type { Booking } from "../types/booking.types";
import styles from "./BookingReceiptDialog.module.scss";

type Props = {
  booking: Booking | null;
  onClose: () => void;
};

export default function BookingReceiptDialog({ booking, onClose }: Props) {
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
      aria-labelledby="receipt-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {booking && (
        <div className={styles.content}>
          <span className={styles.eyebrow}>EVENTRA · BOOKING RECEIPT</span>
          <h2 id="receipt-title">Receipt</h2>
          <p className={styles.eventName}>{booking.eventName}</p>
          <dl>
            <div><dt>Booking ID</dt><dd>{booking.id}</dd></div>
            <div><dt>Event date</dt><dd>{booking.eventDate}</dd></div>
            <div><dt>Tickets</dt><dd>{booking.quantity}</dd></div>
            <div>
              <dt>Status</dt>
              <dd>{booking.status[0].toUpperCase() + booking.status.slice(1)}</dd>
            </div>
            <div className={styles.total}><dt>Total paid</dt><dd>${booking.totalPrice.toFixed(2)}</dd></div>
          </dl>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      )}
    </dialog>
  );
}

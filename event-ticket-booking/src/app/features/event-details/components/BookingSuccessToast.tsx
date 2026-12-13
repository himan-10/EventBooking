"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import styles from "./BookingSuccessToast.module.scss";

type Props = {
  reference: string;
  onClose: () => void;
};

export default function BookingSuccessToast({ reference, onClose }: Props) {
  return (
    <aside className={styles.toast} role="status" aria-live="polite">
      <span className={styles.iconWrap}>
        <CheckCircle2 aria-hidden="true" />
      </span>
      <div className={styles.toastContent}>
        <strong>Booking Confirmed!</strong>
        <p>Your tickets have been reserved successfully.</p>
        <span>{reference}</span>
        <Link href="/bookings" onClick={onClose}>View My Bookings</Link>
      </div>
    </aside>
  );
}

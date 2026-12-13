import type { ApiBooking } from "@/shared/api/bookingsApi";
import type { Booking, BookingStatus } from "../types/booking.types";

function formatEventDate(value: string): string {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function toBookingItem(booking: ApiBooking): Booking {
  const event =
    booking.event && typeof booking.event === "object"
      ? booking.event
      : null;
  const eventDateTime = event?.date ?? booking.bookedAt;
  const isPastEvent = new Date(eventDateTime).getTime() <= Date.now();
  const status: BookingStatus =
    booking.status === "confirmed" && isPastEvent
      ? "completed"
      : booking.status;

  return {
    id: booking._id,
    eventId: event?._id ?? "",
    eventName: event?.name ?? "Event information unavailable",
    venue: event?.venue ?? "Venue unavailable",
    eventDate: formatEventDate(eventDateTime),
    eventDateTime,
    quantity: booking.tickets,
    totalPrice: booking.totalPrice,
    bookedAt: booking.bookedAt,
    status,
  };
}

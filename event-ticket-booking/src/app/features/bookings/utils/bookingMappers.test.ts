import { describe, expect, it } from "vitest";
import type {
  ApiBooking,
  ApiBookingEvent,
} from "@/shared/api/bookingsApi";
import { toBookingItem } from "./bookingMappers";

const event: ApiBookingEvent = {
  _id: "event-123",
  eventCode: "EVT-123",
  name: "Live Music Night",
  venue: "Main Hall",
  category: "Concert",
  date: "2099-06-15T19:00:00.000Z",
};

const booking: ApiBooking = {
  _id: "booking-123",
  user: "user-123",
  event,
  tickets: 2,
  ticketPrice: 75,
  totalPrice: 150,
  bookedAt: "2099-01-01T10:00:00.000Z",
  status: "confirmed",
};

describe("toBookingItem", () => {
  it("maps populated event and booking data for the booking UI", () => {
    expect(toBookingItem(booking)).toMatchObject({
      id: "booking-123",
      eventId: "event-123",
      eventName: "Live Music Night",
      venue: "Main Hall",
      eventDateTime: "2099-06-15T19:00:00.000Z",
      quantity: 2,
      totalPrice: 150,
      bookedAt: "2099-01-01T10:00:00.000Z",
      status: "confirmed",
    });
  });

  it("marks confirmed bookings for past events as completed", () => {
    expect(
      toBookingItem({
        ...booking,
        event: { ...event, date: "2020-06-15T19:00:00.000Z" },
      }).status,
    ).toBe("completed");
  });

  it("keeps a booking visible if its event relation is unavailable", () => {
    expect(toBookingItem({ ...booking, event: null })).toMatchObject({
      id: "booking-123",
      eventId: "",
      eventName: "Event information unavailable",
      venue: "Venue unavailable",
      eventDateTime: booking.bookedAt,
    });
  });
});

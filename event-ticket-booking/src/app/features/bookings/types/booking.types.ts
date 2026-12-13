export type BookingStatus = "confirmed" | "cancelled" | "completed";

export type Booking = {
  id: string;
  eventId: string;
  eventName: string;
  venue: string;
  eventDate: string;
  eventDateTime: string;
  quantity: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
};

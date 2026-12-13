import { apiClient } from "./apiClient";

export type ApiBookingEvent = {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  imageUrl?: string;
};

export type ApiBooking = {
  _id: string;
  user: string;
  event: ApiBookingEvent | string | null;
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  bookedAt: string;
  status: "confirmed" | "cancelled";
};

type BookingListResponse = {
  success: true;
  count: number;
  bookings: ApiBooking[];
};

type BookingResponse = {
  success: true;
  message: string;
  booking: ApiBooking;
};

export async function getMyBookings(): Promise<ApiBooking[]> {
  const { data } =
    await apiClient.get<BookingListResponse>("/bookings/me");
  return data.bookings;
}

export async function createBooking(
  eventId: string,
  tickets: number,
): Promise<ApiBooking> {
  const { data } = await apiClient.post<BookingResponse>(
    `/events/${eventId}/book`,
    { tickets },
  );
  return data.booking;
}

export async function cancelBooking(id: string): Promise<ApiBooking> {
  const { data } = await apiClient.post<BookingResponse>(
    `/bookings/${id}/cancel`,
  );
  return data.booking;
}

import { apiClient } from "./apiClient";

export type ApiEvent = {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  date: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl?: string;
};

type EventListResponse = {
  success: true;
  count: number;
  events: ApiEvent[];
};

type EventResponse = {
  success: true;
  message: string;
  event: ApiEvent;
};

export type EventPayload = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  date: string;
  ticketPrice: number;
  totalSeats: number;
  imageUrl?: string;
};

export type EventSearch = {
  query?: string;
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
};

export async function listEvents(signal?: AbortSignal): Promise<ApiEvent[]> {
  const { data } = await apiClient.get<EventListResponse>("/events", { signal });
  return data.events;
}

export async function searchEvents(
  search: EventSearch,
  signal?: AbortSignal,
): Promise<ApiEvent[]> {
  const { data } = await apiClient.get<EventListResponse>("/events/search", {
    params: search,
    signal,
  });
  return data.events;
}

export async function createEvent(payload: EventPayload): Promise<ApiEvent> {
  const { data } = await apiClient.post<EventResponse>("/events", payload);
  return data.event;
}

export async function updateEvent(
  id: string,
  payload: Partial<EventPayload>,
): Promise<ApiEvent> {
  const { data } = await apiClient.put<EventResponse>(`/events/${id}`, payload);
  return data.event;
}

export async function removeEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}

export async function addEventSeats(
  id: string,
  seats: number,
): Promise<ApiEvent> {
  const { data } = await apiClient.post<EventResponse>(
    `/events/${id}/add-seats`,
    { seats },
  );
  return data.event;
}

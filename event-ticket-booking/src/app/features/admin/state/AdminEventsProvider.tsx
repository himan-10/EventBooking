"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type ManageEvent,
} from "../data/manageEventsData";
import {
  addEventSeats as addEventSeatsRequest,
  createEvent as createEventRequest,
  listEvents,
  removeEvent,
  updateEvent as updateEventRequest,
  type ApiEvent,
  type EventPayload,
} from "@/shared/api/eventsApi";
import { getApiErrorMessage } from "@/shared/api/apiClient";

type AdminEventsContextValue = {
  events: ManageEvent[];
  isLoading: boolean;
  error: string | null;
  refreshEvents: () => Promise<void>;
  addEvent: (payload: EventPayload) => Promise<ManageEvent>;
  updateEvent: (eventId: string, payload: Partial<EventPayload>) => Promise<ManageEvent>;
  deleteEvent: (eventId: string) => Promise<void>;
  addSeats: (eventId: string, seats: number) => Promise<ManageEvent>;
};

const AdminEventsContext = createContext<AdminEventsContextValue | null>(null);

function dateInputValue(value: string): string {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function timeInputValue(value: string): string {
  const date = new Date(value);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function toManageEvent(event: ApiEvent): ManageEvent {
  return {
    id: event._id,
    code: event.eventCode,
    title: event.name,
    category: event.category,
    date: dateInputValue(event.date),
    time: timeInputValue(event.date),
    price: event.ticketPrice,
    seatsAvailable: event.availableSeats,
    totalSeats: event.totalSeats,
    venue: event.venue,
    description: event.description,
    imageUrl: event.imageUrl ?? "",
  };
}

export function AdminEventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<ManageEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setEvents((await listEvents()).map(toManageEvent));
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Could not load events."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void listEvents()
      .then((response) => {
        if (active) {
          setEvents(response.map(toManageEvent));
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, "Could not load events."));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addEvent = useCallback(async (payload: EventPayload) => {
    const event = toManageEvent(await createEventRequest(payload));
    setEvents((current) => [event, ...current]);
    return event;
  }, []);

  const updateEvent = useCallback(
    async (eventId: string, payload: Partial<EventPayload>) => {
      const event = toManageEvent(await updateEventRequest(eventId, payload));
      setEvents((current) =>
        current.map((item) => (item.id === eventId ? event : item)),
      );
      return event;
    },
    [],
  );

  const deleteEvent = useCallback(async (eventId: string) => {
    await removeEvent(eventId);
    setEvents((current) => current.filter((event) => event.id !== eventId));
  }, []);

  const addSeats = useCallback(async (eventId: string, seats: number) => {
    const event = toManageEvent(await addEventSeatsRequest(eventId, seats));
    setEvents((current) =>
      current.map((item) => (item.id === eventId ? event : item)),
    );
    return event;
  }, []);

  const value = useMemo(
    () => ({
      events,
      isLoading,
      error,
      refreshEvents,
      addEvent,
      updateEvent,
      deleteEvent,
      addSeats,
    }),
    [
      events,
      isLoading,
      error,
      refreshEvents,
      addEvent,
      updateEvent,
      deleteEvent,
      addSeats,
    ],
  );

  return (
    <AdminEventsContext.Provider value={value}>
      {children}
    </AdminEventsContext.Provider>
  );
}

export function useAdminEvents(): AdminEventsContextValue {
  const context = useContext(AdminEventsContext);
  if (!context) {
    throw new Error("useAdminEvents must be used within AdminEventsProvider");
  }
  return context;
}

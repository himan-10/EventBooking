import type { ApiEvent } from "@/shared/api/eventsApi";
import type {
  EventAvailability,
  EventCategoryId,
  EventItem,
} from "../types/event.types";

const categoryImages: Record<EventCategoryId, string> = {
  music:
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85",
  tech:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85",
  gaming:
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85",
  arts:
    "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1200&q=85",
  other:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85",
};

export function getEventCategoryId(category: string): EventCategoryId {
  const normalized = category.toLowerCase();
  if (normalized.includes("tech") || normalized.includes("conference")) {
    return "tech";
  }
  if (normalized.includes("game") || normalized.includes("esport")) {
    return "gaming";
  }
  if (
    normalized.includes("art") ||
    normalized.includes("culture") ||
    normalized.includes("theatre")
  ) {
    return "arts";
  }
  if (
    normalized.includes("music") ||
    normalized.includes("concert") ||
    normalized.includes("sport")
  ) {
    return "music";
  }
  return "other";
}

function getAvailability(event: ApiEvent): EventAvailability {
  if (new Date(event.date).getTime() <= Date.now()) return "past";
  if (event.availableSeats <= 0) return "sold-out";
  if (event.availableSeats <= 20) return "low-stock";
  return "available";
}

export function toEventItem(event: ApiEvent): EventItem {
  const date = new Date(event.date);
  const categoryId = getEventCategoryId(event.category);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
  const timeLabel = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return {
    id: event._id,
    code: event.eventCode,
    title: event.name,
    categoryId,
    category: event.category,
    date: dateLabel,
    dateIso: event.date,
    dateLabel,
    timeLabel,
    venue: event.venue,
    venueName: event.venue,
    price: event.ticketPrice,
    availability: getAvailability(event),
    seatsLeft: event.availableSeats,
    capacity: event.totalSeats,
    totalSeats: event.totalSeats,
    description: event.description,
    imageUrl: event.imageUrl?.trim() || categoryImages[categoryId],
    imageAlt: `${event.name} event`,
  };
}

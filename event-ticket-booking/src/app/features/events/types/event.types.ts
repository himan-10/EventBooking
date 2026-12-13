export type EventCategoryId = "music" | "tech" | "gaming" | "arts" | "other";

export type EventCategory = {
  id: EventCategoryId;
  title: string;
  upcomingCount: number;
};

export type EventAvailability =
  | "available"
  | "low-stock"
  | "sold-out"
  | "past";

export type EventItem = {
  id: string;
  code: string;
  title: string;
  categoryId: EventCategoryId;
  category: string;
  date: string;
  dateIso?: string;
  venue: string;
  price: number;
  availability: EventAvailability;
  seatsLeft?: number;
  capacity?: number;
  totalSeats?: number;
  description?: string;
  dateLabel?: string;
  timeLabel?: string;
  venueName?: string;
  location?: string;
  imageUrl: string;
  imageAlt: string;
};

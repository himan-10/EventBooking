import { describe, expect, it } from "vitest";
import type { ApiEvent } from "@/shared/api/eventsApi";
import { toEventItem } from "./eventMappers";

const event: ApiEvent = {
  _id: "event-123",
  eventCode: "EVT-123",
  name: "Future Tech Conference",
  venue: "Main Hall",
  category: "Conference",
  description: "A conference about future technology.",
  date: "2099-06-15T19:00:00.000Z",
  ticketPrice: 75,
  totalSeats: 400,
  availableSeats: 12,
  imageUrl: " https://example.com/event.jpg ",
};

describe("toEventItem", () => {
  it("maps API event fields and normalizes image and availability", () => {
    expect(toEventItem(event)).toMatchObject({
      id: "event-123",
      code: "EVT-123",
      title: "Future Tech Conference",
      categoryId: "tech",
      venue: "Main Hall",
      price: 75,
      availability: "low-stock",
      seatsLeft: 12,
      capacity: 400,
      imageUrl: "https://example.com/event.jpg",
    });
  });

  it("uses the category image when the API image is blank", () => {
    const mappedEvent = toEventItem({ ...event, imageUrl: " " });

    expect(mappedEvent.imageUrl).toContain("images.unsplash.com");
  });
});

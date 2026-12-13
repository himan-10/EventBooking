import type { EventCategory, EventItem } from "@/features/events/types/event.types";

export const eventCategories: EventCategory[] = [
  { id: "music", title: "Music & Concerts", upcomingCount: 24 },
  { id: "tech", title: "Tech & SaaS", upcomingCount: 12 },
  { id: "gaming", title: "Esports & Gaming", upcomingCount: 8 },
  { id: "arts", title: "Arts & Culture", upcomingCount: 16 },
];

const allEvents: EventItem[] = [
  {
    id: "neon-horizon-live-tour",
    code: "EVT-1042",
    title: "Neon Horizon Live Tour",
    categoryId: "music",
    category: "Music & Concerts",
    date: "20 December 2026",
    dateLabel: "October 24, 2026",
    timeLabel: "8:00 PM",
    venueName: "Brooklyn Mirage",
    location: "New York, USA",
    venue: "Hyderabad International Convention Centre",
    price: 89,
    availability: "available",
    seatsLeft: 42,
    capacity: 500,
    description:
      "Experience an unforgettable night of electronic music, immersive visuals, and spectacular live performances. Join thousands of music fans for an energetic celebration under the neon lights.",
    imageUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Concert crowd beneath vivid purple stage lights",
  },
  {
    id: "cloud-ai-summit-2026",
    code: "EVT-1043",
    title: "Cloud & AI Summit 2026",
    categoryId: "tech",
    category: "Tech & SaaS",
    date: "24 December 2026",
    venue: "HITEX Exhibition Centre, Hyderabad",
    price: 129,
    availability: "available",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Technology conference audience watching a presentation",
  },
  {
    id: "skyline-rooftop-jazz",
    code: "EVT-1044",
    title: "Skyline Rooftop Jazz Quartet",
    categoryId: "music",
    category: "Music & Concerts",
    date: "28 December 2026",
    venue: "Skyline Rooftop, Hyderabad",
    price: 59,
    availability: "sold-out",
    imageUrl:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Jazz musicians performing on a warmly lit stage",
  },
  {
    id: "luminary-digital-art-gala",
    code: "EVT-1045",
    title: "Luminary Digital Art Gala",
    categoryId: "arts",
    category: "Arts & Culture",
    date: "22 December 2026",
    dateIso: "2026-12-22",
    venue: "Hyderabad Contemporary Arts Centre",
    price: 75,
    availability: "available",
    imageUrl:
      "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Visitors viewing colorful digital artwork",
  },
  {
    id: "apex-world-esports-finals",
    code: "EVT-1046",
    title: "Apex World Esports Finals",
    categoryId: "gaming",
    category: "Esports & Gaming",
    date: "26 December 2026",
    dateIso: "2026-12-26",
    venue: "Gachibowli Indoor Arena",
    price: 159,
    availability: "low-stock",
    seatsLeft: 18,
    imageUrl:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Esports competitors in a large illuminated arena",
  },
  {
    id: "summer-electronic-pulse",
    code: "EVT-1047",
    title: "Summer Electronic Pulse",
    categoryId: "music",
    category: "Music & Concerts",
    date: "18 July 2025",
    dateIso: "2025-07-18",
    venue: "People's Plaza, Hyderabad",
    price: 99,
    availability: "past",
    imageUrl:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Summer music festival stage with a crowd",
  },
];

export const featuredEvents: EventItem[] = allEvents.slice(0, 3);
export const exploreEvents: EventItem[] = allEvents;

export const manageEventCategories = [
  "Music & Concerts",
  "Tech & SaaS",
  "Esports & Gaming",
  "Arts & Culture",
] as const;

export type ManageEventCategory = (typeof manageEventCategories)[number];

export type ManageEvent = {
  id: string;
  code: string;
  title: string;
  category: string;
  date: string;
  time: string;
  price: number;
  seatsAvailable: number;
  venue: string;
  totalSeats?: number;
  description?: string;
  imageUrl?: string;
};

export const initialManageEvents: ManageEvent[] = [
  {
    id: "luminary-digital-art-gala",
    code: "EVT-1045",
    title: "Luminary Digital Art Gala",
    category: "Arts & Culture",
    date: "2026-12-18",
    time: "",
    price: 75,
    seatsAvailable: 120,
    venue: "",
  },
  {
    id: "apex-world-esports-finals",
    code: "EVT-1046",
    title: "Apex World Esports Finals",
    category: "Esports & Gaming",
    date: "2026-12-20",
    time: "",
    price: 159,
    seatsAvailable: 18,
    venue: "",
  },
  {
    id: "cloud-ai-summit-2026",
    code: "EVT-1043",
    title: "Cloud & AI Summit 2026",
    category: "Tech & SaaS",
    date: "2026-12-15",
    time: "",
    price: 129,
    seatsAvailable: 240,
    venue: "",
  },
  {
    id: "summer-electronic-pulse",
    code: "EVT-1047",
    title: "Summer Electronic Pulse",
    category: "Music & Concerts",
    date: "2026-11-20",
    time: "",
    price: 99,
    seatsAvailable: 0,
    venue: "",
  },
  {
    id: "neon-horizon-live-tour",
    code: "EVT-1042",
    title: "Neon Horizon Live Tour",
    category: "Music & Concerts",
    date: "2026-10-24",
    time: "",
    price: 89,
    seatsAvailable: 42,
    venue: "",
  },
  {
    id: "skyline-rooftop-jazz-quartet",
    code: "EVT-1044",
    title: "Skyline Rooftop Jazz Quartet",
    category: "Music & Concerts",
    date: "2026-12-22",
    time: "",
    price: 59,
    seatsAvailable: 0,
    venue: "",
  },
];

export function formatManageEventDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function createEventId(title: string, code: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug}-${code.toLowerCase()}`;
}

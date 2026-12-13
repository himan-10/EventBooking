import type { Metadata } from "next";
import HomePage from "@/features/home/pages/HomePage";

export const metadata: Metadata = {
  title: "Eventra | Discover Events",
  description:
    "Discover unforgettable live events, compare experiences, and book tickets with confidence.",
};

export default function Home() {
  return <HomePage />;
}

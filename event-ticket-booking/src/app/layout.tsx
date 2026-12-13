import type { Metadata } from "next";
import { Instrument_Sans, Mulish, Source_Code_Pro } from "next/font/google";
import Providers from "./providers";
import "./globals.css";
import "./styles/_variables.scss";

const mulish = Mulish({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Eventra | Event Ticket Booking",
  description: "Discover, book, and experience unforgettable live events.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${mulish.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

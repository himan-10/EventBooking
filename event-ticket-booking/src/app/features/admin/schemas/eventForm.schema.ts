import * as yup from "yup";
import type { ManageEvent } from "../data/manageEventsData";

export type EventFormValues = {
  code: string;
  title: string;
  category: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  price: number | "";
  seatsAvailable: number | "";
};

const ticketPriceError = "Enter a valid ticket price greater than zero.";

export function createEventFormSchema(
  events: readonly ManageEvent[],
  currentEventId?: string,
) {
  return yup.object({
    code: yup
      .string()
      .trim()
      .required("Enter an event code.")
      .test("unique-code", "This event code is already in use.", (value) => {
        const normalizedCode = value?.trim().toUpperCase();
        if (!normalizedCode) return true;
        return !events.some(
          (event) =>
            event.id !== currentEventId &&
            event.code.trim().toUpperCase() === normalizedCode,
        );
      }),
    title: yup.string().trim().required("Enter an event name."),
    description: yup.string().trim().required("Enter an event description."),
    category: yup
      .string()
      .trim()
      .required("Choose an event category."),
    date: yup.string().required("Choose an event date."),
    time: yup.string().required("Choose an event time."),
    venue: yup.string().trim().required("Enter a venue."),
    price: yup
      .number()
      .typeError(ticketPriceError)
      .moreThan(0, ticketPriceError)
      .required(ticketPriceError),
    seatsAvailable: yup
      .number()
      .typeError("Enter a valid seat count.")
      .integer("Available seats must be a whole number.")
      .min(1, "Available seats must be greater than zero.")
      .required("Enter available seats."),
  });
}

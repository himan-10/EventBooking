import * as yup from "yup";

export type AddSeatsFormValues = {
  eventId: string;
  additionalSeats: number;
};

export const addSeatsSchema: yup.ObjectSchema<AddSeatsFormValues> = yup.object({
  eventId: yup
    .string()
    .required("Select an event before increasing inventory."),
  additionalSeats: yup
    .number()
    .typeError("Enter a valid number of seats.")
    .integer("Seat count must be a whole number.")
    .min(1, "Add at least one seat.")
    .required("Enter the number of seats to add."),
});

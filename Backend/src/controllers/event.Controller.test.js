import { afterEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import eventController from "./event.Controller";

const { deleteEvent } = eventController;
const Event = mongoose.model("Event");
const Booking = mongoose.model("Booking");

const eventId = "507f1f77bcf86cd799439011";

const createResponse = () => {
    const response = {
        status: vi.fn(),
        json: vi.fn(),
    };
    response.status.mockReturnValue(response);
    response.json.mockReturnValue(response);
    return response;
};

const mockQuery = (result) => ({
    select: vi.fn().mockReturnThis(),
    session: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(result),
});

const mockSession = () => {
    const session = {
        withTransaction: vi.fn(async (callback) => callback()),
        endSession: vi.fn().mockResolvedValue(undefined),
    };
    vi.spyOn(mongoose, "startSession").mockResolvedValue(session);
    return session;
};

afterEach(() => {
    vi.restoreAllMocks();
});

describe("deleteEvent", () => {
    it("rejects deletion when the event has a booking", async () => {
        const session = mockSession();
        vi.spyOn(Event, "findById").mockReturnValue({
            session: vi.fn().mockResolvedValue({ _id: eventId }),
        });
        vi.spyOn(Booking, "findOne").mockReturnValue(mockQuery({ _id: "booking-id" }));
        const deleteSpy = vi.spyOn(Event, "findOneAndDelete");
        const response = createResponse();

        await deleteEvent({ params: { id: eventId } }, response);

        expect(response.status).toHaveBeenCalledWith(409);
        expect(response.json).toHaveBeenCalledWith({
            success: false,
            message: "Cannot delete an event that has bookings",
        });
        expect(deleteSpy).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledOnce();
    });

    it("deletes an event without bookings inside a transaction", async () => {
        const session = mockSession();
        vi.spyOn(Event, "findById").mockReturnValue({
            session: vi.fn().mockResolvedValue({ _id: eventId }),
        });
        vi.spyOn(Booking, "findOne").mockReturnValue(mockQuery(null));
        vi.spyOn(Event, "findOneAndDelete").mockReturnValue({
            session: vi.fn().mockResolvedValue({ _id: eventId }),
        });
        const response = createResponse();

        await deleteEvent({ params: { id: eventId } }, response);

        expect(session.withTransaction).toHaveBeenCalledOnce();
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith({
            success: true,
            message: "Event deleted successfully",
        });
        expect(session.endSession).toHaveBeenCalledOnce();
    });
});

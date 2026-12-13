const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Event = require("../models/Event");

class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

const createErrorResponse = (res, status, message) =>
    res.status(status).json({ success: false, message });

const isTransactionUnavailable = (error) =>
    error?.code === 20 ||
    error?.codeName === "IllegalOperation" ||
    /transaction numbers are only allowed|transactions? (are|is) not supported|replica set/i.test(
        error?.message ?? ""
    );

const handleControllerError = (res, error, operation) => {
    if (error instanceof ApiError) {
        return createErrorResponse(res, error.statusCode, error.message);
    }

    if (isTransactionUnavailable(error)) {
        return createErrorResponse(
            res,
            503,
            "Booking operations require MongoDB transactions; configure a replica set and retry"
        );
    }

    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return createErrorResponse(res, 400, "Invalid booking data");
    }

    console.error(`${operation} failed:`, error);
    return createErrorResponse(res, 500, "Internal server error");
};

const withTransaction = async (callback) => {
    const session = await mongoose.startSession();
    try {
        return await session.withTransaction(() => callback(session));
    } finally {
        await session.endSession();
    }
};

const validateBookingRequest = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Request body must be a JSON object";
    }

    if (Object.keys(body).some((field) => field !== "tickets")) {
        return "Only the tickets field is accepted";
    }

    if (!Number.isSafeInteger(body.tickets) || body.tickets < 1) {
        return "tickets must be a positive whole number";
    }

    return null;
};

const createBooking = async (req, res) => {
    const { id: eventId } = req.params;
    if (!mongoose.isValidObjectId(eventId)) {
        return createErrorResponse(res, 400, "Invalid event ID");
    }

    const validationError = validateBookingRequest(req.body);
    if (validationError) {
        return createErrorResponse(res, 400, validationError);
    }

    const tickets = req.body.tickets;

    try {
        const booking = await withTransaction(async (session) => {
            const event = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    date: { $gt: new Date() },
                    availableSeats: { $gte: tickets },
                },
                { $inc: { availableSeats: -tickets } },
                { new: true, session }
            );

            if (!event) {
                const currentEvent = await Event.findById(eventId).session(session);
                if (!currentEvent) {
                    throw new ApiError(404, "Event not found");
                }
                if (currentEvent.date <= new Date()) {
                    throw new ApiError(400, "Past events cannot be booked");
                }
                if (currentEvent.availableSeats < tickets) {
                    throw new ApiError(409, "Not enough seats are available");
                }
                throw new ApiError(409, "Event availability changed; retry booking");
            }

            const rawTotalPrice = event.ticketPrice * tickets;
            const totalPrice = Math.round(rawTotalPrice * 100) / 100;
            if (!Number.isFinite(rawTotalPrice) || !Number.isFinite(totalPrice)) {
                throw new ApiError(400, "Booking total exceeds the supported amount");
            }

            const [createdBooking] = await Booking.create(
                [
                    {
                        user: req.user._id,
                        event: event._id,
                        tickets,
                        ticketPrice: event.ticketPrice,
                        totalPrice,
                    },
                ],
                { session }
            );

            return createdBooking;
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking,
        });
    } catch (error) {
        return handleControllerError(res, error, "Create booking");
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate("event", "eventCode name venue category date imageUrl")
            .sort({ bookedAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });
    } catch (error) {
        return handleControllerError(res, error, "Get user bookings");
    }
};

const cancelBooking = async (req, res) => {
    const { id: bookingId } = req.params;
    if (!mongoose.isValidObjectId(bookingId)) {
        return createErrorResponse(res, 400, "Invalid booking ID");
    }

    try {
        const result = await withTransaction(async (session) => {
            const booking = await Booking.findById(bookingId).session(session);
            if (!booking || !booking.user.equals(req.user._id)) {
                throw new ApiError(404, "Booking not found");
            }
            if (booking.status !== "confirmed") {
                throw new ApiError(409, "Booking has already been cancelled");
            }

            const event = await Event.findById(booking.event).session(session);
            if (!event) {
                throw new ApiError(404, "Event not found");
            }
            if (event.date <= new Date()) {
                throw new ApiError(400, "Bookings cannot be cancelled after the event starts");
            }

            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: bookingId,
                    user: req.user._id,
                    status: "confirmed",
                },
                { $set: { status: "cancelled" } },
                { new: true, session }
            );

            if (!updatedBooking) {
                throw new ApiError(409, "Booking has already been cancelled");
            }

            const seatUpdate = await Event.updateOne(
                {
                    _id: event._id,
                    $expr: {
                        $lte: [
                            { $add: ["$availableSeats", booking.tickets] },
                            "$totalSeats",
                        ],
                    },
                },
                { $inc: { availableSeats: booking.tickets } },
                { session }
            );

            if (seatUpdate.modifiedCount !== 1) {
                throw new ApiError(
                    409,
                    "Event capacity changed; cancellation was not applied"
                );
            }

            const updatedEvent = await Event.findById(event._id)
                .select("totalSeats availableSeats")
                .session(session)
                .lean();

            return { booking: updatedBooking, event: updatedEvent };
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            ...result,
        });
    } catch (error) {
        return handleControllerError(res, error, "Cancel booking");
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking,
};

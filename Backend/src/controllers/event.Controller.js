const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

class EventApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

const createErrorResponse = (res, status, message) =>
    res.status(status).json({ success: false, message });

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isNonEmptyString = (value) =>
    typeof value === "string" && value.trim().length > 0;

const parseNumber = (value) => {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
};

const isValidDate = (value) =>
    typeof value === "string" &&
    value.trim() !== "" &&
    !Number.isNaN(new Date(value).getTime());

const getDuplicateCodeError = (error) =>
    error?.code === 11000 &&
    (error?.keyPattern?.eventCode || error?.keyValue?.eventCode);

const handleControllerError = (res, error, operation) => {
    if (error instanceof EventApiError) {
        return createErrorResponse(res, error.statusCode, error.message);
    }

    if (getDuplicateCodeError(error)) {
        return createErrorResponse(res, 409, "Event code is already in use");
    }

    if (
        error?.code === 20 ||
        error?.codeName === "IllegalOperation" ||
        /transaction numbers are only allowed|transactions? (are|is) not supported|replica set/i.test(
            error?.message ?? ""
        )
    ) {
        return createErrorResponse(
            res,
            503,
            "This operation requires MongoDB transactions; configure a replica set and retry"
        );
    }

    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return createErrorResponse(res, 400, error.message);
    }

    console.error(`${operation} failed:`, error);
    return createErrorResponse(res, 500, "Internal server error");
};

const getBodyErrors = (body, allowedFields) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Request body must be a JSON object";
    }

    const unknownField = Object.keys(body).find(
        (field) => !allowedFields.includes(field)
    );

    return unknownField
        ? `Unknown field: ${unknownField}`
        : null;
};

const eventFields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "description",
    "date",
    "ticketPrice",
    "totalSeats",
    "imageUrl",
];

const validateEventFields = (values, { creating = false } = {}) => {
    const requiredFields = [
        "eventCode",
        "name",
        "venue",
        "category",
        "description",
        "date",
        "ticketPrice",
        "totalSeats",
    ];

    if (creating) {
        for (const field of requiredFields) {
            if (values[field] === undefined || values[field] === null) {
                return `${field} is required`;
            }
        }
    }

    for (const field of ["eventCode", "name", "venue", "category", "description"]) {
        if (
            values[field] !== undefined &&
            !isNonEmptyString(values[field])
        ) {
            return `${field} must be a non-empty string`;
        }
    }

    if (values.date !== undefined && !isValidDate(values.date)) {
        return "date must be a valid date";
    }

    if (values.ticketPrice !== undefined) {
        const ticketPrice = parseNumber(values.ticketPrice);
        if (ticketPrice === null || ticketPrice < 0) {
            return "ticketPrice must be a non-negative number";
        }
    }

    if (values.totalSeats !== undefined) {
        const totalSeats = parseNumber(values.totalSeats);
        if (
            totalSeats === null ||
            !Number.isSafeInteger(totalSeats) ||
            totalSeats < 1
        ) {
            return "totalSeats must be a positive whole number";
        }
    }

    if (values.imageUrl !== undefined && values.imageUrl !== null &&
        typeof values.imageUrl !== "string") {
        return "imageUrl must be a string";
    }

    return null;
};

const parseQueryDate = (value, { inclusiveDateOnly = false } = {}) => {
    if (typeof value !== "string" || value.trim() === "") {
        return null;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }

    if (inclusiveDateOnly && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        date.setUTCHours(23, 59, 59, 999);
    }

    return date;
};

const createEvent = async (req, res) => {
    try {
        const bodyError = getBodyErrors(req.body, eventFields);
        if (bodyError) {
            return createErrorResponse(res, 400, bodyError);
        }

        const validationError = validateEventFields(req.body, {
            creating: true,
        });
        if (validationError) {
            return createErrorResponse(res, 400, validationError);
        }

        const eventDate = new Date(req.body.date);
        if (eventDate <= new Date()) {
            return createErrorResponse(
                res,
                400,
                "Event date must be in the future"
            );
        }

        const totalSeats = parseNumber(req.body.totalSeats);
        const event = await Event.create({
            eventCode: req.body.eventCode.trim(),
            name: req.body.name.trim(),
            venue: req.body.venue.trim(),
            category: req.body.category.trim(),
            description: req.body.description.trim(),
            date: eventDate,
            ticketPrice: parseNumber(req.body.ticketPrice),
            totalSeats,
            availableSeats: totalSeats,
            imageUrl: req.body.imageUrl ?? "",
            createdBy: req.user._id,
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            event,
        });
    } catch (error) {
        return handleControllerError(res, error, "Create event");
    }
};

const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find({
            date: { $gte: new Date() },
        })
            .sort({ date: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: events.length,
            events,
        });
    } catch (error) {
        return handleControllerError(res, error, "Get events");
    }
};

const searchEvents = async (req, res) => {
    try {
        const {
            query,
            name,
            venue,
            category,
            startDate,
            endDate,
            minPrice,
            maxPrice,
        } = req.query;

        const filter = {
            date: { $gte: new Date() },
        };

        if (query !== undefined) {
            if (!isNonEmptyString(query)) {
                return createErrorResponse(
                    res,
                    400,
                    "query must be a non-empty string"
                );
            }
            const searchPattern = {
                $regex: escapeRegex(query.trim()),
                $options: "i",
            };
            filter.$or = [
                { name: searchPattern },
                { venue: searchPattern },
                { eventCode: searchPattern },
            ];
        }

        for (const [field, value] of Object.entries({ name, venue, category })) {
            if (value !== undefined) {
                if (!isNonEmptyString(value)) {
                    return createErrorResponse(
                        res,
                        400,
                        `${field} must be a non-empty string`
                    );
                }
                filter[field] = {
                    $regex: escapeRegex(value.trim()),
                    $options: "i",
                };
            }
        }

        if (startDate !== undefined || endDate !== undefined) {
            const now = new Date();
            const start = startDate === undefined
                ? now
                : parseQueryDate(startDate);
            const end = endDate === undefined
                ? undefined
                : parseQueryDate(endDate, { inclusiveDateOnly: true });

            if (!start) {
                return createErrorResponse(res, 400, "Invalid startDate");
            }
            if (endDate !== undefined && !end) {
                return createErrorResponse(res, 400, "Invalid endDate");
            }

            const effectiveStart = start > now ? start : now;
            if (end && effectiveStart > end) {
                return createErrorResponse(
                    res,
                    400,
                    "startDate must be before or equal to endDate"
                );
            }

            filter.date = { $gte: effectiveStart };
            if (end) {
                filter.date.$lte = end;
            }
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            const priceFilter = {};

            if (minPrice !== undefined) {
                priceFilter.$gte = parseNumber(minPrice);
            }
            if (maxPrice !== undefined) {
                priceFilter.$lte = parseNumber(maxPrice);
            }

            if (
                Object.values(priceFilter).some((price) => price === null) ||
                (priceFilter.$gte !== undefined && priceFilter.$gte < 0) ||
                (priceFilter.$lte !== undefined && priceFilter.$lte < 0) ||
                (priceFilter.$gte !== undefined &&
                    priceFilter.$lte !== undefined &&
                    priceFilter.$gte > priceFilter.$lte)
            ) {
                return createErrorResponse(res, 400, "Invalid ticket price range");
            }

            filter.ticketPrice = priceFilter;
        }

        const events = await Event.find(filter)
            .sort({ date: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: events.length,
            events,
        });
    } catch (error) {
        return handleControllerError(res, error, "Search events");
    }
};

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return createErrorResponse(res, 400, "Invalid event ID");
        }

        const bodyError = getBodyErrors(req.body, eventFields);
        if (bodyError) {
            return createErrorResponse(res, 400, bodyError);
        }

        const updates = { ...req.body };
        delete updates.availableSeats;
        if (Object.keys(updates).length === 0) {
            return createErrorResponse(
                res,
                400,
                "Provide at least one event field to update"
            );
        }

        const validationError = validateEventFields(updates);
        if (validationError) {
            return createErrorResponse(res, 400, validationError);
        }

        for (const field of [
            "eventCode",
            "name",
            "venue",
            "category",
            "description",
        ]) {
            if (updates[field] !== undefined) {
                updates[field] = updates[field].trim();
            }
        }

        if (updates.date !== undefined) {
            updates.date = new Date(updates.date);
        }
        if (updates.ticketPrice !== undefined) {
            updates.ticketPrice = parseNumber(updates.ticketPrice);
        }
        if (updates.totalSeats !== undefined) {
            updates.totalSeats = parseNumber(updates.totalSeats);
        }
        if (updates.imageUrl !== undefined) {
            updates.imageUrl = updates.imageUrl ?? "";
        }

        const existingEvent = await Event.findById(id).lean();
        if (!existingEvent) {
            return createErrorResponse(res, 404, "Event not found");
        }

        if (updates.totalSeats !== undefined) {
            const bookedSeats =
                existingEvent.totalSeats - existingEvent.availableSeats;
            if (updates.totalSeats < bookedSeats) {
                return createErrorResponse(
                    res,
                    400,
                    "totalSeats cannot be less than the number of already booked seats"
                );
            }
            updates.availableSeats = updates.totalSeats - bookedSeats;
        }

        const filter = { _id: id };
        if (updates.totalSeats !== undefined) {
            filter.totalSeats = existingEvent.totalSeats;
            filter.availableSeats = existingEvent.availableSeats;
        }

        const event = await Event.findOneAndUpdate(
            filter,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!event) {
            return createErrorResponse(
                res,
                409,
                "Event capacity changed during this update; retry the request"
            );
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event,
        });
    } catch (error) {
        return handleControllerError(res, error, "Update event");
    }
};

const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return createErrorResponse(res, 400, "Invalid event ID");
        }

        const session = await mongoose.startSession();
        let event;

        try {
            await session.withTransaction(async () => {
                const existingEvent = await Event.findById(id).session(session);
                if (!existingEvent) {
                    throw new EventApiError(404, "Event not found");
                }

                const existingBooking = await Booking.findOne({ event: id })
                    .select("_id")
                    .session(session)
                    .lean();

                if (existingBooking) {
                    throw new EventApiError(
                        409,
                        "Cannot delete an event that has bookings"
                    );
                }

                event = await Event.findOneAndDelete({ _id: id }).session(session);
                if (!event) {
                    throw new EventApiError(
                        409,
                        "Event changed during deletion; retry the request"
                    );
                }
            });
        } finally {
            await session.endSession();
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
        });
    } catch (error) {
        return handleControllerError(res, error, "Delete event");
    }
};

const addSeats = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return createErrorResponse(res, 400, "Invalid event ID");
        }

        const bodyError = getBodyErrors(req.body, ["seats"]);
        if (bodyError) {
            return createErrorResponse(res, 400, bodyError);
        }

        const seats = parseNumber(req.body.seats);
        if (seats === null || !Number.isSafeInteger(seats) || seats < 1) {
            return createErrorResponse(
                res,
                400,
                "seats must be a positive whole number"
            );
        }

        const event = await Event.findByIdAndUpdate(
            id,
            {
                $inc: {
                    totalSeats: seats,
                    availableSeats: seats,
                },
            },
            { new: true, runValidators: true }
        );

        if (!event) {
            return createErrorResponse(res, 404, "Event not found");
        }

        return res.status(200).json({
            success: true,
            message: "Available seats increased successfully",
            event,
        });
    } catch (error) {
        return handleControllerError(res, error, "Add event seats");
    }
};

module.exports = {
    createEvent,
    getAllEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats,
};

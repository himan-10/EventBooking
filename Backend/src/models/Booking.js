const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
        },
        tickets: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isSafeInteger,
                message: "Tickets must be a positive whole number",
            },
        },
        ticketPrice: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isFinite,
                message: "Ticket price must be a finite number",
            },
        },
        totalPrice: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isFinite,
                message: "Total price must be a finite number",
            },
        },
        bookedAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

bookingSchema.index({ user: 1, bookedAt: -1 });
bookingSchema.index({ event: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;

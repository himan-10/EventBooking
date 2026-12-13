
const express = require("express");
const router = express.Router();

const {
    createEvent,
    getAllEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats,
} = require("../controllers/event.Controller");
const { createBooking } = require("../controllers/booking.Controller");

const {
    authMiddleware,
    authorizeRoles,
} = require("../middlewares/auth.middleware.js");

// Public routes
router.get("/", getAllEvents);
router.get("/search", searchEvents);

// Admin-only routes
router.post("/", authMiddleware, authorizeRoles("admin"), createEvent);
router.put("/:id", authMiddleware, authorizeRoles("admin"), updateEvent);
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteEvent);
router.post("/:id/add-seats", authMiddleware, authorizeRoles("admin"), addSeats);
router.post("/:id/book", authMiddleware, createBooking);

module.exports = router;

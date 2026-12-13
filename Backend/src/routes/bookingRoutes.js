const express = require("express");
const router = express.Router();

const {
    getMyBookings,
    cancelBooking,
} = require("../controllers/booking.Controller");
const { authMiddleware } = require("../middlewares/auth.middleware.js");

router.get("/me", authMiddleware, getMyBookings);
router.post("/:id/cancel", authMiddleware, cancelBooking);

module.exports = router;

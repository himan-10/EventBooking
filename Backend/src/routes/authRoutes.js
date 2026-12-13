
const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    logoutUser,
} = require("../controllers/auth.Controller.js");

const {
    authMiddleware,
} = require("../middlewares/auth.middleware.js");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Logout
router.post("/logout", logoutUser);

// Get current logged-in user
router.get("/me", authMiddleware, (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
        },
    });
});

module.exports = router;

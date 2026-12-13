const express = require("express");
const { getAdminDashboard } = require("../controllers/adminDashboard.Controller");
const {
    authMiddleware,
    authorizeRoles,
} = require("../middlewares/auth.middleware.js");

const router = express.Router();

router.get(
    "/dashboard",
    authMiddleware,
    authorizeRoles("admin"),
    getAdminDashboard
);

module.exports = router;

const Booking = require("../models/Booking");
const Event = require("../models/Event");

const getAdminDashboard = async (_req, res) => {
    try {
        const now = new Date();
        const nextMonthStart = new Date(
            Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
        );
        const chartStart = new Date(
            Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 6, 1)
        );

        const [
            events,
            bookingTotals,
            monthlyTotals,
            categoryTotals,
            recentBookings,
        ] = await Promise.all([
            Event.find({})
                .select("date totalSeats availableSeats")
                .lean(),
            Booking.aggregate([
                { $match: { status: "confirmed" } },
                {
                    $group: {
                        _id: null,
                        revenue: { $sum: "$totalPrice" },
                        tickets: { $sum: "$tickets" },
                    },
                },
            ]),
            Booking.aggregate([
                {
                    $match: {
                        status: "confirmed",
                        bookedAt: { $gte: chartStart, $lt: nextMonthStart },
                    },
                },
                {
                    $group: {
                        _id: {
                            year: { $year: "$bookedAt" },
                            month: { $month: "$bookedAt" },
                        },
                        revenue: { $sum: "$totalPrice" },
                    },
                },
            ]),
            Booking.aggregate([
                { $match: { status: "confirmed" } },
                {
                    $lookup: {
                        from: Event.collection.name,
                        localField: "event",
                        foreignField: "_id",
                        as: "event",
                    },
                },
                { $unwind: "$event" },
                {
                    $group: {
                        _id: "$event.category",
                        tickets: { $sum: "$tickets" },
                    },
                },
                { $sort: { tickets: -1, _id: 1 } },
            ]),
            Booking.find({})
                .sort({ bookedAt: -1 })
                .limit(5)
                .populate("user", "name email")
                .populate("event", "name eventCode date")
                .lean(),
        ]);

        const confirmedTotals = bookingTotals[0] ?? { revenue: 0, tickets: 0 };
        const totalCapacity = events.reduce(
            (total, event) => total + event.totalSeats,
            0
        );
        const activeEvents = events.filter((event) => event.date >= now);
        const soldOutEvents = activeEvents.filter(
            (event) => event.availableSeats === 0
        ).length;
        const lowStockEvents = activeEvents.filter(
            (event) => event.availableSeats > 0 && event.availableSeats <= 20
        ).length;
        const monthByKey = new Map(
            monthlyTotals.map((month) => [
                `${month._id.year}-${month._id.month}`,
                month.revenue,
            ])
        );
        const revenueByMonth = Array.from({ length: 7 }, (_, index) => {
            const date = new Date(
                Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 6 + index, 1)
            );
            const year = date.getUTCFullYear();
            const monthNumber = date.getUTCMonth() + 1;
            return {
                month: new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    timeZone: "UTC",
                }).format(date),
                year,
                revenue: monthByKey.get(`${year}-${monthNumber}`) ?? 0,
            };
        });
        const totalCategoryTickets = categoryTotals.reduce(
            (total, category) => total + category.tickets,
            0
        );

        return res.status(200).json({
            success: true,
            summary: {
                totalRevenue: confirmedTotals.revenue,
                ticketsSold: confirmedTotals.tickets,
                activeEvents: activeEvents.length,
                occupancyRate:
                    totalCapacity > 0
                        ? (confirmedTotals.tickets / totalCapacity) * 100
                        : 0,
                soldOutEvents,
                lowStockEvents,
            },
            revenueByMonth,
            salesByCategory: categoryTotals.map((category) => ({
                name: category._id ?? "Uncategorized",
                tickets: category.tickets,
                share:
                    totalCategoryTickets > 0
                        ? Math.round(
                              (category.tickets / totalCategoryTickets) * 100
                          )
                        : 0,
            })),
            recentBookings: recentBookings.map((booking) => {
                const event = booking.event;
                const status =
                    booking.status === "confirmed" &&
                    event?.date &&
                    event.date <= now
                        ? "completed"
                        : booking.status;
                return {
                    id: booking._id.toString(),
                    customer: booking.user?.name ?? "Unknown customer",
                    event: event?.name ?? "Event unavailable",
                    tickets: booking.tickets,
                    amount: booking.totalPrice,
                    status,
                    bookedAt: booking.bookedAt,
                };
            }),
        });
    } catch (error) {
        console.error("Get admin dashboard failed:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load admin dashboard data",
        });
    }
};

module.exports = { getAdminDashboard };

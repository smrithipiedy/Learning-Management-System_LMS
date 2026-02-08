const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const { authMiddleware, allowRoles } = require("../middleware/auth");

// Get all notifications for current user (with optional filters)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { type, category, isRead, limit = 50 } = req.query;
        let query = { user: req.user.id };

        // Apply filters if provided
        if (type) query.type = type;
        if (category) query.category = category;
        if (isRead !== undefined) query.isRead = isRead === "true";

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.json(notifications);
    } catch (err) {
        console.error("Fetch notifications error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get unread notification count
router.get("/unread-count", authMiddleware, async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            user: req.user.id,
            isRead: false,
        });
        res.json({ count });
    } catch (err) {
        console.error("Unread count error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get notifications grouped by category
router.get("/by-category", authMiddleware, async (req, res) => {
    try {
        const notifications = await Notification.aggregate([
            { $match: { user: req.user._id } },
            {
                $group: {
                    _id: "$category",
                    notifications: { $push: "$$ROOT" },
                    count: { $sum: 1 },
                    unreadCount: {
                        $sum: { $cond: [{ $eq: ["$isRead", false] }, 1, 0] },
                    },
                },
            },
            { $sort: { "_id": 1 } },
        ]);
        res.json(notifications);
    } catch (err) {
        console.error("By category error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Mark notification as read
router.patch("/:id/read", authMiddleware, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { isRead: true },
            { new: true }
        );
        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }
        res.json(notification);
    } catch (err) {
        console.error("Mark read error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Mark all as read
router.patch("/read-all", authMiddleware, async (req, res) => {
    try {
        const { category, type } = req.query;
        let query = { user: req.user.id };

        // Optionally filter by category or type
        if (category) query.category = category;
        if (type) query.type = type;

        await Notification.updateMany(query, { isRead: true });
        res.json({ message: "All notifications marked as read" });
    } catch (err) {
        console.error("Mark all read error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete a single notification
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id,
        });
        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }
        res.json({ message: "Notification deleted" });
    } catch (err) {
        console.error("Delete notification error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete all read notifications
router.delete("/", authMiddleware, async (req, res) => {
    try {
        const result = await Notification.deleteMany({
            user: req.user.id,
            isRead: true,
        });
        res.json({ message: `${result.deletedCount} notifications deleted` });
    } catch (err) {
        console.error("Delete all error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Clear old notifications (admin utility)
router.delete("/admin/clear-old", authMiddleware, allowRoles("super_admin"), async (req, res) => {
    try {
        const { daysOld = 30 } = req.query;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - parseInt(daysOld));

        const result = await Notification.deleteMany({
            createdAt: { $lt: cutoffDate },
            isRead: true,
        });

        res.json({
            message: `Cleared ${result.deletedCount} old notifications`,
            deletedCount: result.deletedCount,
        });
    } catch (err) {
        console.error("Clear old error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;


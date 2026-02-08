const express = require("express");
const router = express.Router();
const AuditLog = require("../models/AuditLog");
const { authMiddleware, allowRoles } = require("../middleware/auth");

// Get all audit logs (Admin/Super Admin only)
router.get("/", authMiddleware, allowRoles("admin", "super_admin"), async (req, res) => {
    try {
        const { limit = 50, skip = 0, action, targetType } = req.query;

        const query = {};
        if (action) query.action = action;
        if (targetType) query.targetType = targetType;

        const logs = await AuditLog.find(query)
            .populate("user", "name email role")
            .sort({ timestamp: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        const total = await AuditLog.countDocuments(query);

        res.json({ logs, total });
    } catch (err) {
        console.error("Failed to fetch audit logs:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

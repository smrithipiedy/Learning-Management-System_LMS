const express = require("express");
const router = express.Router();
const { authMiddleware, allowRoles } = require("../middleware/auth");
const Enrollment = require("../models/Enrollment");
const notificationService = require("../utils/notificationService");

// @route   POST /api/reminders/assessments
// @desc    Trigger assessment reminders for all pending learners
// @access  Admin, Super Admin
router.post("/assessments", authMiddleware, allowRoles("admin", "super_admin", "trainer"), async (req, res) => {
    try {
        const pendingEnrollments = await Enrollment.find({
            status: "completed",
        }).populate("user").populate("course");

        let reminderCount = 0;

        for (const enr of pendingEnrollments) {
            await notificationService.notifyLearnerAssessmentReminder({
                learnerId: enr.user._id,
                courseName: enr.course.title,
                courseId: enr.course._id
            });
            reminderCount++;
        }

        res.json({
            message: `Sent ${reminderCount} assessment reminders successfully.`,
            count: reminderCount
        });
    } catch (err) {
        console.error("Reminder trigger error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

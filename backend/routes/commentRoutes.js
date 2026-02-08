const express = require("express");
const router = express.Router();
const CourseComment = require("../models/CourseComment");
const Enrollment = require("../models/Enrollment");
const { authMiddleware } = require("../middleware/auth");

// Get comments for a course
router.get("/course/:courseId", authMiddleware, async (req, res) => {
    try {
        const comments = await CourseComment.find({ course: req.params.courseId })
            .populate("user", "name role")
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Post a comment
router.post("/course/:courseId", authMiddleware, async (req, res) => {
    try {
        const { text, parentComment } = req.body;
        const { role, id: userId } = req.user;

        // Check enrollment if learner
        if (role === "learner") {
            const enrolled = await Enrollment.findOne({ user: userId, course: req.params.courseId });
            if (!enrolled) {
                return res.status(403).json({ message: "You must be enrolled to comment" });
            }
        }

        const comment = new CourseComment({
            course: req.params.courseId,
            user: userId,
            text,
            parentComment
        });

        await comment.save();
        const populated = await comment.populate("user", "name role");
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

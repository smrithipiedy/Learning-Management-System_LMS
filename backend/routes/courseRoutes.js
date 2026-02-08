const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const { authMiddleware, allowRoles } = require("../middleware/auth");
const logAudit = require("../utils/auditLogger");
const notificationService = require("../utils/notificationService");

// List all courses (Public/Learner/Trainer/Admin)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { status, trainerId } = req.query;
        let query = {};

        // Non-trainers/admins generally see only published courses
        if (req.user.role === "learner") {
            query.status = "published";
        } else if (status) {
            query.status = status;
        }

        if (trainerId) {
            query.trainer = trainerId;
        }

        const courses = await Course.find(query)
            .populate("trainer", "name email")
            .sort({ createdAt: -1 });
        res.json(courses);
    } catch (err) {
        console.error("Get courses error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get specific course
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate("trainer", "name email");
        if (!course) return res.status(404).json({ message: "Course not found" });
        res.json(course);
    } catch (err) {
        console.error("Get course error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Create course (Trainer/Admin/SuperAdmin)
router.post(
    "/",
    authMiddleware,
    allowRoles("trainer", "super_admin"),
    async (req, res) => {
        try {
            const { title, description, thumbnail, category, status, modules } = req.body;

            const newCourse = await Course.create({
                title,
                description,
                thumbnail,
                category,
                status: status || "draft",
                modules: modules || [],
                trainer: req.user.id
            });

            await logAudit(req, "CREATE_COURSE", "Course", newCourse._id, { title: newCourse.title });

            // Notify trainer if course is published immediately
            if (status === "published") {
                await notificationService.notifyTrainerCoursePublished({
                    trainerId: req.user.id,
                    courseName: newCourse.title,
                    courseId: newCourse._id,
                });
            }

            res.status(201).json(newCourse);
        } catch (err) {
            console.error("Create course error:", err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// Update course (Trainer who owns it or Admin)
router.put(
    "/:id",
    authMiddleware,
    allowRoles("trainer", "super_admin"),
    async (req, res) => {
        try {
            const course = await Course.findById(req.params.id);
            if (!course) return res.status(404).json({ message: "Course not found" });

            // Only owner trainer or admin can edit
            if (req.user.role === "trainer" && course.trainer.toString() !== req.user.id) {
                return res.status(403).json({ message: "Access denied" });
            }

            const updatedCourse = await Course.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );

            await logAudit(req, "UPDATE_COURSE", "Course", updatedCourse._id, { title: updatedCourse.title });

            // Notify trainer if course status changed to published
            if (req.body.status === "published" && course.status !== "published") {
                await notificationService.notifyTrainerCoursePublished({
                    trainerId: updatedCourse.trainer,
                    courseName: updatedCourse.title,
                    courseId: updatedCourse._id,
                });
            }

            res.json(updatedCourse);
        } catch (err) {
            console.error("Update course error:", err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// Delete course
router.delete(
    "/:id",
    authMiddleware,
    allowRoles("trainer", "admin", "super_admin"),
    async (req, res) => {
        try {
            const course = await Course.findById(req.params.id);
            if (!course) return res.status(404).json({ message: "Course not found" });

            if (req.user.role === "trainer" && course.trainer.toString() !== req.user.id) {
                return res.status(403).json({ message: "Access denied" });
            }

            await Course.findByIdAndDelete(req.params.id);

            await logAudit(req, "DELETE_COURSE", "Course", req.params.id, { title: course.title });

            res.json({ message: "Course deleted successfully" });
        } catch (err) {
            console.error("Delete course error:", err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

module.exports = router;

const express = require("express");
const router = express.Router();
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { authMiddleware, allowRoles } = require("../middleware/auth");
const logAudit = require("../utils/auditLogger");
const notificationService = require("../utils/notificationService");

// Get enrollment/progress for a course
router.get("/:courseId", authMiddleware, async (req, res) => {
    try {
        console.log(`Enrollment Request: User ${req.user.id} for Course ${req.params.courseId}`);
        let enrollment = await Enrollment.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (!enrollment) {
            return res.status(404).json({ message: "No enrollment found for this course." });
        }

        res.json(enrollment);
    } catch (err) {
        console.error("Progress fetch error details:", err);
        res.status(500).json({ message: "Server error", detail: err.message });
    }
});

// Self enrollment for learners
router.post("/enroll/:courseId", authMiddleware, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const userId = req.user.id;

        let enrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (enrollment) {
            return res.status(400).json({ message: "You are already enrolled." });
        }

        enrollment = new Enrollment({
            user: userId,
            course: courseId,
            status: "in_progress",
            enrolledBy: userId
        });

        await enrollment.save();

        const course = await Course.findById(courseId).populate("trainer", "_id");
        const learner = await User.findById(userId);

        // Notify learner (role-based)
        await notificationService.notifyLearnerEnrollment({
            learnerId: userId,
            courseName: course.title,
            courseId: courseId,
        });

        // Notify Admins (role-based)
        await notificationService.notifyAdminEnrollment({
            learnerName: learner.name,
            courseName: course.title,
        });

        // Notify Trainer (role-based)
        if (course.trainer) {
            await notificationService.notifyTrainerLearnerEnrolled({
                trainerId: course.trainer._id,
                learnerName: learner.name,
                courseName: course.title,
                courseId: courseId,
            });
        }

        res.json({ message: "Successfully enrolled", enrollment });
    } catch (err) {
        console.error("Enrollment error:", err);
        res.status(500).json({ message: "Enrollment failed" });
    }
});

// Mark lesson as complete
router.post("/:courseId/complete-lesson", authMiddleware, async (req, res) => {
    try {
        const { lessonId } = req.body;
        const enrollment = await Enrollment.findOne({
            user: req.user.id,
            course: req.params.courseId
        });

        if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

        const alreadyCompleted = enrollment.completedLessons.some(id => id.toString() === lessonId);

        if (!alreadyCompleted) {
            enrollment.completedLessons.push(lessonId);

            const course = await Course.findById(req.params.courseId);
            if (!course) return res.status(404).json({ message: "Course not found" });

            const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

            enrollment.progress = totalLessons > 0
                ? Math.round((enrollment.completedLessons.length / totalLessons) * 100)
                : 100;

            if (enrollment.progress >= 100) {
                enrollment.status = "completed";
                enrollment.completedAt = Date.now();

                // Notify learner of completion (role-based)
                await notificationService.notifyLearnerCourseCompleted({
                    learnerId: req.user.id,
                    courseName: course.title,
                    courseId: req.params.courseId,
                });

                // Notify trainer of completion (role-based)
                if (course.trainer) {
                    const learner = await User.findById(req.user.id);
                    await notificationService.notifyTrainerCourseCompletion({
                        trainerId: course.trainer,
                        learnerName: learner?.name || "A learner",
                        courseName: course.title,
                        courseId: req.params.courseId,
                    });
                }
            } else {
                enrollment.status = "in_progress";
            }

            enrollment.lastAccessedAt = Date.now();
            await enrollment.save();
        }

        res.json(enrollment);
    } catch (err) {
        console.error("Complete lesson error:", err);
        res.status(500).json({ message: "Server error" });
    }
});


// Manual enrollment logic follows
// Admin: Manual enrollment of a user
router.post("/admin/enroll", authMiddleware, allowRoles("admin", "super_admin"), async (req, res) => {
    try {
        const { userId, courseId } = req.body;

        let enrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (enrollment) {
            return res.status(400).json({ message: "User is already enrolled in this course." });
        }

        enrollment = new Enrollment({
            user: userId,
            course: courseId,
            status: "in_progress",
            enrolledBy: req.user.id
        });

        await enrollment.save();

        const course = await Course.findById(courseId).populate("trainer", "_id");
        const learner = await User.findById(userId);

        // Notify learner (role-based)
        await notificationService.notifyLearnerEnrollment({
            learnerId: userId,
            courseName: course.title,
            courseId: courseId,
            enrolledBy: req.user.name,
        });

        // Notify Admins (role-based)
        await notificationService.notifyAdminEnrollment({
            learnerName: learner.name,
            courseName: course.title,
            enrolledBy: req.user.name,
            excludeUserId: req.user.id,
        });

        // Notify Trainer (role-based)
        if (course.trainer && course.trainer._id.toString() !== req.user.id.toString()) {
            await notificationService.notifyTrainerLearnerEnrolled({
                trainerId: course.trainer._id,
                learnerName: learner.name,
                courseName: course.title,
                courseId: courseId,
            });
        }

        await logAudit(req, "ADMIN_ENROLL_USER", "Enrollment", enrollment._id, { userId, courseId });

        res.json({ message: "User enrolled successfully", enrollment });
    } catch (err) {
        console.error("Admin enroll error:", err);
        res.status(500).json({ message: "Enrollment failed", error: err.message });
    }
});

// Admin: Manual unenrollment of a user
router.post("/admin/unenroll", authMiddleware, allowRoles("admin", "super_admin"), async (req, res) => {
    try {
        const { userId, courseId } = req.body;

        if (!userId || !courseId) {
            return res.status(400).json({ message: "User ID and Course ID are required" });
        }

        const enrollment = await Enrollment.findOneAndDelete({ user: userId, course: courseId });

        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found." });
        }

        await logAudit(req, "ADMIN_UNENROLL_USER", "Enrollment", enrollment._id, { userId, courseId });

        res.json({ message: "User unenrolled successfully" });
    } catch (err) {
        console.error("Admin unenroll error:", err);
        res.status(500).json({ message: "Unenrollment failed", error: err.message });
    }
});

// Get all learners in a course (for trainers/admins)
router.get("/course/:courseId/all", authMiddleware, allowRoles("admin", "trainer", "super_admin"), async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ course: req.params.courseId })
            .populate("user", "name email")
            .sort({ progress: -1 });
        res.json(enrollments);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Add trainer comment to an enrollment
router.post("/:enrollmentId/comment", authMiddleware, allowRoles("admin", "trainer", "super_admin"), async (req, res) => {
    try {
        const { text } = req.body;
        const enrollment = await Enrollment.findById(req.params.enrollmentId);
        if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

        enrollment.trainerComments.push({
            text,
            trainer: req.user.id,
            createdAt: Date.now()
        });

        await enrollment.save();

        // Notify learner
        await Notification.create({
            user: enrollment.user,
            title: "New Trainer Comment",
            message: `A trainer left a comment on your course progress.`,
            type: "system"
        });

        res.json(enrollment);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

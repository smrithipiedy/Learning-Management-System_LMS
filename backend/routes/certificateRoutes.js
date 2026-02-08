const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Certificate = require("../models/Certificate");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { authMiddleware } = require("../middleware/auth");
const crypto = require("crypto");
const notificationService = require("../utils/notificationService");

// Get all certificates for current user
router.get("/my-certificates", authMiddleware, async (req, res) => {
    try {
        const certificates = await Certificate.find({ user: req.user.id })
            .populate("course", "title")
            .sort({ issuedAt: -1 });
        res.json(certificates);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Verify a certificate
router.get("/verify/:certificateId", async (req, res) => {
    try {
        const certificate = await Certificate.findOne({ certificateId: req.params.certificateId })
            .populate("course", "title")
            .populate("user", "name");

        if (!certificate) {
            return res.status(404).json({ message: "Certificate not found" });
        }

        res.json(certificate);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Get certificate for a course
router.get("/:courseId", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) {
            return res.status(400).json({ message: "Invalid Course ID" });
        }
        const certificate = await Certificate.findOne({
            user: req.user.id,
            course: req.params.courseId,
        }).populate("course user", "title name");

        if (!certificate) {
            return res.status(404).json({ message: "Certificate not found" });
        }

        res.json(certificate);
    } catch (err) {
        console.error("Fetch certificate error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Update or generate certificate with theme
router.post("/:courseId/generate", authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) {
            return res.status(400).json({ message: "Invalid Course ID" });
        }
        const { theme } = req.body;
        // Check if course is completed
        const enrollment = await Enrollment.findOne({
            user: req.user.id,
            course: req.params.courseId,
            status: "completed",
        });

        if (!enrollment) {
            return res.status(400).json({ message: "Course not completed yet. Ensure all lessons are finished." });
        }

        let certificate = await Certificate.findOne({
            user: req.user.id,
            course: req.params.courseId,
        });

        if (certificate) {
            certificate.theme = theme || certificate.theme;
            await certificate.save();
        } else {
            const certId = `CERT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
            certificate = new Certificate({
                user: req.user.id,
                course: req.params.courseId,
                theme: theme || "theme1",
                certificateId: certId,
                certificateCode: certId, // Align with existing index 'certificateCode_1'
            });
            await certificate.save();

            // Notify user about new certificate (role-based)
            try {
                const course = await Course.findById(req.params.courseId);
                await notificationService.notifyLearnerCertificateAvailable({
                    learnerId: req.user.id,
                    courseName: course?.title || 'the course',
                    courseId: req.params.courseId,
                });
            } catch (notifyErr) {
                console.error("Non-critical notification error:", notifyErr);
            }
        }

        // Force a fresh fetch with population to be absolutely sure
        const finalCert = await Certificate.findById(certificate._id).populate("course user", "title name");

        if (!finalCert || !finalCert.user || !finalCert.course) {
            console.error("Population failed for certificate:", certificate._id);
            return res.status(500).json({ message: "Population error during generation" });
        }

        res.json(finalCert);
    } catch (err) {
        console.error("Full certificate generation trace:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;

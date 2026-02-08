const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: { type: String, required: true },
        message: { type: String, required: true },
        type: {
            type: String,
            enum: [
                // General
                "system",
                "reminder",
                // Super Admin specific
                "system_health",
                "security",
                "config_change",
                "analytics",
                // Admin specific
                "enrollment",
                "user_activity",
                "course_assignment",
                "assessment",
                "report",
                // Trainer specific
                "course_publish",
                "learner_progress",
                "feedback",
                "completion",
                // Learner specific
                "lesson_progress",
                "certificate",
                "kb_update"
            ],
            default: "system",
        },
        priority: {
            type: String,
            enum: ["low", "normal", "high", "critical"],
            default: "normal",
        },
        category: {
            type: String,
            enum: [
                "general",
                "security",
                "course",
                "user",
                "assessment",
                "system",
                "report",
                "knowledge_base"
            ],
            default: "general",
        },
        isRead: { type: Boolean, default: false },
        link: { type: String, default: "" },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    { timestamps: true }
);

// Index for efficient querying
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);

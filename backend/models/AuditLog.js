const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        action: { type: String, required: true }, // e.g., "CREATE_USER", "UPDATE_ORG", "DELETE_COURSE"
        targetType: { type: String, required: true }, // e.g., "User", "Organization", "Course"
        targetId: { type: mongoose.Schema.Types.ObjectId },
        details: { type: mongoose.Schema.Types.Mixed }, // Original vs New values
        ipAddress: { type: String },
        timestamp: { type: Date, default: Date.now }
    },
    { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);

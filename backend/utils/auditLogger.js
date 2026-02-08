const AuditLog = require("../models/AuditLog");

const logAudit = async (req, action, targetType, targetId, details = {}) => {
    try {
        await AuditLog.create({
            user: req.user?._id || req.user?.id,
            action,
            targetType,
            targetId,
            details,
            ipAddress: req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress
        });
    } catch (err) {
        console.error("Audit logging failed:", err);
    }
};

module.exports = logAudit;

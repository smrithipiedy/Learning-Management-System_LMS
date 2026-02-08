/**
 * Notification Service
 * Centralized utility for creating role-based notifications
 */
const Notification = require("../models/Notification");
const User = require("../models/User");

/**
 * Create a notification for a specific user
 */
const createNotification = async ({
    userId,
    title,
    message,
    type = "system",
    priority = "normal",
    category = "general",
    link = "",
    metadata = {},
}) => {
    try {
        const notification = await Notification.create({
            user: userId,
            title,
            message,
            type,
            priority,
            category,
            link,
            metadata,
        });
        return notification;
    } catch (err) {
        console.error("Failed to create notification:", err);
        return null;
    }
};

/**
 * Get users by role(s)
 */
const getUsersByRole = async (roles) => {
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return await User.find({ role: { $in: roleArray }, isActive: true }).select("_id name email");
};

// =====================================
// SUPER ADMIN NOTIFICATIONS
// =====================================

/**
 * System health alert (downtime, errors, integrations)
 */
const notifySuperAdminSystemHealth = async ({ title, message, priority = "high", metadata = {} }) => {
    const superAdmins = await getUsersByRole("super_admin");
    const notifications = [];

    for (const admin of superAdmins) {
        const notif = await createNotification({
            userId: admin._id,
            title,
            message,
            type: "system_health",
            priority,
            category: "system",
            link: "/organization",
            metadata,
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Organization-wide configuration changes
 */
const notifySuperAdminConfigChange = async ({ changedBy, changes, metadata = {} }) => {
    const superAdmins = await getUsersByRole("super_admin");
    const notifications = [];

    for (const admin of superAdmins) {
        if (admin._id.toString() === changedBy.toString()) continue; // Don't notify self

        const notif = await createNotification({
            userId: admin._id,
            title: "Configuration Updated",
            message: `Organization settings have been modified: ${changes.join(", ")}`,
            type: "config_change",
            priority: "normal",
            category: "system",
            link: "/organization",
            metadata: { ...metadata, changedBy, changes },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Security notifications (suspicious login, RBAC changes)
 */
const notifySuperAdminSecurity = async ({ title, message, priority = "critical", metadata = {} }) => {
    const superAdmins = await getUsersByRole("super_admin");
    const notifications = [];

    for (const admin of superAdmins) {
        const notif = await createNotification({
            userId: admin._id,
            title,
            message,
            type: "security",
            priority,
            category: "security",
            link: "/admin",
            metadata,
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * High-level analytics summaries
 */
const notifySuperAdminAnalytics = async ({ title, message, metadata = {} }) => {
    const superAdmins = await getUsersByRole("super_admin");
    const notifications = [];

    for (const admin of superAdmins) {
        const notif = await createNotification({
            userId: admin._id,
            title,
            message,
            type: "analytics",
            priority: "low",
            category: "report",
            link: "/reports",
            metadata,
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

// =====================================
// ADMIN NOTIFICATIONS
// =====================================

/**
 * User enrollment confirmations
 */
const notifyAdminEnrollment = async ({ learnerName, courseName, enrolledBy = null, excludeUserId = null }) => {
    const admins = await getUsersByRole(["admin", "super_admin"]);
    const notifications = [];

    for (const admin of admins) {
        if (excludeUserId && admin._id.toString() === excludeUserId.toString()) continue;

        const notif = await createNotification({
            userId: admin._id,
            title: "User Enrollment",
            message: enrolledBy
                ? `${enrolledBy} enrolled ${learnerName} in ${courseName}.`
                : `${learnerName} enrolled in ${courseName}.`,
            type: "enrollment",
            priority: "normal",
            category: "user",
            link: "/admin",
            metadata: { learnerName, courseName, enrolledBy },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * User activation/deactivation alerts
 */
const notifyAdminUserActivity = async ({ userName, action, performedBy, userId }) => {
    const admins = await getUsersByRole(["admin", "super_admin"]);
    const notifications = [];

    for (const admin of admins) {
        if (admin._id.toString() === performedBy.toString()) continue;

        const notif = await createNotification({
            userId: admin._id,
            title: `User ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            message: `${userName} has been ${action} by an administrator.`,
            type: "user_activity",
            priority: action === "deactivated" ? "high" : "normal",
            category: "user",
            link: "/admin",
            metadata: { userName, action, performedBy, userId },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Course assignment notifications
 */
const notifyAdminCourseAssignment = async ({ learnerName, courseName, assignedBy }) => {
    const admins = await getUsersByRole(["admin", "super_admin"]);
    const notifications = [];

    for (const admin of admins) {
        if (admin._id.toString() === assignedBy.toString()) continue;

        const notif = await createNotification({
            userId: admin._id,
            title: "Course Assignment",
            message: `${learnerName} has been assigned to ${courseName}.`,
            type: "course_assignment",
            priority: "normal",
            category: "course",
            link: "/courses",
            metadata: { learnerName, courseName, assignedBy },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Assessment reminders for learners (Admin receives notification to remind)
 */
const notifyAdminAssessmentReminder = async ({ courseName, pendingCount }) => {
    const admins = await getUsersByRole(["admin", "super_admin"]);
    const notifications = [];

    for (const admin of admins) {
        const notif = await createNotification({
            userId: admin._id,
            title: "Assessment Reminder",
            message: `${pendingCount} learner(s) have pending assessments for ${courseName}.`,
            type: "assessment",
            priority: "normal",
            category: "assessment",
            link: "/reports",
            metadata: { courseName, pendingCount },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Reports availability (progress, completion, performance)
 */
const notifyAdminReportAvailable = async ({ reportType, message }) => {
    const admins = await getUsersByRole(["admin", "super_admin"]);
    const notifications = [];

    for (const admin of admins) {
        const notif = await createNotification({
            userId: admin._id,
            title: "Report Available",
            message,
            type: "report",
            priority: "low",
            category: "report",
            link: "/reports",
            metadata: { reportType },
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

// =====================================
// TRAINER NOTIFICATIONS
// =====================================

/**
 * Course publishing confirmations
 */
const notifyTrainerCoursePublished = async ({ trainerId, courseName, courseId }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "Course Published",
        message: `Your course "${courseName}" has been published successfully!`,
        type: "course_publish",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}`,
        metadata: { courseName, courseId },
    });
    return notif;
};

/**
 * Learner enrollment into trainer's courses
 */
const notifyTrainerLearnerEnrolled = async ({ trainerId, learnerName, courseName, courseId }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "New Learner Enrolled",
        message: `${learnerName} has enrolled in your course "${courseName}".`,
        type: "enrollment",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}/monitor`,
        metadata: { learnerName, courseName, courseId },
    });
    return notif;
};

/**
 * Assessment submissions by learners
 */
const notifyTrainerAssessmentSubmission = async ({ trainerId, learnerName, courseName, passed, score }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "Assessment Submitted",
        message: `${learnerName} has ${passed ? "passed" : "attempted"} the assessment for "${courseName}" with ${score}%.`,
        type: "assessment",
        priority: passed ? "normal" : "high",
        category: "assessment",
        link: "/reports",
        metadata: { learnerName, courseName, passed, score },
    });
    return notif;
};

/**
 * Quiz auto-evaluation results
 */
const notifyTrainerQuizResults = async ({ trainerId, courseName, passCount, failCount }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "Quiz Results Summary",
        message: `Assessment results for "${courseName}": ${passCount} passed, ${failCount} failed.`,
        type: "assessment",
        priority: "normal",
        category: "assessment",
        link: "/reports",
        metadata: { courseName, passCount, failCount },
    });
    return notif;
};

/**
 * Feedback requests from learners
 */
const notifyTrainerFeedbackRequest = async ({ trainerId, learnerName, courseName, courseId }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "Feedback Requested",
        message: `${learnerName} has requested feedback on "${courseName}".`,
        type: "feedback",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}/monitor`,
        metadata: { learnerName, courseName, courseId },
    });
    return notif;
};

/**
 * Course completion summaries
 */
const notifyTrainerCourseCompletion = async ({ trainerId, learnerName, courseName, courseId }) => {
    const notif = await createNotification({
        userId: trainerId,
        title: "Course Completed",
        message: `${learnerName} has completed "${courseName}"!`,
        type: "completion",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}/monitor`,
        metadata: { learnerName, courseName, courseId },
    });
    return notif;
};

// =====================================
// LEARNER NOTIFICATIONS
// =====================================

const emailService = require("./emailService");

/**
 * Enrollment confirmation for new courses
 */
const notifyLearnerEnrollment = async ({ learnerId, courseName, courseId, enrolledBy = null }) => {
    const user = await User.findById(learnerId);

    const notif = await createNotification({
        userId: learnerId,
        title: "Course Enrollment Confirmed",
        message: enrolledBy
            ? `You have been enrolled in "${courseName}" by an administrator.`
            : `You have successfully enrolled in "${courseName}".`,
        type: "enrollment",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}`,
        metadata: { courseName, courseId, enrolledBy },
    });

    // Also send email
    if (user && user.email) {
        await emailService.sendEmail({
            to: user.email,
            subject: `Enrollment Confirmation: ${courseName}`,
            html: `
                <h1>Welcome to ${courseName}!</h1>
                <p>Hello ${user.name},</p>
                <p>You have been enrolled in the course <strong>"${courseName}"</strong>.</p>
                <p>You can start learning by clicking the link below:</p>
                <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/courses/${courseId}">Start Course</a></p>
                <p>Happy Learning!</p>
            `
        });
    }

    return notif;
};

/**
 * Lesson completion progress alerts
 */
const notifyLearnerProgress = async ({ learnerId, courseName, courseId, progress, lessonTitle }) => {
    const notif = await createNotification({
        userId: learnerId,
        title: "Lesson Completed",
        message: `Great progress! You've completed "${lessonTitle}" in "${courseName}". Course progress: ${progress}%`,
        type: "lesson_progress",
        priority: "low",
        category: "course",
        link: `/courses/${courseId}`,
        metadata: { courseName, courseId, progress, lessonTitle },
    });
    return notif;
};

/**
 * Assessment reminders
 */
const notifyLearnerAssessmentReminder = async ({ learnerId, courseName, courseId }) => {
    const user = await User.findById(learnerId);

    const notif = await createNotification({
        userId: learnerId,
        title: "Assessment Reminder",
        message: `Don't forget to complete the assessment for "${courseName}"!`,
        type: "reminder",
        priority: "normal",
        category: "assessment",
        link: `/courses/${courseId}`,
        metadata: { courseName, courseId },
    });

    // Also send email reminder
    if (user && user.email) {
        await emailService.sendEmail({
            to: user.email,
            subject: `Reminder: Assessment for ${courseName}`,
            html: `
                <h1>Assessment Required</h1>
                <p>Dear ${user.name},</p>
                <p>You have finished the content for <strong>"${courseName}"</strong> but haven't taken the final assessment yet.</p>
                <p>To receive your certificate, please complete the quiz here:</p>
                <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/courses/${courseId}">Take Assessment</a></p>
            `
        });
    }

    return notif;
};

/**
 * Assessment results
 */
const notifyLearnerAssessmentResult = async ({ learnerId, courseName, courseId, passed, score, passingScore }) => {
    const notif = await createNotification({
        userId: learnerId,
        title: passed ? "Assessment Passed! 🎉" : "Assessment Result",
        message: passed
            ? `Congratulations! You scored ${score}% on the "${courseName}" assessment. Your certificate is now available!`
            : `You scored ${score}% on the "${courseName}" assessment. Passing score is ${passingScore}%. Keep trying!`,
        type: "assessment",
        priority: passed ? "normal" : "high",
        category: "assessment",
        link: passed ? "/certifications" : `/courses/${courseId}`,
        metadata: { courseName, courseId, passed, score, passingScore },
    });
    return notif;
};

/**
 * Certificate availability upon course completion
 */
const notifyLearnerCertificateAvailable = async ({ learnerId, courseName, courseId }) => {
    const notif = await createNotification({
        userId: learnerId,
        title: "Certificate Available! 🏆",
        message: `Your certificate for "${courseName}" is ready to download!`,
        type: "certificate",
        priority: "normal",
        category: "course",
        link: `/courses/${courseId}/certificate`,
        metadata: { courseName, courseId },
    });
    return notif;
};

/**
 * Knowledge base article updates (for subscribed learners)
 */
const notifyLearnerKBUpdate = async ({ learnerId, articleTitle, articleId, updateType = "updated" }) => {
    const notif = await createNotification({
        userId: learnerId,
        title: "Knowledge Base Update",
        message: `The article "${articleTitle}" has been ${updateType}.`,
        type: "kb_update",
        priority: "low",
        category: "knowledge_base",
        link: `/kb/${articleId}`,
        metadata: { articleTitle, articleId, updateType },
    });
    return notif;
};

/**
 * Course completion notification
 */
const notifyLearnerCourseCompleted = async ({ learnerId, courseName, courseId }) => {
    const notif = await createNotification({
        userId: learnerId,
        title: "Course Completed! 🎓",
        message: `Congratulations! You have completed "${courseName}". Your certificate is now available.`,
        type: "completion",
        priority: "high",
        category: "course",
        link: `/courses/${courseId}/certificate`,
        metadata: { courseName, courseId },
    });
    return notif;
};

// =====================================
// BATCH NOTIFICATIONS
// =====================================

/**
 * Notify all users of a specific role
 */
const notifyByRole = async ({ roles, title, message, type = "system", priority = "normal", category = "general", link = "" }) => {
    const users = await getUsersByRole(roles);
    const notifications = [];

    for (const user of users) {
        const notif = await createNotification({
            userId: user._id,
            title,
            message,
            type,
            priority,
            category,
            link,
        });
        if (notif) notifications.push(notif);
    }
    return notifications;
};

/**
 * Delete old notifications (cleanup utility)
 */
const deleteOldNotifications = async (daysOld = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await Notification.deleteMany({
        createdAt: { $lt: cutoffDate },
        isRead: true,
    });

    return result.deletedCount;
};

module.exports = {
    createNotification,
    getUsersByRole,
    // Super Admin
    notifySuperAdminSystemHealth,
    notifySuperAdminConfigChange,
    notifySuperAdminSecurity,
    notifySuperAdminAnalytics,
    // Admin
    notifyAdminEnrollment,
    notifyAdminUserActivity,
    notifyAdminCourseAssignment,
    notifyAdminAssessmentReminder,
    notifyAdminReportAvailable,
    // Trainer
    notifyTrainerCoursePublished,
    notifyTrainerLearnerEnrolled,
    notifyTrainerAssessmentSubmission,
    notifyTrainerQuizResults,
    notifyTrainerFeedbackRequest,
    notifyTrainerCourseCompletion,
    // Learner
    notifyLearnerEnrollment,
    notifyLearnerProgress,
    notifyLearnerAssessmentReminder,
    notifyLearnerAssessmentResult,
    notifyLearnerCertificateAvailable,
    notifyLearnerKBUpdate,
    notifyLearnerCourseCompleted,
    // Batch
    notifyByRole,
    deleteOldNotifications,
};

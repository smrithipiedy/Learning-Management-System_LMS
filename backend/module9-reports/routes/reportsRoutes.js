// module9-reports/routes/reportsRoutes.js
const express = require("express");
const router = express.Router();
const Course = require("../../models/Course");
const Enrollment = require("../../models/Enrollment");
const User = require("../../models/User");
const Quiz = require("../../models/Quiz");
const QuizSubmission = require("../../models/QuizSubmission");
const { authMiddleware, allowRoles } = require("../../middleware/auth");
const { seedDummyData } = require("../data/seedData");

// Helper: Convert data to CSV string
const toCSV = (data, headers) => {
    if (!data || data.length === 0) {
        return headers.join(",") + "\n";
    }

    const headerRow = headers.join(",");
    const dataRows = data.map(row =>
        headers.map(header => {
            let value = row[header];
            if (value === null || value === undefined) value = "";
            if (typeof value === "string" && (value.includes(",") || value.includes('"') || value.includes("\n"))) {
                value = `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        }).join(",")
    );

    return [headerRow, ...dataRows].join("\n");
};

// ====== SEED DUMMY DATA ======
router.post("/seed", authMiddleware, allowRoles("super_admin"), async (req, res) => {
    try {
        const result = await seedDummyData();
        res.json({ message: "Demo data seeded successfully", ...result });
    } catch (error) {
        console.error("Seed error:", error);
        res.status(500).json({ message: "Failed to seed data", error: error.message });
    }
});

// ====== GET ALL COURSES ======
router.get("/courses", authMiddleware, async (req, res) => {
    try {
        const courses = await Course.find({ status: { $in: ["active", "published"] } })
            .populate("trainer", "name email")
            .sort({ createdAt: -1 });
        res.json(courses);
    } catch (error) {
        console.error("Get courses error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== LEARNING PROGRESS REPORTS ======
router.get("/learning-progress", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const { courseId, userId } = req.query;
        const userRole = req.user.role;

        let query = {};

        // Trainers can only see their own courses
        if (userRole === "trainer") {
            const trainerId = req.user.id || req.user._id;
            if (!trainerId) {
                console.error("Trainer ID not found on req.user for learning-progress report.");
                return res.status(400).json({ message: "Trainer ID not available." });
            }
            const trainerCourses = await Course.find({ trainer: trainerId }).select("_id");
            const courseIds = trainerCourses.map(c => c._id);
            query.course = { $in: courseIds };
        }

        if (courseId) {
            query.course = courseId;
        }
        if (userId) {
            query.user = userId;
        }

        const enrollments = await Enrollment.find(query)
            .populate("user", "name email role")
            .populate("course", "title category duration trainer")
            .sort({ lastAccessedAt: -1 });

        // Transform data for report
        const reportData = enrollments.map(e => ({
            userName: e.user?.name || "Unknown",
            userEmail: e.user?.email || "",
            userRole: e.user?.role || "",
            courseTitle: e.course?.title || "Unknown",
            category: e.course?.category || "",
            progress: e.progress,
            status: e.status,
            startedAt: e.startedAt ? new Date(e.startedAt).toLocaleDateString() : "",
            lastAccessed: e.lastAccessedAt ? new Date(e.lastAccessedAt).toLocaleDateString() : "",
            completedAt: e.completedAt ? new Date(e.completedAt).toLocaleDateString() : ""
        }));

        res.json(reportData);
    } catch (error) {
        console.error("Learning progress error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== COURSE COMPLETION ANALYTICS ======
router.get("/course-completion", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const userRole = req.user.role;

        let courseQuery = { status: { $in: ["active", "published"] } };

        // Trainers can only see their own courses
        if (userRole === "trainer") {
            courseQuery.trainer = req.user.id;
        }

        const courses = await Course.find(courseQuery)
            .populate("trainer", "name email");

        const reportData = await Promise.all(courses.map(async (course) => {
            const enrollments = await Enrollment.find({ course: course._id });
            const totalEnrolled = enrollments.length;
            const completed = enrollments.filter(e => e.status === "completed").length;
            const inProgress = enrollments.filter(e => e.status === "in_progress").length;
            const enrolled = enrollments.filter(e => e.status === "enrolled").length;
            const dropped = enrollments.filter(e => e.status === "dropped").length;

            const avgProgress = totalEnrolled > 0
                ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / totalEnrolled)
                : 0;

            const avgScore = totalEnrolled > 0
                ? Math.round(enrollments.filter(e => e.score > 0).reduce((sum, e, _, arr) => sum + e.score / arr.length, 0))
                : 0;

            const completionRate = totalEnrolled > 0
                ? Math.round((completed / totalEnrolled) * 100)
                : 0;

            return {
                courseId: course._id,
                courseTitle: course.title,
                category: course.category,
                trainer: course.trainer?.name || "Unassigned",
                trainerEmail: course.trainer?.email || "",
                duration: course.duration,
                totalEnrolled,
                completed,
                inProgress,
                enrolled,
                dropped,
                avgProgress,
                avgScore,
                completionRate
            };
        }));

        res.json(reportData);
    } catch (error) {
        console.error("Course completion error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== USER PERFORMANCE METRICS ======
router.get("/user-performance", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const userRole = req.user.role;

        // Get learners with their enrollments
        const learners = await User.find({ role: "learner", isActive: true }).select("name email");

        let courseFilter = {};
        if (userRole === "trainer") {
            const trainerCourses = await Course.find({ trainer: req.user.id }).select("_id");
            courseFilter = { course: { $in: trainerCourses.map(c => c._id) } };
        }

        const reportData = await Promise.all(learners.map(async (learner) => {
            const enrollmentQuery = { user: learner._id, ...courseFilter };
            const enrollments = await Enrollment.find(enrollmentQuery)
                .populate("course", "title");

            const totalCourses = enrollments.length;
            const completedCourses = enrollments.filter(e => e.status === "completed").length;
            const inProgressCourses = enrollments.filter(e => e.status === "in_progress").length;

            const avgProgress = totalCourses > 0
                ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / totalCourses)
                : 0;

            const avgScore = totalCourses > 0
                ? Math.round(enrollments.filter(e => e.score > 0).reduce((sum, e, _, arr) => sum + e.score / arr.length, 0))
                : 0;

            const completionRate = totalCourses > 0
                ? Math.round((completedCourses / totalCourses) * 100)
                : 0;

            // Get last activity
            const lastActivity = enrollments.length > 0
                ? enrollments.sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt))[0].lastAccessedAt
                : null;

            return {
                userName: learner.name,
                userEmail: learner.email,
                totalCourses,
                completedCourses,
                inProgressCourses,
                avgProgress,
                avgScore,
                completionRate,
                lastActivity: lastActivity ? new Date(lastActivity).toLocaleDateString() : "Never"
            };
        }));

        // Filter out users with no enrollments if trainer view
        const filteredData = userRole === "trainer"
            ? reportData.filter(r => r.totalCourses > 0)
            : reportData;

        res.json(filteredData);
    } catch (error) {
        console.error("User performance error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== CSV EXPORT ======
router.get("/export/:type", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const { type } = req.params;
        let data = [];
        let headers = [];
        let filename = "";

        switch (type) {
            case "learning-progress":
                // Reuse the learning-progress logic
                const userRole = req.user.role;
                let query = {};

                if (userRole === "trainer") {
                    const trainerCourses = await Course.find({ trainer: req.user.id }).select("_id");
                    query.course = { $in: trainerCourses.map(c => c._id) };
                }

                const enrollments = await Enrollment.find(query)
                    .populate("user", "name email role")
                    .populate("course", "title category")
                    .sort({ lastAccessedAt: -1 });

                data = enrollments.map(e => ({
                    "User Name": e.user?.name || "Unknown",
                    "Email": e.user?.email || "",
                    "Role": e.user?.role || "",
                    "Course": e.course?.title || "Unknown",
                    "Category": e.course?.category || "",
                    "Progress (%)": e.progress,
                    "Status": e.status,
                    "Started": e.startedAt ? new Date(e.startedAt).toLocaleDateString() : "",
                    "Last Accessed": e.lastAccessedAt ? new Date(e.lastAccessedAt).toLocaleDateString() : "",
                    "Completed": e.completedAt ? new Date(e.completedAt).toLocaleDateString() : ""
                }));
                headers = ["User Name", "Email", "Role", "Course", "Category", "Progress (%)", "Status", "Started", "Last Accessed", "Completed"];
                filename = "learning_progress_report.csv";
                break;

            case "course-completion":
                let courseQuery = { status: { $in: ["active", "published"] } };
                if (req.user.role === "trainer") {
                    courseQuery.trainer = req.user.id;
                }

                const courses = await Course.find(courseQuery).populate("trainer", "name");

                data = await Promise.all(courses.map(async (course) => {
                    const enrs = await Enrollment.find({ course: course._id });
                    const total = enrs.length;
                    const completed = enrs.filter(e => e.status === "completed").length;

                    return {
                        "Course Title": course.title,
                        "Category": course.category,
                        "Trainer": course.trainer?.name || "Unassigned",
                        "Duration (hrs)": course.duration,
                        "Total Enrolled": total,
                        "Completed": completed,
                        "In Progress": enrs.filter(e => e.status === "in_progress").length,
                        "Completion Rate (%)": total > 0 ? Math.round((completed / total) * 100) : 0,
                        "Avg Progress (%)": total > 0 ? Math.round(enrs.reduce((s, e) => s + e.progress, 0) / total) : 0
                    };
                }));
                headers = ["Course Title", "Category", "Trainer", "Duration (hrs)", "Total Enrolled", "Completed", "In Progress", "Completion Rate (%)", "Avg Progress (%)"];
                filename = "course_completion_report.csv";
                break;

            case "user-performance":
                const learners = await User.find({ role: "learner", isActive: true }).select("name email");

                let courseFilter = {};
                if (req.user.role === "trainer") {
                    const trainerCourses = await Course.find({ trainer: req.user.id }).select("_id");
                    courseFilter = { course: { $in: trainerCourses.map(c => c._id) } };
                }

                data = await Promise.all(learners.map(async (learner) => {
                    const enrs = await Enrollment.find({ user: learner._id, ...courseFilter });
                    const total = enrs.length;
                    const completed = enrs.filter(e => e.status === "completed").length;

                    return {
                        "User Name": learner.name,
                        "Email": learner.email,
                        "Total Courses": total,
                        "Completed": completed,
                        "In Progress": enrs.filter(e => e.status === "in_progress").length,
                        "Avg Progress (%)": total > 0 ? Math.round(enrs.reduce((s, e) => s + e.progress, 0) / total) : 0,
                        "Avg Score": total > 0 ? Math.round(enrs.filter(e => e.score > 0).reduce((s, e, _, a) => s + e.score / a.length, 0)) : 0,
                        "Completion Rate (%)": total > 0 ? Math.round((completed / total) * 100) : 0
                    };
                }));

                // Filter for trainers
                if (req.user.role === "trainer") {
                    data = data.filter(d => d["Total Courses"] > 0);
                }

                headers = ["User Name", "Email", "Total Courses", "Completed", "In Progress", "Avg Progress (%)", "Avg Score", "Completion Rate (%)"];
                filename = "user_performance_report.csv";
                break;

            default:
                return res.status(400).json({ message: "Invalid report type" });
        }

        const csv = toCSV(data, headers);

        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.send(csv);
    } catch (error) {
        console.error("Export error:", error);
        res.status(500).json({ message: "Failed to export report" });
    }
});

// ====== DASHBOARD SUMMARY ======
router.get("/summary", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const userRole = req.user.role;

        const globalCoursesCount = await Course.countDocuments();

        // Context-aware course query
        let courseQuery = {};
        if (userRole === "trainer") {
            courseQuery.trainer = req.user.id;
        } else if (userRole === "learner") {
            courseQuery.status = { $in: ["active", "published"] };
        }

        const totalCourses = await Course.countDocuments(courseQuery);
        const courses = await Course.find(courseQuery).select("_id");
        const courseIds = courses.map(c => c._id);

        // For recent enrollments, Super Admins should see everything. 
        // Others see based on their courseIds.
        let enrollmentQuery = {};
        if (userRole === "trainer") {
            enrollmentQuery = { course: { $in: courseIds } };
        }

        const totalEnrollments = await Enrollment.countDocuments(enrollmentQuery);
        const completedEnrollments = await Enrollment.countDocuments({ ...enrollmentQuery, status: "completed" });
        const inProgressEnrollments = await Enrollment.countDocuments({ ...enrollmentQuery, status: "in_progress" });

        const enrollments = await Enrollment.find(enrollmentQuery);
        const avgProgress = enrollments.length > 0
            ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
            : 0;

        const overallCompletionRate = totalEnrollments > 0
            ? Math.round((completedEnrollments / totalEnrollments) * 100)
            : 0;

        const totalLearners = userRole === "trainer"
            ? (await Enrollment.distinct("user", enrollmentQuery)).length
            : await User.countDocuments({ role: "learner", isActive: true });

        const recentEnrollmentsRaw = await Enrollment.find(enrollmentQuery)
            .populate("user", "name")
            .populate("course", "title")
            .populate("enrolledBy", "name")
            .sort({ createdAt: -1 })
            .limit(5);

        const recentEnrollments = recentEnrollmentsRaw.map(e => ({
            id: e._id,
            userName: e.user?.name || "Unknown",
            courseTitle: e.course?.title || "Unknown",
            enrolledBy: e.enrolledBy?.name || "Self",
            createdAt: e.createdAt
        }));

        res.json({
            totalCourses,
            totalSystemCourses: globalCoursesCount,
            totalLearners,
            totalEnrollments,
            completedEnrollments,
            inProgressEnrollments,
            avgProgress,
            overallCompletionRate,
            recentEnrollments
        });
    } catch (error) {
        console.error("Summary error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== LEARNER DASHBOARD DATA ======
router.get("/learner-summary", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        console.log(`Fetching learner summary for userId: ${userId}`);

        if (!userId) {
            return res.status(400).json({ message: "User ID not found in token" });
        }

        const rawEnrollments = await Enrollment.find({ user: userId })
            .populate("course", "title category thumbnail duration")
            .sort({ lastAccessedAt: -1 });

        // Filter out enrollments where course is null (deleted courses)
        const enrollments = rawEnrollments.filter(e => e.course != null);
        console.log(`Found ${enrollments.length} enrollments for user ${userId}`);

        const totalEnrolled = enrollments.length;
        const completed = enrollments.filter(e => e.status === "completed").length;
        const inProgress = enrollments.filter(e => e.status === "in_progress").length;

        const enrollmentsWithQuiz = await Promise.all(enrollments.map(async (enr) => {
            const courseId = enr.course._id || enr.course;

            // Check if quiz exists for this course
            const quiz = await Quiz.findOne({ course: courseId });

            let quizData = {
                hasQuiz: false,
                quizId: null,
                quizPassed: false,
                quizTaken: false,
                quizScore: 0
            };

            if (quiz) {
                quizData.hasQuiz = true;
                quizData.quizId = quiz._id;

                // Check submission
                const submission = await QuizSubmission.findOne({
                    quiz: quiz._id,
                    student: userId
                }).sort({ createdAt: -1 }); // Get latest attempt

                if (submission) {
                    quizData.quizTaken = true;
                    quizData.quizPassed = submission.passed;
                    quizData.quizScore = submission.score;
                }
            }

            return {
                ...enr.toObject(),
                ...quizData
            };
        }));



        const avgProgress = totalEnrolled > 0
            ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / totalEnrolled)
            : 0;

        const totalSystemCourses = await Course.countDocuments({ status: "published" });

        res.json({
            enrollments: enrollmentsWithQuiz,
            stats: {
                totalEnrolled,
                completed,
                inProgress,
                avgProgress,
                totalSystemCourses
            }
        });
    } catch (error) {
        console.error("Learner summary error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// ====== COURSE SPECIFIC ENROLLMENTS (For Admin Enrollment Panel) ======
router.get("/course/:courseId", authMiddleware, allowRoles("super_admin", "admin", "trainer"), async (req, res) => {
    try {
        const { courseId } = req.params;

        const enrollments = await Enrollment.find({ course: courseId })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.json({
            enrollments,
            totalEnrolled: enrollments.length
        });
    } catch (error) {
        console.error("Course enrollments error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

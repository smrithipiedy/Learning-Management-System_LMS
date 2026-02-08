const express = require("express");
const router = express.Router();
const Quiz = require("../models/Quiz");
const QuizSubmission = require("../models/QuizSubmission");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { authMiddleware, allowRoles } = require("../middleware/auth");
const notificationService = require("../utils/notificationService");

// @route   POST /api/quizzes
// @desc    Create a quiz
// @access  Trainer only
router.post(
    "/",
    authMiddleware,
    allowRoles("trainer", "admin", "super_admin"),
    async (req, res) => {
        try {
            const { courseId, title, description, questions, passingPercentage } = req.body;

            // Validate course ownership
            const course = await Course.findById(courseId);
            if (!course) return res.status(404).json({ message: "Course not found" });

            if (req.user.role === 'trainer' && course.trainer.toString() !== req.user.id) {
                return res.status(403).json({ message: "Not authorized to add quiz to this course" });
            }

            const quiz = new Quiz({
                course: courseId,
                title,
                description,
                questions,
                passingPercentage: passingPercentage || 80,
                createdBy: req.user.id,
            });

            await quiz.save();
            res.status(201).json(quiz);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   GET /api/quizzes/course/:courseId
// @desc    Get all quizzes for a course
// @access  Authenticated users
router.get("/course/:courseId", authMiddleware, async (req, res) => {
    try {
        const quizzes = await Quiz.find({ course: req.params.courseId });
        res.json(quizzes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// @route   GET /api/quizzes/:id
// @desc    Get single quiz (without correct answers if learner? - simplified for now, send all, frontend hides)
//          Actually, better security: don't send correct answers to learner.
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ message: "Quiz not found" });

        // If learner, strip correct answers
        if (req.user.role === 'learner') {
            const quizObj = quiz.toObject();
            quizObj.questions.forEach(q => {
                delete q.correctAnswer;
            });
            return res.json(quizObj);
        }

        res.json(quiz);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// @route   POST /api/quizzes/:id/submit
// @desc    Submit quiz attempt
// @access  Learner (Any authenticated user really)
router.post("/:id/submit", authMiddleware, async (req, res) => {
    try {
        const { answers } = req.body; // { questionId: answerString, ... } or array
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ message: "Quiz not found" });

        let score = 0;
        let totalPoints = 0;
        const evaluatedAnswers = [];

        quiz.questions.forEach(q => {
            totalPoints += (q.points || 1);
            const givenAnswer = answers[q._id];
            const isCorrect = givenAnswer === q.correctAnswer;

            if (isCorrect) {
                score += (q.points || 1);
            }

            evaluatedAnswers.push({
                questionId: q._id,
                givenAnswer,
                isCorrect
            });
        });

        const percentage = (score / totalPoints) * 100;
        const passed = percentage >= quiz.passingPercentage;

        const submission = new QuizSubmission({
            quiz: quiz._id,
            student: req.user.id,
            course: quiz.course,
            score,
            totalPoints,
            percentage,
            passed,
            answers: evaluatedAnswers
        });

        await submission.save();

        // Update enrollment score
        const enrollment = await Enrollment.findOne({ user: req.user.id, course: quiz.course });
        if (enrollment) {
            enrollment.score = percentage;
            // Completion logic: Lessons done (progress 100) + Quiz passed
            if (passed && enrollment.progress >= 100) {
                enrollment.status = "completed";
                enrollment.completedAt = Date.now();
            }
            await enrollment.save();
        }

        // Notify learner (role-based)
        const course = await Course.findById(quiz.course);
        const learner = await User.findById(req.user.id);

        await notificationService.notifyLearnerAssessmentResult({
            learnerId: req.user.id,
            courseName: course?.title || quiz.title,
            courseId: quiz.course,
            passed,
            score: Math.round(percentage),
            passingScore: quiz.passingPercentage,
        });

        // Notify trainer (role-based)
        if (course && course.trainer) {
            await notificationService.notifyTrainerAssessmentSubmission({
                trainerId: course.trainer,
                learnerName: learner?.name || "A learner",
                courseName: course.title,
                passed,
                score: Math.round(percentage),
            });
        }

        res.json({
            submissionId: submission._id,
            score,
            totalPoints,
            percentage,
            passed,
            evaluatedAnswers,
            course: quiz.course
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// @route   PUT /api/quizzes/:id
// @desc    Update a quiz
// @access  Trainer/Admin
router.put(
    "/:id",
    authMiddleware,
    allowRoles("trainer", "admin", "super_admin"),
    async (req, res) => {
        try {
            const { title, description, questions, passingPercentage, timeLimit } = req.body;
            let quiz = await Quiz.findById(req.params.id);
            if (!quiz) return res.status(404).json({ message: "Quiz not found" });

            const course = await Course.findById(quiz.course);
            if (req.user.role === 'trainer' && course.trainer.toString() !== req.user.id) {
                return res.status(403).json({ message: "Not authorized to edit this quiz" });
            }

            quiz.title = title || quiz.title;
            quiz.description = description || quiz.description;
            quiz.questions = questions || quiz.questions;
            quiz.passingPercentage = passingPercentage || quiz.passingPercentage;
            quiz.timeLimit = timeLimit || quiz.timeLimit;

            await quiz.save();
            res.json(quiz);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   DELETE /api/quizzes/:id
router.delete("/:id", authMiddleware, allowRoles("trainer", "admin", "super_admin"), async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.id);
        res.json({ message: "Quiz deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

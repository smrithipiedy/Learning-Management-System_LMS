const mongoose = require("mongoose");

const quizSubmissionSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
        },
        score: { type: Number, required: true },
        totalPoints: { type: Number, required: true },
        percentage: { type: Number, required: true },
        passed: { type: Boolean, required: true },
        answers: [
            {
                questionId: String,
                givenAnswer: String,
                isCorrect: Boolean,
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model("QuizSubmission", quizSubmissionSchema);

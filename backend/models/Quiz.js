const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    type: {
        type: String,
        enum: ["MCQ", "True/False"],
        required: true,
    },
    options: [{ type: String }], // For MCQ
    correctAnswer: { type: String, required: true }, // The string value of correct answer
    points: { type: Number, default: 1 },
});

const quizSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        title: { type: String, required: true },
        description: { type: String },
        questions: [quizQuestionSchema],
        passingPercentage: { type: Number, default: 80 },
        timeLimit: { type: Number, default: 15 }, // in minutes
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);

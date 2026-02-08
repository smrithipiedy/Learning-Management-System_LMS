const mongoose = require("mongoose");

const courseCommentSchema = new mongoose.Schema(
    {
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        text: { type: String, required: true },
        parentComment: { type: mongoose.Schema.Types.ObjectId, ref: "CourseComment", default: null }, // For replies
    },
    { timestamps: true }
);

module.exports = mongoose.model("CourseComment", courseCommentSchema);

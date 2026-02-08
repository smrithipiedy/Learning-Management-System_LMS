const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
    title: { type: String, required: true },
    contentType: {
        type: String,
        enum: ["video", "pdf", "link", "text"],
        required: true
    },
    contentUrl: { type: String }, // For video/pdf/links
    contentText: { type: String }, // For text content
    duration: { type: Number, default: 0 } // in minutes
});

const moduleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    lessons: [lessonSchema]
});

const courseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String },
        thumbnail: { type: String },
        trainer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        category: { type: String, default: "General" },
        duration: { type: Number, default: 0 }, // hours
        status: {
            type: String,
            enum: ["draft", "published", "active", "archived"],
            default: "draft"
        },
        modules: [moduleSchema],
        enrolledCount: { type: Number, default: 0 }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);

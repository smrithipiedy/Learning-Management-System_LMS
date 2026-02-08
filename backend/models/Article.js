const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String, // HTML or Markdown content
            required: true,
        },
        category: {
            type: String,
            required: true,
            index: true,
        },
        tags: [
            {
                type: String,
                trim: true,
            },
        ],
        headerImageUrl: {
            type: String,
            default: "",
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        version: {
            type: Number,
            default: 1,
        },
        // Version history creates a trail of changes
        history: [
            {
                version: Number,
                content: String,
                title: String,
                updatedAt: Date,
                updatedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        ],
    },
    { timestamps: true }
);

// Search index for title and content
articleSchema.index({ title: "text", content: "text", tags: "text" });

module.exports = mongoose.model("Article", articleSchema);

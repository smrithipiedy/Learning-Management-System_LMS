const mongoose = require("mongoose");

const libraryItemSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        type: {
            type: String,
            enum: ["book", "guide", "video", "reference"],
            required: true
        },
        description: { type: String },
        url: { type: String, required: true }, // Link to the book/video/etc.
        thumbnail: { type: String },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        tags: [{ type: String }],
        category: { type: String, default: "General" }
    },
    { timestamps: true }
);

module.exports = mongoose.model("LibraryItem", libraryItemSchema);

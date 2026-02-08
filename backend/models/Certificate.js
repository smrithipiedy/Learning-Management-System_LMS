const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        theme: {
            type: String,
            enum: ["theme1", "theme2", "theme3"],
            default: "theme1",
        },
        issuedAt: {
            type: Date,
            default: Date.now,
        },
        certificateId: {
            type: String,
            unique: true,
            required: true,
        },
        certificateCode: {
            type: String,
            unique: true,
            sparse: true, // Allow nulls for older records if needed, but we'll try to provide it
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Certificate", certificateSchema);

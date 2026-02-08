const mongoose = require("mongoose");
const Article = require("./models/Article");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";

const fix = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB for fixing article authors...");

        // Find John Trainer
        const trainer = await User.findOne({ email: "trainer1@lms.com" });
        if (!trainer) {
            console.error("John Trainer (trainer1@lms.com) not found.");
            process.exit(1);
        }

        console.log(`Found trainer: ${trainer.name} (${trainer._id})`);

        // Find articles with no author or unknown author
        // We'll check articles where author is null or not existing in User collection if we wanted, 
        // but user specifically said "those articles that have an unknown author". 
        // Likely meaning the DB records have null or invalid author IDs.

        const result = await Article.updateMany(
            { $or: [{ author: null }, { author: { $exists: false } }] },
            { $set: { author: trainer._id } }
        );

        console.log(`Updated ${result.modifiedCount} articles.`);

        console.log("Fix completed successfully!");
        mongoose.disconnect();
    } catch (err) {
        console.error("Fix failed:", err);
        process.exit(1);
    }
};

fix();

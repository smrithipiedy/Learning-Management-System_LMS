const mongoose = require("mongoose");
const User = require("./models/User");
const Course = require("./models/Course");
const dotenv = require("dotenv");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";

const check = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const trainer = await User.findOne({ email: "trainer@gmail.com" });
        if (!trainer) {
            console.log("Trainer not found");
        } else {
            console.log("TRAINER_ID:", trainer._id);
            const courses = await Course.find({ trainer: trainer._id });
            console.log("TOTAL_COURSES:", courses.length);
            console.log("STATUSES:", courses.map(c => c.status));
        }
        mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
};

check();

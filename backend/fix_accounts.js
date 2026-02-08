const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";

async function createAccounts() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        const password = "Admin@123";
        const hashed = await bcrypt.hash(password, 10);

        // Super Admin
        const superAdminEmail = "superadmin@lms.com";
        await User.findOneAndUpdate(
            { email: superAdminEmail },
            {
                name: "Super Admin",
                email: superAdminEmail,
                password: hashed,
                role: "super_admin",
                isActive: true
            },
            { upsert: true, new: true }
        );
        console.log(`Super Admin ensured: ${superAdminEmail}`);

        // Admin
        const adminEmail = "admin@lms.com";
        await User.findOneAndUpdate(
            { email: adminEmail },
            {
                name: "System Admin",
                email: adminEmail,
                password: hashed,
                role: "admin",
                isActive: true
            },
            { upsert: true, new: true }
        );
        console.log(`Admin ensured: ${adminEmail}`);

        process.exit(0);
    } catch (err) {
        console.error("Error creating accounts:", err);
        process.exit(1);
    }
}

createAccounts();

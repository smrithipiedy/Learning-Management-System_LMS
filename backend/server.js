// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

dotenv.config();

// Create Express app
const app = express();

// Middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());

// Config
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";
const JWT_SECRET = process.env.JWT_SECRET || "lms_secret_key";

// Models
const User = require("./models/User");
const Organization = require("./models/Organization");
const AuditLog = require("./models/AuditLog");

const logAudit = require("./utils/auditLogger");
const notificationService = require("./utils/notificationService");

// Middleware
const { authMiddleware, allowRoles } = require("./middleware/auth");

// Routes
const organizationRoutes = require("./routes/organizationRoutes");

// ====== AUTH ROUTES (MODULE 1) ======

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // Inactive users cannot log in
    if (!user.isActive) {
      return res
        .status(403)
        .json({ message: "Account is inactive. Contact admin." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    user.lastLoginAt = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, {
      expiresIn: "8h"
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Current user
app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json(req.user);
});

// Forgot password - Real implementation with email
app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // For security, always respond with same message
    const responseMsg = "If this email exists in our system, password reset instructions will be sent.";

    if (!user) return res.json({ message: responseMsg });

    // Generate token
    const token = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // Setup email transporter (using Ethereal for dummy or Env vars)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.ethereal.email",
      port: process.env.SMTP_PORT || 587,
      auth: {
        user: process.env.SMTP_USER || "your_smtp_user",
        pass: process.env.SMTP_PASS || "your_smtp_pass",
      },
    });

    const resetUrl = `http://localhost:5173/reset-password/${token}`;

    const mailOptions = {
      to: user.email,
      from: "LMS Admin <noreply@lms.com>",
      subject: "Password Reset Request",
      text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
        Please click on the following link, or paste this into your browser to complete the process:\n\n
        ${resetUrl}\n\n
        If you did not request this, please ignore this email and your password will remain unchanged.\n`,
    };

    // Attempt to send
    let mailSent = false;
    try {
      await transporter.sendMail(mailOptions);
      console.log(`Password reset link sent to ${email}: ${resetUrl}`);
      mailSent = true;
    } catch (mailErr) {
      console.log(`[DEV MODE] SMTP not configured. Reset URL: ${resetUrl}`);
    }

    res.json({
      message: responseMsg,
      // For development: if mail fails, we send the link in the response so the user can click it
      debugLink: !mailSent ? resetUrl : null
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Reset password - verify token and update
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired." });
    }

    // Set new password
    const hashed = await bcrypt.hash(password, 10);
    user.password = hashed;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Success! Your password has been changed." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== USER MANAGEMENT (MODULE 1 + RBAC) ======

// Seed primary Super Admin
const seedSuperAdmin = async () => {
  const count = await User.countDocuments({ role: "super_admin" });
  if (count === 0) {
    const hashed = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Super Admin",
      email: "superadmin@lms.com",
      password: hashed,
      role: "super_admin",
      isActive: true
    });
    console.log("Seeded default super admin: superadmin@lms.com / Admin@123");
  }
};

// List users (Super Admin + Admin)
app.get(
  "/api/users",
  authMiddleware,
  allowRoles("super_admin", "admin"),
  async (req, res) => {
    try {
      const users = await User.find().select("-password").sort({ createdAt: -1 });
      res.json(users);
    } catch (err) {
      console.error("Get users error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Create user (Super Admin can create any; Admin only Trainer/Learner)
app.post(
  "/api/users",
  authMiddleware,
  allowRoles("super_admin", "admin"),
  async (req, res) => {
    try {
      const { name, email, password, role } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "Email already exists" });
      }

      let finalRole = role || "learner";

      // Admin cannot create Admin or Super Admin
      if (
        req.user.role === "admin" &&
        (finalRole === "admin" || finalRole === "super_admin")
      ) {
        return res.status(403).json({
          message: "Admin can create only Trainer or Learner accounts"
        });
      }

      const hashed = await bcrypt.hash(password, 10);
      const newUser = await User.create({
        name,
        email,
        password: hashed,
        role: finalRole,
        isActive: true
      });

      await newUser.save();

      await logAudit(req, "CREATE_USER", "User", newUser._id, { role: newUser.role, email: newUser.email });

      res.status(201).json({
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isActive: newUser.isActive
      });
    } catch (err) {
      console.error("Create user error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Activate / Deactivate user
app.patch(
  "/api/users/:id/status",
  authMiddleware,
  allowRoles("super_admin", "admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: "User not found" });

      // Super Admin account can never be deactivated
      if (user.role === "super_admin") {
        return res
          .status(403)
          .json({ message: "Super Admin cannot be deactivated" });
      }

      // Admin cannot change other Admins
      if (user.role === "admin" && req.user.role === "admin") {
        return res
          .status(403)
          .json({ message: "Admin cannot change another Admin" });
      }

      // At this point:
      // - Super Admin: can toggle Admin/Trainer/Learner
      // - Admin: can toggle Trainer/Learner only
      user.isActive = !!isActive;
      await user.save();

      await logAudit(req, "TOGGLE_USER_STATUS", "User", user._id, { isActive: user.isActive });

      // Notify admins about user status change (role-based)
      const action = user.isActive ? "activated" : "deactivated";
      await notificationService.notifyAdminUserActivity({
        userName: user.name,
        action,
        performedBy: req.user.id,
        userId: user._id,
      });

      // Notify super admins for security awareness
      if (!user.isActive) {
        await notificationService.notifySuperAdminSecurity({
          title: "User Deactivated",
          message: `${user.name} (${user.role}) has been deactivated by ${req.user.name}.`,
          priority: "normal",
          metadata: { userId: user._id, deactivatedBy: req.user.id },
        });
      }

      res.json({
        id: user._id,
        isActive: user.isActive
      });
    } catch (err) {
      console.error("Update status error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Delete user (Super Admin only; Super Admin cannot be deleted)
app.delete(
  "/api/users/:id",
  authMiddleware,
  allowRoles("super_admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const userToDelete = await User.findById(id);
      if (!userToDelete) {
        return res.status(404).json({ message: "User not found" });
      }

      if (userToDelete.role === "super_admin") {
        return res
          .status(403)
          .json({ message: "Super Admin account cannot be deleted" });
      }

      await User.findByIdAndDelete(id);

      await logAudit(req, "DELETE_USER", "User", id, { email: userToDelete.email });

      res.json({ message: "User deleted successfully" });
    } catch (err) {
      console.error("Delete user error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ====== MODULE 2: ORGANIZATION & SETTINGS ======
app.use("/api/organization", organizationRoutes);

// ====== MODULE 9: REPORTS & ANALYTICS ======
const reportsRoutes = require("./module9-reports");
app.use("/api/reports", reportsRoutes);

// ====== MODULE 3: COURSE MANAGEMENT ======
const courseRoutes = require("./routes/courseRoutes");
app.use("/api/courses", courseRoutes);

const enrollmentRoutes = require("./routes/enrollmentRoutes");
app.use("/api/enrollments", enrollmentRoutes);

// ====== MODULE 4: KNOWLEDGE BASE ======
const articleRoutes = require("./routes/articleRoutes");
app.use("/api/kb", articleRoutes);

const libraryRoutes = require("./routes/libraryRoutes");
app.use("/api/library", libraryRoutes);

// ====== COMMENTS ======
const commentRoutes = require("./routes/commentRoutes");
app.use("/api/comments", commentRoutes);

// ====== MODULE 6: QUIZZES ======
const quizRoutes = require("./routes/quizRoutes");
app.use("/api/quizzes", quizRoutes);

// ====== MODULE 7: CERTIFICATIONS ======
const certificateRoutes = require("./routes/certificateRoutes");
app.use("/api/certificates", certificateRoutes);

// ====== MODULE 8: NOTIFICATIONS ======
const notificationRoutes = require("./routes/notificationRoutes");
app.use("/api/notifications", notificationRoutes);

const reminderRoutes = require("./routes/reminderRoutes");
app.use("/api/reminders", reminderRoutes);

// ====== AUDIT LOGS ======
const auditRoutes = require("./routes/auditRoutes");
app.use("/api/audit", auditRoutes);

// ====== START SERVER ======
const PORT = process.env.PORT || 5000;

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    await seedSuperAdmin();
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("Mongo connection error:", err);
  });

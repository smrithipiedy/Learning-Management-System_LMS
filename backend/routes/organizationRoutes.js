// routes/organizationRoutes.js
const express = require("express");
const Organization = require("../models/Organization");
const { authMiddleware, allowRoles } = require("../middleware/auth");
const logAudit = require("../utils/auditLogger");
const notificationService = require("../utils/notificationService");

const router = express.Router();

// Get current organization settings (public for branding)
router.get("/current", async (req, res) => {
  try {
    const org = await Organization.findOne().sort({ createdAt: 1 });
    if (!org) return res.json(null);
    res.json(org);
  } catch (err) {
    console.error("Get org error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Create / update organization settings (Admin + Super Admin)
router.post(
  "/",
  authMiddleware,
  allowRoles("super_admin", "admin"),
  async (req, res) => {
    try {
      const {
        name, logoUrl, primaryColor, learningPolicy,
        authConfig, integrations, billing, subscription, compliancePolicies
      } = req.body;

      let org = await Organization.findOne().sort({ createdAt: 1 });

      // If Admin tries to update global settings, we block those specific fields
      if (req.user.role === "admin") {
        if (authConfig || integrations || billing || subscription || compliancePolicies) {
          return res.status(403).json({ message: "Admin cannot modify global system configurations, billing, or compliance policies." });
        }
      }

      if (!org) {
        if (req.user.role !== "super_admin") {
          return res.status(403).json({ message: "Only Super Admin can initialize organization settings." });
        }
        org = await Organization.create({
          name: name || "LMS Organization",
          logoUrl: logoUrl || "",
          primaryColor: primaryColor || "#eab308",
          learningPolicy: learningPolicy || "",
          authConfig: authConfig || {},
          integrations: integrations || {},
          billing: billing || {},
          subscription: subscription || {},
          compliancePolicies: compliancePolicies || "",
          createdBy: req.user._id,
          updatedBy: req.user._id
        });
      } else {
        // Shared fields (Admin & Super Admin)
        org.name = name ?? org.name;
        org.logoUrl = logoUrl ?? org.logoUrl;
        org.primaryColor = primaryColor ?? org.primaryColor;
        org.learningPolicy = learningPolicy ?? org.learningPolicy;

        // Global fields (Super Admin only)
        if (req.user.role === "super_admin") {
          org.authConfig = authConfig ?? org.authConfig;
          org.integrations = integrations ?? org.integrations;
          org.billing = billing ?? org.billing;
          org.subscription = subscription ?? org.subscription;
          org.compliancePolicies = compliancePolicies ?? org.compliancePolicies;
        }

        org.updatedBy = req.user._id;
        await org.save();
        await logAudit(req, "UPDATE_ORG_SETTINGS", "Organization", org._id, { updatedFields: Object.keys(req.body) });

        // Notify super admins about config changes (role-based)
        await notificationService.notifySuperAdminConfigChange({
          changedBy: req.user.id,
          changes: Object.keys(req.body),
          metadata: { orgId: org._id },
        });
      }

      res.json(org);
    } catch (err) {
      console.error("Save org error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;

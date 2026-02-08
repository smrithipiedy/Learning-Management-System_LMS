const express = require("express");
const router = express.Router();
const LibraryItem = require("../models/LibraryItem");
const { authMiddleware, allowRoles } = require("../middleware/auth");

// Get all library items
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { search, category, type } = req.query;
        let query = {};

        if (search) {
            query.title = { $regex: search, $options: "i" };
        }
        if (category) {
            query.category = category;
        }
        if (type) {
            query.type = type;
        }

        const items = await LibraryItem.find(query).populate("addedBy", "name").sort({ createdAt: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Add library item (Admin/Trainer only)
router.post("/", authMiddleware, allowRoles("admin", "trainer"), async (req, res) => {
    try {
        const item = new LibraryItem({
            ...req.body,
            addedBy: req.user.id
        });
        await item.save();
        res.status(201).json(item);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Update library item
router.put("/:id", authMiddleware, allowRoles("admin", "trainer"), async (req, res) => {
    try {
        const item = await LibraryItem.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json(item);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Delete library item
router.delete("/:id", authMiddleware, allowRoles("admin", "trainer"), async (req, res) => {
    try {
        await LibraryItem.findByIdAndDelete(req.params.id);
        res.json({ message: "Item deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

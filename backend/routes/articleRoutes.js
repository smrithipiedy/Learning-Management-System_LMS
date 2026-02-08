const express = require("express");
const router = express.Router();
const Article = require("../models/Article");
const { authMiddleware, allowRoles } = require("../middleware/auth");

// @route   GET /api/kb/articles
// @desc    Get all articles (searchable, filterable)
// @access  Authenticated Users (All roles)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { search, category, tag } = req.query;
        let query = { isPublished: true }; // Learners only see published

        // If Admin/Trainer, they can see drafts if they want (optional, but good for management)
        // For now, let's keep the main list showing published. 
        // We can add a separate endpoint or query param for "my articles" or "all" for admins.
        if (["admin", "super_admin", "trainer"].includes(req.user.role) && req.query.showDrafts === 'true') {
            delete query.isPublished;
        }

        if (search) {
            query.$text = { $search: search };
        }
        if (category) {
            query.category = category;
        }
        if (tag) {
            query.tags = tag;
        }

        const articles = await Article.find(query)
            .populate("author", "name email role")
            .sort({ createdAt: -1 });

        res.json(articles);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// @route   GET /api/kb/articles/:id
// @desc    Get single article
// @access  Authenticated Users
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id)
            .populate("author", "name")
            .populate("history.updatedBy", "name");

        if (!article) return res.status(404).json({ message: "Article not found" });

        res.json(article);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// @route   POST /api/kb/articles
// @desc    Create an article
// @access  Trainer, Admin (super_admin is READ ONLY for KB per requirements)
router.post(
    "/",
    authMiddleware,
    allowRoles("trainer", "admin"),
    async (req, res) => {
        try {
            const { title, content, category, tags, isPublished, headerImageUrl } = req.body;

            const newArticle = new Article({
                title,
                content,
                category,
                tags: Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : [],
                isPublished: !!isPublished,
                headerImageUrl,
                author: req.user.id,
                version: 1,
                history: [], // Initial version has no history
            });

            await newArticle.save();
            res.status(201).json(newArticle);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   PUT /api/kb/articles/:id
// @desc    Update an article (creates new version)
// @access  Trainer, Admin (Must be owner)
router.put(
    "/:id",
    authMiddleware,
    allowRoles("trainer", "admin"),
    async (req, res) => {
        try {
            const { title, content, category, tags, isPublished, headerImageUrl } = req.body;
            const article = await Article.findById(req.params.id);

            if (!article) return res.status(404).json({ message: "Article not found" });

            // Check ownership - "edit the articles that they create"
            if (article.author.toString() !== req.user.id) {
                return res.status(403).json({ message: "You can only edit articles you created." });
            }

            // Push current state to history before updating
            article.history.push({
                version: article.version,
                title: article.title,
                content: article.content,
                updatedAt: new Date(),
                updatedBy: req.user.id,
            });

            // Update fields
            article.title = title || article.title;
            article.content = content || article.content;
            article.category = category || article.category;
            if (typeof headerImageUrl !== 'undefined') article.headerImageUrl = headerImageUrl;
            if (tags) article.tags = Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : [];
            if (typeof isPublished !== 'undefined') article.isPublished = isPublished;

            article.version += 1;

            await article.save();
            res.json(article);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   POST /api/kb/articles/:id/restore/:version
// @desc    Restore a previous version
// @access  Author or Admin
router.post(
    "/:id/restore/:version",
    authMiddleware,
    allowRoles("trainer", "admin"),
    async (req, res) => {
        try {
            const article = await Article.findById(req.params.id);
            if (!article) return res.status(404).json({ message: "Article not found" });

            if (article.author.toString() !== req.user.id && !["admin", "super_admin"].includes(req.user.role)) {
                return res.status(403).json({ message: "Unauthorized to restore versions." });
            }

            const oldVersion = article.history.find(h => h.version === parseInt(req.params.version));
            if (!oldVersion) return res.status(404).json({ message: "Version not found in history" });

            // Push current to history
            article.history.push({
                version: article.version,
                title: article.title,
                content: article.content,
                updatedAt: new Date(),
                updatedBy: req.user.id,
            });

            // Revert
            article.title = oldVersion.title;
            article.content = oldVersion.content;
            article.version += 1;

            await article.save();
            res.json(article);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   DELETE /api/kb/articles/:id
// @desc    Delete an article
// @access  Admin, Super Admin (Maybe Trainer too if they own it?)
// Let's restrict to Admin/Super Admin for safety, or Author.
router.delete(
    "/:id",
    authMiddleware,
    allowRoles("trainer", "admin", "super_admin"),
    async (req, res) => {
        try {
            const article = await Article.findById(req.params.id);
            if (!article) return res.status(404).json({ message: "Article not found" });

            // Allow delete if Admin/SuperAdmin OR if it's the author
            const isAuthor = article.author.toString() === req.user.id;
            const isAdmin = ["admin", "super_admin"].includes(req.user.role);

            if (!isAuthor && !isAdmin) {
                return res.status(403).json({ message: "Not authorized to delete this article" });
            }

            await Article.findByIdAndDelete(req.params.id);
            res.json({ message: "Article deleted successfully" });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
    }
);

// @route   GET /api/kb/categories
// @desc    Get unique categories
router.get("/categories/all", authMiddleware, async (req, res) => {
    try {
        const categories = await Article.distinct("category");
        res.json(categories);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

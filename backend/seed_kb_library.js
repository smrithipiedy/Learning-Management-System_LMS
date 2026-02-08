const mongoose = require("mongoose");
const Article = require("./models/Article");
const LibraryItem = require("./models/LibraryItem");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";

const seed = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB for KB/Library seeding...");

        const admin = await User.findOne({ role: { $in: ["admin", "super_admin"] } });
        if (!admin) {
            console.error("No admin found to attribute content to.");
            process.exit(1);
        }

        // 1. Library Items
        const libraryItems = [
            {
                title: "Mastering React Design Patterns",
                type: "book",
                description: "A comprehensive guide to building scalable React applications with modern design patterns.",
                url: "https://reactpatterns.com/",
                thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=60",
                category: "Frontend",
                addedBy: admin._id
            },
            {
                title: "Deep Dive into Node.js Event Loop",
                type: "video",
                description: "Watch this detailed explanation of how the Node.js event loop works under the hood.",
                url: "https://www.youtube.com/watch?v=PNa9OMajw9w",
                thumbnail: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=60",
                category: "Backend",
                addedBy: admin._id
            },
            {
                title: "TypeScript Official Documentation",
                type: "reference",
                description: "The official handbook for TypeScript, essential for any modern JS developer.",
                url: "https://www.typescriptlang.org/docs/",
                thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&auto=format&fit=crop&q=60",
                category: "Programming",
                addedBy: admin._id
            },
            {
                title: "UI/UX Best Practices for Developers",
                type: "guide",
                description: "Learn how to create beautiful and intuitive interfaces without being a designer.",
                url: "https://refactoringui.com/",
                thumbnail: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800&auto=format&fit=crop&q=60",
                category: "Design",
                addedBy: admin._id
            },
            {
                title: "MongoDB Performance Tuning Guide",
                type: "guide",
                description: "Advanced techniques for optimizing your MongoDB queries and indexes.",
                url: "https://www.mongodb.com/docs/manual/core/query-optimization/",
                thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60",
                category: "Database",
                addedBy: admin._id
            },
            {
                title: "Modern CSS Techniques with Grid and Flexbox",
                type: "video",
                description: "A visual guide to mastering layouts with the latest CSS features.",
                url: "https://css-tricks.com/snippets/css/complete-guide-grid/",
                thumbnail: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&auto=format&fit=crop&q=60",
                category: "Frontend",
                addedBy: admin._id
            }
        ];

        // 2. Articles
        const articles = [
            {
                title: "Welcome to our Learning Ecosystem",
                content: "Our LMS is designed to provide you with the best learning experience possible. This article covers the basics of navigation, tracking your progress, and getting help when you need it.\n\n### Navigation\nUse the sidebar to access your dashboard, courses, and the knowledge base.\n\n### Progress\nYour progress is tracked in real-time. Make sure to complete all modules and assessments to earn your certificates.",
                category: "General",
                headerImageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
                author: admin._id,
                isPublished: true
            },
            {
                title: "Setting Up Your Development Environment",
                content: "Before starting any programming course, you need to set up your tools. We recommend VS Code, Git, and Node.js.\n\n1. Download VS Code\n2. Install Git\n3. Install Node.js LTS\n\nFollow our specific course guides for extra extensions and plugins.",
                category: "Setup",
                headerImageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=60",
                author: admin._id,
                isPublished: true
            },
            {
                title: "Effective Study Habits for Online Learners",
                content: "Learning online requires discipline. Here are some tips to stay on track:\n\n- Create a dedicated workspace\n- Set a regular schedule\n- Take breaks every 45 minutes\n- Participate in course discussions",
                category: "Soft Skills",
                headerImageUrl: "https://images.unsplash.com/photo-1434031211b08-3931be671c42?w=800&auto=format&fit=crop&q=60",
                author: admin._id,
                isPublished: true
            }
        ];

        console.log("Seeding data...");
        // Clear existing ONLY for library items to avoid massive duplicates if run multiple times
        // Keep articles but maybe avoid duplicates by title? Just add them for now.
        await LibraryItem.deleteMany({});
        await LibraryItem.insertMany(libraryItems);

        for (const art of articles) {
            const exists = await Article.findOne({ title: art.title });
            if (!exists) {
                await Article.create(art);
            }
        }

        console.log("Seeding completed successfully!");
        mongoose.disconnect();
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
};

seed();

const mongoose = require("mongoose");
const Course = require("./models/Course");
const Quiz = require("./models/Quiz");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_module";

const questionBank = {
    web: [
        { questionText: "What does HTML stand for?", type: "MCQ", options: ["Hyper Text Markup Language", "Hyper Tool Markup Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language"], correctAnswer: "Hyper Text Markup Language", points: 1 },
        { questionText: "Which property is used to change the background color?", type: "MCQ", options: ["color", "bgcolor", "background-color", "cellspacing"], correctAnswer: "background-color", points: 1 },
        { questionText: "JavaScript is a statically typed language.", type: "True/False", options: ["True", "False"], correctAnswer: "False", points: 1 },
        { questionText: "Which tag is used for the largest heading?", type: "MCQ", options: ["<h6>", "<h1>", "<head>", "<header>"], correctAnswer: "<h1>", points: 1 },
        { questionText: "Inside which HTML element do we put the JavaScript?", type: "MCQ", options: ["<script>", "<js>", "<javascript>", "<code>"], correctAnswer: "<script>", points: 1 },
        { questionText: "How do you write 'Hello World' in an alert box?", type: "MCQ", options: ["msg('Hello World');", "alertBox('Hello World');", "alert('Hello World');", "console.log('Hello World');"], correctAnswer: "alert('Hello World');", points: 1 },
        { questionText: "CSS 'id' selectors start with which character?", type: "MCQ", options: [".", "#", "*", "@"], correctAnswer: "#", points: 1 },
        { questionText: "React is a framework maintained by Google.", type: "True/False", options: ["True", "False"], correctAnswer: "False", points: 1 },
        { questionText: "What is the correct syntax for referring to an external script called 'xxx.js'?", type: "MCQ", options: ["<script name='xxx.js'>", "<script href='xxx.js'>", "<script src='xxx.js'>", "<script link='xxx.js'>"], correctAnswer: "<script src='xxx.js'>", points: 1 },
        { questionText: "Which HTML attribute specifies an alternate text for an image, if the image cannot be displayed?", type: "MCQ", options: ["title", "src", "alt", "longdesc"], correctAnswer: "alt", points: 1 }
    ],
    cloud: [
        { questionText: "What does AWS stand for?", type: "MCQ", options: ["Amazon Web Services", "Amazon Web Solutions", "Advanced Web Storage", "All Web Systems"], correctAnswer: "Amazon Web Services", points: 1 },
        { questionText: "S3 stands for Simple Storage Service.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "Which service is used to run virtual servers in AWS?", type: "MCQ", options: ["Lambda", "EC2", "S3", "RDS"], correctAnswer: "EC2", points: 1 },
        { questionText: "What is the default Region in AWS?", type: "MCQ", options: ["us-west-1", "us-east-1", "eu-central-1", "ap-south-1"], correctAnswer: "us-east-1", points: 1 },
        { questionText: "AWS Lambda allows you to run code without provisioning servers.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "Which database service is managed by AWS?", type: "MCQ", options: ["RDS", "SQL Server Express", "Oracle DB Local", "Mongo Local"], correctAnswer: "RDS", points: 1 },
        { questionText: "CloudFront is a Content Delivery Network (CDN) service.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "IAM stands for Identity and Access Management.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "VPC stands for Virtual Private Cloud.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "Which AWS service is used for data warehousing?", type: "MCQ", options: ["Redshift", "DynamoDB", "Aurora", "Elasticache"], correctAnswer: "Redshift", points: 1 }
    ],
    general: [
        { questionText: "What is the primary brain of the computer?", type: "MCQ", options: ["RAM", "GPU", "CPU", "Motherboard"], correctAnswer: "CPU", points: 1 },
        { questionText: "SSD is faster than HDD.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "Which protocol is used for browsing websites?", type: "MCQ", options: ["FTP", "SMTP", "HTTP", "SSH"], correctAnswer: "HTTP", points: 1 },
        { questionText: "1024 GB is equal to 1 TB.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "Which company developed Windows OS?", type: "MCQ", options: ["Apple", "Google", "Microsoft", "IBM"], correctAnswer: "Microsoft", points: 1 },
        { questionText: "Python is a compiled language.", type: "True/False", options: ["True", "False"], correctAnswer: "False", points: 1 },
        { questionText: "What is the most popular search engine?", type: "MCQ", options: ["Bing", "Yahoo", "Google", "DuckDuckGo"], correctAnswer: "Google", points: 1 },
        { questionText: "An IP address is unique to every device on a network.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 },
        { questionText: "What does GUI stand for?", type: "MCQ", options: ["General User Interface", "Graphical User Interface", "Guided User Input", "Grouped User Interface"], correctAnswer: "Graphical User Interface", points: 1 },
        { questionText: "A Firewall is used for security.", type: "True/False", options: ["True", "False"], correctAnswer: "True", points: 1 }
    ]
};

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB for seeding");

        const courses = await Course.find();
        for (const course of courses) {
            console.log(`Checking quizzes for course: ${course.title}`);

            let quiz = await Quiz.findOne({ course: course._id });
            if (!quiz) {
                console.log(`Creating new quiz for ${course.title}`);
                quiz = new Quiz({
                    course: course._id,
                    title: `${course.title} Final Assessment`,
                    description: "Test your knowledge on this course.",
                    passingPercentage: 70,
                    timeLimit: 20,
                    questions: []
                });
            }

            // Determine which question set to use
            const title = course.title.toLowerCase();
            let questions = questionBank.general;
            if (title.includes("web") || title.includes("react") || title.includes("html") || title.includes("javascript") || title.includes("css")) {
                questions = questionBank.web;
            } else if (title.includes("aws") || title.includes("cloud") || title.includes("azure")) {
                questions = questionBank.cloud;
            }

            quiz.questions = questions;
            await quiz.save();
            console.log(`Seeded 10 questions for ${course.title}`);
        }

        console.log("Seeding complete!");
        process.exit(0);
    } catch (err) {
        console.error("Seed error:", err);
        process.exit(1);
    }
}

seed();

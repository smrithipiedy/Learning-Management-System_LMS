const nodemailer = require("nodemailer");

/**
 * Basic Email Service
 * Uses environment variables for configuration
 */
const sendEmail = async ({ to, subject, html }) => {
    try {
        // Create a transporter
        // FOR DEMO: Using a log if variables are missing
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log("--- EMAIL SIMULATION ---");
            console.log(`To: ${to}`);
            console.log(`Subject: ${subject}`);
            console.log(`Body: ${html.substring(0, 100)}...`);
            console.log("-----------------------");
            return { success: true, simulated: true };
        }

        const transporter = nodemailer.createTransport({
            service: "gmail", // OR your provider
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: `"Aurora LMS" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: " + info.response);
        return { success: true, messageId: info.messageId };
    } catch (err) {
        console.error("Email send error:", err);
        return { success: false, error: err.message };
    }
};

module.exports = { sendEmail };

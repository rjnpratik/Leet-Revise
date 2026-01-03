import nodemailer from "nodemailer";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    // 1. Create the Transporter (The Truck)
    const transporter = nodemailer.createTransport({
      service: "gmail", // specific optimized setting for Gmail
      auth: {
        user: process.env.SMTP_EMAIL, // We will put these in .env
        pass: process.env.SMTP_PASSWORD,
      },
    });

    // 2. Send the Email (The Delivery)
    const info = await transporter.sendMail({
      from: `"LeetRevise" <${process.env.SMTP_EMAIL}>`, // Sender address
      to,      // Receiver
      subject, // Subject line
      html,    // HTML body content
    });

    console.log("Message sent: %s", info.messageId);
    return info;

  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Email sending failed");
  }
}
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { sendEmail } from "@/lib/mailer";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    // 1. Check if user exists
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // SECURITY TIP: Even if the user doesn't exist, say "Email sent" 
      // so hackers can't figure out which emails are real.
      return NextResponse.json({ message: "If that email exists, we sent a link." });
    }

    // 2. Generate Reset Token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 Hour from now

    // 3. Save to DB
    await prisma.user.update({
      where: { email },
      data: {
        forgotPasswordToken: resetToken,
        forgotPasswordTokenExpiry: resetTokenExpiry,
      },
    });

    // 4. Send Email
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: email,
      subject: "Reset your LeetRevise Password",
      html: `
        <div>
          <h1>Reset Password</h1>
          <p>Click the link below to set a new password. This link expires in 1 hour.</p>
          <a href="${resetUrl}">Reset Password</a>
        </div>
      `,
    });

    return NextResponse.json({ message: "If that email exists, we sent a link." });

  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
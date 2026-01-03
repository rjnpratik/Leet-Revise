import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "@/lib/mailer";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
    }

    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    // 2. Generate Token & Expiry (We use this for both new and existing users)
    const verifyToken = crypto.randomBytes(32).toString("hex");
    const verifyTokenExpiry = new Date(Date.now() + 24 * 3600 * 1000); // 24 hours
    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify?token=${verifyToken}`;

    // --- SCENARIO A: User exists ---
    if (existingUser) {
      // If they are ALREADY verified, stop them.
      if (existingUser.isVerified) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
      }

      // If they exist but are NOT verified (The "Zombie" Case)
      // We update their token and resend the email.
      const updatedUser = await prisma.user.update({
        where: { email },
        data: {
          password: await bcrypt.hash(password, 10), // Update password in case they forgot the first one
          verifyToken,
          verifyTokenExpiry,
        },
      });

      // Resend Email
      await sendEmail({
        to: email,
        subject: "Verify your LeetRevise Account (Resend)",
        html: `
          <div>
            <h1>Welcome Back!</h1>
            <p>It looks like you tried to sign up before but didn't verify.</p>
            <p>Here is your new verification link:</p>
            <a href="${verifyUrl}">Verify Email</a>
          </div>
        `,
      });

      return NextResponse.json({ message: "Verification email resent successfully." }, { status: 200 });
    }

    // --- SCENARIO B: New User ---
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        verifyToken,
        verifyTokenExpiry,
        isVerified: false,
      },
    });

    await sendEmail({
      to: email,
      subject: "Verify your LeetRevise Account",
      html: `
        <div>
          <h1>Welcome to LeetRevise!</h1>
          <p>Please click the link below to verify your email address:</p>
          <a href="${verifyUrl}">Verify Email</a>
        </div>
      `,
    });

    return NextResponse.json({ message: "User created. Please check your email!" }, { status: 201 });

  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
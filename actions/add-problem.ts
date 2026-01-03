"use server";

import { prisma } from "@/lib/dbConnect";
import { generateProblemNotes } from "@/lib/gemini";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth"; // <--- Import the helper

export async function addProblem(formData: FormData) {
  // 1. Get the Real User (Must use 'await')
  const user = await getSessionUser();
  
  // 2. Security Check: Stop if not logged in
  if (!user) {
    throw new Error("Unauthorized: You must be logged in.");
  }

  const userId = user.id; // <--- Extract the ID from the object

  // 3. Extract Form Data
  const link = formData.get("link") as string;
  const title = formData.get("title") as string;
  const difficulty = formData.get("difficulty") as string;
  const userCode = formData.get("code") as string;

  if (!link || !title || !userCode) {
    throw new Error("Missing required fields");
  }

  try {
    // Step A: Handle the "Problem" (Library) Table
    // We check if it exists to avoid duplication.
    let problem = await prisma.problem.findUnique({
      where: { link: link },
    });

    if (!problem) {
      problem = await prisma.problem.create({
        data: {
          title,
          link,
          difficulty,
        },
      });
    }

    // Step B: Call Gemini API 
    const aiNotes = await generateProblemNotes(userCode);

    // Step C: Create "UserProblem" (Tracker) Entry
    await prisma.userProblem.create({
      data: {
        userId: userId, // <--- Using the Real ID now!
        problemId: problem.id,
        userCode: userCode,
        aiLogicSummary: aiNotes.logic,
        aiImprovement: aiNotes.improvement,
        nextReviewDate: new Date(),
        interval: 1,
      },
    });

  } catch (error) {
    console.error("Failed to add problem:", error);
    // Don't throw inside the catch if you want to redirect after
    // But since we are redirecting below, throwing here might show an error boundary
    // For now, let's allow it to fail safely or throw.
    throw new Error("Failed to save problem.");
  }

  // Redirect to dashboard
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
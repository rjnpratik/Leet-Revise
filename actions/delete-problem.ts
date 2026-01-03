"use server";

import { prisma } from "@/lib/dbConnect";
import { revalidatePath } from "next/cache";

export async function deleteProblem(formData: FormData) {
  const id = formData.get("id") as string;

  if (!id) return;

  try {
    await prisma.userProblem.delete({
      where: { id: id },
    });
    
    // Refresh the dashboard so the item disappears immediately
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Failed to delete problem:", error);
    // In a real app, you might want to return an error state
  }
}
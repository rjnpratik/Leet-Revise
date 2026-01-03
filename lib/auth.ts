import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function getSessionUser() {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    // --- DEBUGGING: See what is actually inside your token ---
    console.log("🔐 Decoded Token Payload:", payload);
    // --------------------------------------------------------

    // ROBUST ID CHECK: Look for 'id', 'userId', or 'sub'
    const userId = payload.id || payload.userId || payload.sub;

    if (!userId) {
      console.error("❌ Token exists but has no ID field!");
      return null;
    }

    // Return a standardized object
    return { 
      id: userId as string, 
      email: payload.email as string 
    };

  } catch (error) {
    console.error("Auth Error:", error);
    return null;
  }
}
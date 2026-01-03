"use client";

import { useEffect, useState, Suspense } from "react"; // Note: Suspense needed for useSearchParams
import { useSearchParams, useRouter } from "next/navigation";

// We separate the logic into a component to wrap it in Suspense
function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("verifying"); // 'verifying' | 'success' | 'error'

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }

    // Call our API
    const verifyEmail = async () => {
      try {
        const res = await fetch("/api/verify", {
          method: "POST",
          body: JSON.stringify({ token }),
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error("Verification failed");

        setStatus("success");
        
        // Optional: Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/");
        }, 3000);

      } catch (error) {
        setStatus("error");
      }
    };

    verifyEmail();
  }, [token, router]);

  if (status === "verifying") {
    return <h1 className="text-2xl text-blue-400">Verifying your email...</h1>;
  }

  if (status === "success") {
    return (
      <div className="text-center">
        <h1 className="text-3xl font-bold text-green-500 mb-2">Success!</h1>
        <p className="text-gray-300">Your email has been verified.</p>
        <p className="text-sm text-gray-500 mt-4">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold text-red-500 mb-2">Invalid Token</h1>
      <p className="text-gray-300">This link is invalid or has expired.</p>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
      {/* Suspense is required when using useSearchParams in Next.js */}
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
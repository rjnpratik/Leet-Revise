"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// We wrap the form in Suspense because useSearchParams causes client-side rendering requirements
function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    setStatus("loading");

    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setStatus("success");
      // Optional: Redirect after 2 seconds
      setTimeout(() => router.push("/"), 3000);

    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
    }
  };

  if (!token) {
    return <div className="text-red-500 text-center mt-10">Invalid Link (No Token Found)</div>;
  }

  if (status === "success") {
    return (
      <div className="bg-gray-900 p-8 rounded-xl border border-gray-800 text-center max-w-md w-full">
        <h1 className="text-2xl font-bold text-green-500 mb-2">Success!</h1>
        <p className="text-gray-400 mb-6">Your password has been reset.</p>
        <p className="text-sm text-gray-500">Redirecting to login...</p>
        <Link href="/" className="mt-4 inline-block text-blue-400 hover:underline">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 p-8 rounded-xl border border-gray-800 w-full max-w-md">
      <h1 className="text-2xl font-bold text-white mb-6">Reset Password</h1>
      
      {status === "error" && (
        <div className="mb-4 p-3 bg-red-900/50 border border-red-800 text-red-200 text-sm rounded">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">New Password</label>
          <input
            type="password"
            required
            className="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Confirm Password</label>
          <input
            type="password"
            required
            className="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button
          disabled={status === "loading"}
          className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold transition disabled:opacity-50"
        >
          {status === "loading" ? "Resetting..." : "Set New Password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
      <Suspense fallback={<div className="text-white">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
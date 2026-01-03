"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        headers: { "Content-Type": "application/json" },
      });

      // --- NEW DEBUGGING LOGIC ---
      const data = await res.json();
      
      if (!res.ok) {
        // If the server says error, SHOW IT to us
        alert(data.error || "Something went wrong");
        setStatus("error");
        return;
      }
      // ---------------------------
      
      setStatus("success");
    } catch (err) {
      console.error(err);
      alert("Failed to connect to the server.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
        <div className="bg-gray-900 p-8 rounded-xl border border-gray-800 text-center max-w-md w-full">
          <h1 className="text-2xl font-bold text-green-500 mb-2">Check your inbox</h1>
          <p className="text-gray-400 mb-6">
            If an account exists for <strong>{email}</strong>, we have sent password reset instructions.
          </p>
          <Link href="/" className="text-blue-400 hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
      <div className="bg-gray-900 p-8 rounded-xl border border-gray-800 w-full max-w-md">
        <h1 className="text-2xl font-bold text-white mb-6">Forgot Password?</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Enter your email</label>
            <input
              type="email"
              required
              className="w-full p-3 rounded bg-gray-800 text-white border border-gray-700"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            disabled={status === "loading"}
            className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold transition disabled:opacity-50"
          >
            {status === "loading" ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-300">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
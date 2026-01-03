// components/AddProblemForm.tsx
"use client";

import { addProblem } from "@/actions/add-problem";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
    >
      {pending ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Analyzing Code with AI...
        </>
      ) : (
        "Save Problem & Generate Notes"
      )}
    </button>
  );
}

export default function AddProblemForm() {
  return (
    <form action={addProblem} className="space-y-6 max-w-2xl mx-auto p-6 bg-gray-900 rounded-xl border border-gray-800 shadow-xl">
      
      {/* Problem Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
          Problem Title
        </label>
        <input
          type="text"
          name="title"
          id="title"
          required
          placeholder="e.g. Two Sum"
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 text-white outline-none"
        />
      </div>

      {/* Two columns for Link and Difficulty */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="link" className="block text-sm font-medium text-gray-300 mb-2">
            LeetCode URL
          </label>
          <input
            type="url"
            name="link"
            id="link"
            required
            placeholder="https://leetcode.com/problems/..."
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 text-white outline-none"
          />
        </div>

        <div>
          <label htmlFor="difficulty" className="block text-sm font-medium text-gray-300 mb-2">
            Difficulty
          </label>
          <select
            name="difficulty"
            id="difficulty"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 text-white outline-none appearance-none"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Code Input */}
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-300 mb-2">
          Your Solution Code
        </label>
        <textarea
          name="code"
          id="code"
          required
          rows={10}
          placeholder="// Paste your solution here..."
          className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-lg font-mono text-sm text-green-400 focus:ring-2 focus:ring-blue-500 outline-none"
        ></textarea>
        <p className="text-xs text-gray-500 mt-2">
          Gemini will analyze this code to generate logic summaries and improvement tips.
        </p>
      </div>

      <SubmitButton />
    </form>
  );
}
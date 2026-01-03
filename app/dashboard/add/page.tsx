// app/dashboard/add/page.tsx
import AddProblemForm from "@/components/AddProblemForm";

export default function AddProblemPage() {
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Add New Problem</h1>
          <p className="text-gray-400">
            Paste your solution below. AI will automatically generate revision notes for you.
          </p>
        </div>
        
        <AddProblemForm />
      </div>
    </div>
  );
}
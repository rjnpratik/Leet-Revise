import { prisma } from "@/lib/dbConnect";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { deleteProblem } from "@/actions/delete-problem";
import { getSessionUser } from "@/lib/auth"; // <--- 1. Import Auth Helper
import { redirect } from "next/navigation";  // <--- 2. Import Redirect

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  // 3. Authenticate the User
  const user = await getSessionUser();

  // 4. Security Guard: If not logged in, kick to login page
  if (!user) {
    redirect("/");
  }

  // 5. Fetch problems for THIS SPECIFIC USER only
  const userProblems = await prisma.userProblem.findMany({
    where: { userId: user.id }, // <--- Dynamic ID from the token
    include: { problem: true },
    orderBy: { nextReviewDate: 'asc' }
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white p-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-blue-400">LeetRevise Dashboard</h1>
          <LogoutButton />
        </div>
        
        {/* Personal Welcome Message */}
        <div className="mb-6 border-b border-gray-800 pb-4">
           <p className="text-gray-500 text-sm">
             Logged in as: <span className="text-gray-300 font-mono">{user.email}</span>
           </p>
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-semibold">Your Learning Queue</h2>
            <Link 
              href="/dashboard/add" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              + Add New Problem
            </Link>
        </div>

        {/* Grid of Problems */}
        <div className="grid gap-4">
          {userProblems.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No problems found. Add one to get started!</p>
          ) : (
            userProblems.map((record) => (
              <div key={record.id} className="bg-gray-900 border border-gray-800 p-6 rounded-xl hover:border-gray-700 transition relative group">
                
                {/* --- DELETE BUTTON (Top Right) --- */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <form action={deleteProblem}>
                    <input type="hidden" name="id" value={record.id} />
                    <button 
                      type="submit" 
                      className="text-gray-500 hover:text-red-500 p-2 transition-colors"
                      title="Delete Problem"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </form>
                </div>

                {/* Problem Details */}
                <div className="flex justify-between items-start mb-4 pr-10">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{record.problem.title}</h3>
                    <div className="flex gap-2">
                      <span className={`text-xs px-2 py-1 rounded font-mono ${
                        record.problem.difficulty === 'Easy' ? 'bg-green-900 text-green-300' :
                        record.problem.difficulty === 'Medium' ? 'bg-yellow-900 text-yellow-300' :
                        'bg-red-900 text-red-300'
                      }`}>
                        {record.problem.difficulty}
                      </span>
                      <span className="text-xs px-2 py-1 bg-gray-800 text-gray-400 rounded">
                        Interval: Day {record.interval}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                     <span className="block text-xs text-gray-500 mb-1">Next Review:</span>
                     <span className="text-sm text-blue-300 font-mono">
                       {new Date(record.nextReviewDate).toLocaleDateString()}
                     </span>
                  </div>
                </div>

                {/* AI Notes Section */}
                <div className="bg-black/30 p-4 rounded-lg border border-gray-800/50">
                    <p className="text-sm text-gray-300 italic mb-2">
                       <span className="text-purple-400 font-bold not-italic">AI Logic: </span>
                       {record.aiLogicSummary || "Processing..."}
                    </p>
                    <p className="text-sm text-gray-400">
                       <span className="text-green-400 font-bold">Tip: </span> 
                       {record.aiImprovement || "No tips available."}
                    </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
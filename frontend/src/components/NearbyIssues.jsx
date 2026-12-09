import { ThumbsUp } from "lucide-react";
import { STATUS_STYLES } from "../utils/status";
import { useIssues } from "../context/IssuesContext";

export default function NearbyIssues({ issues }) {
  const { toggleUpvote, upvotedIds } = useIssues();
  const sorted = [...issues].sort((a, b) => b.upvotes - a.upvotes);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col">
      <h2 className="font-semibold text-slate-900 mb-3">Nearby Issues</h2>
      <ul className="space-y-3 overflow-y-auto max-h-[420px] pr-1">
        {sorted.map((issue) => {
          const upvoted = upvotedIds.includes(issue.id);
          return (
            <li key={issue.id} className="border border-slate-200 rounded-lg p-3 hover:bg-slate-50">
              <p className="text-sm font-medium text-slate-900">{issue.title}</p>
              <div className="flex items-center justify-between mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLES[issue.status].badge}`}>
                  {issue.status}
                </span>
                <button
                  onClick={() => toggleUpvote(issue.id)}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full border transition-colors ${
                    upvoted
                      ? "bg-blue-600 text-white border-blue-600"
                      : "text-slate-500 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <ThumbsUp size={14} /> {issue.upvotes}
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1">{issue.category}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
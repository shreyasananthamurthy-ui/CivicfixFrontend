import { Link } from "react-router-dom";
import { Plus, Check, Users, ThumbsUp, Calendar, FileText } from "lucide-react";
import { useIssues } from "../context/IssuesContext";
import { STATUS_STYLES } from "../utils/status";

const STEPS = ["Open", "In Progress", "Resolved"];

function Progress({ status }) {
  const current = STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-2 mt-4">
      {STEPS.map((step, idx) => (
        <div key={step} className={`flex items-center gap-2 ${idx < STEPS.length - 1 ? "flex-1" : ""}`}>
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
              idx <= current ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500"
            }`}
          >
            {idx < current || status === "Resolved" ? <Check size={14} /> : idx + 1}
          </div>
          <span className={`text-xs whitespace-nowrap ${idx <= current ? "text-slate-800 font-medium" : "text-slate-400"}`}>
            {step}
          </span>
          {idx < STEPS.length - 1 && (
            <div className={`h-0.5 flex-1 ${idx < current ? "bg-blue-600" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function MyReports() {
  const { issues } = useIssues();
  const mine = issues.filter((i) => i.mine).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const resolvedCount = mine.filter((i) => i.status === "Resolved").length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Reports</h1>
          <p className="text-sm text-slate-500">
            {mine.length} reported · {resolvedCount} resolved
          </p>
        </div>
        <Link
          to="/report"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={18} /> Report Issue
        </Link>
      </div>

      {mine.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center">
          <FileText className="mx-auto text-slate-300 mb-3" size={36} />
          <p className="text-slate-700 font-medium">You have not reported anything yet</p>
          <p className="text-sm text-slate-500 mt-1">Spotted a pothole or a broken light? Report it in under a minute.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {mine.map((issue) => (
            <div key={issue.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <div className="flex gap-4">
                {issue.photoUrl && (
                  <img src={issue.photoUrl} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{issue.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{issue.category}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${STATUS_STYLES[issue.status].badge}`}>
                      {issue.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} /> Reported {issue.createdAt}
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp size={14} /> {issue.upvotes} upvotes
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={14} /> {issue.crew || "Waiting for crew assignment"}
                    </span>
                  </div>
                </div>
              </div>

              <Progress status={issue.status} />
                            {issue.afterPhotoUrl && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {issue.photoUrl && (
                    <figure>
                      <img src={issue.photoUrl} alt="Before" className="w-full h-36 object-cover rounded-lg" />
                      <figcaption className="text-xs text-slate-500 mt-1">Before</figcaption>
                    </figure>
                  )}
                  <figure>
                    <img src={issue.afterPhotoUrl} alt="After repair" className="w-full h-36 object-cover rounded-lg" />
                    <figcaption className="text-xs text-slate-500 mt-1">After repair</figcaption>
                  </figure>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
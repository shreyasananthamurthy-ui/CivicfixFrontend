import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Plus, ThumbsUp } from "lucide-react";
import { useIssues } from "../context/IssuesContext.jsx";
import StatsRow from "../components/StatsRow.jsx";
import HeatMap from "../components/HeatMap.jsx";
import { MAP_CENTER } from "../data/mockIssues.js";

function getMapIssues(issues) {
  return issues
    .map((issue) => {
      const rawLat = issue.latitude ?? issue.lat;
      const rawLng = issue.longitude ?? issue.lng;
      const rawStatus = String(issue.status || "Open").toLowerCase();

      return {
        ...issue,
        lat: rawLat == null ? null : Number(rawLat),
        lng: rawLng == null ? null : Number(rawLng),
        status:
          rawStatus === "reported" || rawStatus === "open"
            ? "Open"
            : rawStatus === "in_progress" || rawStatus === "in progress"
              ? "In Progress"
              : rawStatus === "resolved" || rawStatus === "closed"
                ? "Resolved"
                : issue.status,
        upvotes: Number(issue.upvotes || 0),
      };
    })
    .filter(
      (issue) =>
        Number.isFinite(issue.lat) && Number.isFinite(issue.lng)
    );
}

export default function CitizenDashboard() {
  const { issues = [], loading, error, upvoteIssue } = useIssues();
  const mapIssues = getMapIssues(issues);
  const recentIssues = [...issues].slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              CivicFix · Community dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold">Local issue overview</h1>
            <p className="mt-1 text-slate-600">
              Report problems nearby and follow their progress.
            </p>
          </div>

          <Link
            to="/report-issue"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Report an issue
          </Link>
        </header>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <StatsRow issues={issues} />

        <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
              <div>
                <h2 className="font-semibold">Issue heatmap</h2>
                <p className="text-sm text-slate-500">
                  Active reports grouped by location and activity.
                </p>
              </div>
              <Link
                to="/map"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Open issue map <ArrowRight size={16} />
              </Link>
            </div>

            <div className="h-[390px]">
              <HeatMap issues={mapIssues} center={MAP_CENTER} />
            </div>

            {mapIssues.length === 0 && (
              <p className="border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
                Reports will appear on the map once they have coordinates.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div>
                <h2 className="font-semibold">Recent reports</h2>
                <p className="text-sm text-slate-500">
                  Latest community reports
                </p>
              </div>
              <Link
                to="/my-reports"
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <p className="p-5 text-sm text-slate-500">Loading reports…</p>
            ) : recentIssues.length === 0 ? (
              <div className="p-5">
                <p className="text-sm text-slate-600">No reports yet.</p>
                <Link
                  to="/report-issue"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700"
                >
                  Submit the first report <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentIssues.map((issue) => (
                  <article key={issue.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{issue.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {issue.category} · {issue.status}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin size={13} />
                          {issue.location || "Location provided on map"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => upvoteIssue(issue.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                        aria-label={`Upvote ${issue.title}`}
                      >
                        <ThumbsUp size={15} />
                        {issue.upvotes || 0}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
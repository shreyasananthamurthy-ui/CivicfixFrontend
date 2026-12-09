import { Timer, Gauge, AlertTriangle } from "lucide-react";
import HeatMap from "../components/HeatMap";
import { useIssues } from "../context/IssuesContext";
import { MAP_CENTER } from "../data/mockIssues";
import { getNeighbourhoodStats, getOverallStats, formatDays } from "../utils/metrics";

export default function Insights() {
  const { issues } = useIssues();
  const overall = getOverallStats(issues);
  const stats = getNeighbourhoodStats(issues);

  const cards = [
    { label: "Avg. resolution time", value: formatDays(overall.avgDays), icon: Timer, color: "bg-blue-100 text-blue-600" },
    { label: "Resolution rate", value: `${overall.rate}%`, icon: Gauge, color: "bg-green-100 text-green-600" },
    { label: "Active issues", value: overall.active, icon: AlertTriangle, color: "bg-red-100 text-red-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Heatmap &amp; Resolution Metrics</h1>
        <p className="text-sm text-slate-500">See where problems are concentrated and how fast they get fixed</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${color}`}>
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h2 className="font-semibold text-slate-900 mb-1">Issue Heatmap</h2>
        <p className="text-xs text-slate-500 mb-3">
          Brighter areas have more unresolved issues and more upvotes. Resolved issues stop adding heat.
        </p>
        <div className="h-[420px]">
          <HeatMap issues={issues} center={MAP_CENTER} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h2 className="font-semibold text-slate-900 mb-3">Neighbourhood Turnaround</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">Neighbourhood</th>
                <th className="py-2 pr-4 font-medium">Total</th>
                <th className="py-2 pr-4 font-medium">Active</th>
                <th className="py-2 pr-4 font-medium">Resolved</th>
                <th className="py-2 pr-4 font-medium">Resolution rate</th>
                <th className="py-2 font-medium">Avg. time to resolve</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.name} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium text-slate-900">{s.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{s.total}</td>
                  <td className="py-3 pr-4 text-slate-600">{s.active}</td>
                  <td className="py-3 pr-4 text-slate-600">{s.resolved}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${s.rate}%` }} />
                      </div>
                      <span className="text-slate-600">{s.rate}%</span>
                    </div>
                  </td>
                  <td className="py-3 text-slate-600">{formatDays(s.avgDays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
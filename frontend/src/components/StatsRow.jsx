import { ClipboardList, Flag, Clock, Check } from "lucide-react";

export default function StatsRow({ issues }) {
  const stats = [
    { label: "Total Reports", value: issues.length, icon: ClipboardList, color: "bg-blue-100 text-blue-600" },
    { label: "Open", value: issues.filter((i) => i.status === "Open").length, icon: Flag, color: "bg-red-100 text-red-600" },
    { label: "In Progress", value: issues.filter((i) => i.status === "In Progress").length, icon: Clock, color: "bg-amber-100 text-amber-600" },
    { label: "Resolved", value: issues.filter((i) => i.status === "Resolved").length, icon: Check, color: "bg-green-100 text-green-600" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value, icon: Icon, color }) => (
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
  );
}
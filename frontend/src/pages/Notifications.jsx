import { Bell, Users, RefreshCw, Info, CheckCheck } from "lucide-react";
import { useIssues } from "../context/IssuesContext";

const ICONS = {
  crew: { icon: Users, style: "bg-amber-100 text-amber-600" },
  status: { icon: RefreshCw, style: "bg-green-100 text-green-600" },
  info: { icon: Info, style: "bg-blue-100 text-blue-600" },
};

export default function Notifications() {
  const { notifications, markNotificationRead, markAllRead } = useIssues();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500">{unread} unread</p>
        </div>
        <button
          onClick={markAllRead}
          disabled={unread === 0}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          <CheckCheck size={18} /> Mark all as read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center">
          <Bell className="mx-auto text-slate-300 mb-3" size={36} />
          <p className="text-slate-700 font-medium">No notifications yet</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => {
            const { icon: Icon, style } = ICONS[n.type] || ICONS.info;
            return (
              <li
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${
                  n.read
                    ? "bg-white border-slate-200"
                    : "bg-blue-50 border-blue-200 border-l-4 border-l-blue-600"
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${style}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm ${n.read ? "text-slate-600" : "text-slate-900 font-medium"}`}>{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(n.time).toLocaleString()}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
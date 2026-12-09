import { Link } from "react-router-dom";
import { Bell, LogOut, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useIssues } from "../context/IssuesContext.jsx";

export default function Topbar() {
  const { user, logout } = useAuth();
  const { notifications = [] } = useIssues();
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
      <div className="relative min-w-0 flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          placeholder="Search reports…"
          className="w-full max-w-md rounded-lg bg-slate-100 py-2 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-xs text-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <span className="hidden max-w-48 truncate text-sm text-slate-600 sm:block">
          {user?.name || user?.email}
        </span>

        <button
          type="button"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Map as MapIcon,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const citizenLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/report-issue", label: "Report Issue", icon: MapPin },
  { to: "/map", label: "Issue Map", icon: MapIcon },
  { to: "/my-reports", label: "My Reports", icon: FileText },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { to: "/admin", label: "Admin Dashboard", icon: ShieldCheck, end: true },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768);
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const links = isAdmin ? adminLinks : citizenLinks;

  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-60"
      } flex min-h-screen shrink-0 flex-col bg-slate-900 text-slate-300 transition-all duration-200`}
    >
      <div className="flex h-16 items-center gap-2 border-b border-slate-700 px-4">
        <MapPin className="shrink-0 text-blue-500" size={24} />
        {!collapsed && (
          <span className="text-lg font-bold text-white">CivicFix</span>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`
            }
          >
            <Icon size={20} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => setCollapsed((current) => !current)}
        className="m-2 flex items-center justify-center rounded-lg p-2 hover:bg-slate-800"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </aside>
  );
}
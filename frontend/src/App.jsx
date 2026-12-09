import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import CitizenDashboard from "./pages/CitizenDashboard.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import MyReports from "./pages/MyReports.jsx";
import Notifications from "./pages/Notifications.jsx";
import Settings from "./pages/Settings.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import IssueMap from "./components/IssueMap.jsx";
import Login from "./pages/Login.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { useIssues } from "./context/IssuesContext.jsx";

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="grid min-h-screen place-items-center">Loading CivicFix…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <main className="min-w-0 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function HomeByRole() {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <CitizenDashboard />;
}

function CitizenOnly({ children }) {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

function AdminOnly() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <AdminDashboard />;
}

function IssueMapPage() {
  const { issues } = useIssues();

  return (
    <div className="h-[calc(100vh-150px)] min-h-[400px]">
      <IssueMap issues={issues} center={[13.3161, 75.772]} />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<HomeByRole />} />

        <Route
          path="/report-issue"
          element={<CitizenOnly><ReportIssue /></CitizenOnly>}
        />
        <Route
          path="/map"
          element={<CitizenOnly><IssueMapPage /></CitizenOnly>}
        />
        <Route
          path="/my-reports"
          element={<CitizenOnly><MyReports /></CitizenOnly>}
        />

        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin" element={<AdminOnly />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
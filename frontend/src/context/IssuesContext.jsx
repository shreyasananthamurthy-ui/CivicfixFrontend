import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiRequest, mediaUrl } from "../utils/api";
import { useAuth } from "./AuthContext.jsx";

const IssuesContext = createContext(null);

function formatIssue(row, userId) {
  const statusMap = {
    reported: "Open",
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
  };

  return {
    ...row,
    status:
      statusMap[String(row.status || "Open").toLowerCase()] ||
      row.status ||
      "Open",
    lat: row.latitude == null ? null : Number(row.latitude),
    lng: row.longitude == null ? null : Number(row.longitude),
    location:
      row.latitude != null && row.longitude != null
        ? `${row.latitude}, ${row.longitude}`
        : "Location not provided",
    upvotes: Number(row.upvotes || 0),
    hasUpvoted: Boolean(row.has_upvoted),
    photoUrl: mediaUrl(row.photo_url),
    afterPhotoUrl: mediaUrl(row.after_photo_url),
    createdAt: row.created_at ? new Date(row.created_at).toLocaleString() : "",
    mine: Boolean(
      userId &&
        row.reporter_id &&
        String(row.reporter_id) === String(userId)
    ),
  };
}

function formatNotification(row) {
  return {
    ...row,
    read: Boolean(row.is_read),
    time: row.created_at,
    issueId: row.issue_id,
  };
}

export function IssuesProvider({ children }) {
  const { token, user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);

  const [settings, setSettings] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("civicfix_settings")) || {
          ward: "Chikkamagaluru",
          notifyStatus: true,
          notifyCrew: true,
        }
      );
    } catch {
      return {
        ward: "Chikkamagaluru",
        notifyStatus: true,
        notifyCrew: true,
      };
    }
  });

  const refreshIssues = useCallback(async () => {
    setError("");

    try {
      const rows = await apiRequest("/api/issues", { token });
      setIssues(rows.map((row) => formatIssue(row, user?.id)));
    } catch (err) {
      console.error("Issue loading failed:", err);
      setError(err.message || "Could not load reports from the backend.");
    } finally {
      setLoading(false);
    }
  }, [token, user?.id]);

  const refreshNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      return;
    }

    try {
      const rows = await apiRequest("/api/notifications", { token });
      setNotifications(rows.map(formatNotification));
    } catch (err) {
      console.error("Notification loading failed:", err);
    }
  }, [token]);

  useEffect(() => {
    setLoading(true);
    refreshIssues();
  }, [refreshIssues]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const upvoteIssue = useCallback(
    async (id) => {
      await apiRequest(`/api/issues/${id}/upvote`, {
        token,
        method: "POST",
      });
      await refreshIssues();
    },
    [token, refreshIssues]
  );

  const updateIssue = useCallback(
    async (id, changes) => {
      await apiRequest(`/api/issues/${id}`, {
        token,
        method: "PATCH",
        body: JSON.stringify(changes),
      });

      await Promise.all([refreshIssues(), refreshNotifications()]);
    },
    [token, refreshIssues, refreshNotifications]
  );

  const assignCrew = useCallback(
    (id, crew) => updateIssue(id, { crew }),
    [updateIssue]
  );

  const updateStatus = useCallback(
    (id, status) => updateIssue(id, { status }),
    [updateIssue]
  );

  const attachAfterPhoto = useCallback(
    async (id, file) => {
      const body = new FormData();
      body.append("photo", file);

      await apiRequest(`/api/issues/${id}/after-photo`, {
        token,
        method: "PATCH",
        body,
      });

      await refreshIssues();
    },
    [token, refreshIssues]
  );

  const markNotificationRead = useCallback(
    async (id) => {
      await apiRequest(`/api/notifications/${id}/read`, {
        token,
        method: "PATCH",
      });

      setNotifications((current) =>
        current.map((item) =>
          String(item.id) === String(id) ? { ...item, read: true } : item
        )
      );
    },
    [token]
  );

  const markAllRead = useCallback(async () => {
    await apiRequest("/api/notifications/read-all", {
      token,
      method: "PATCH",
    });

    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  }, [token]);

  const updateSettings = useCallback(
    (next) => {
      const value = { ...settings, ...next };
      localStorage.setItem("civicfix_settings", JSON.stringify(value));
      setSettings(value);
    },
    [settings]
  );

  const value = {
    issues,
    loading,
    error,
    refreshIssues,
    upvoteIssue,
    assignCrew,
    updateStatus,
    attachAfterPhoto,
    notifications,
    refreshNotifications,
    markNotificationRead,
    markAllRead,
    settings: {
      ...settings,
      name: user?.name || "",
      email: user?.email || "",
    },
    updateSettings,
    role: user?.role || "citizen",
    user,
  };

  return (
    <IssuesContext.Provider value={value}>
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const context = useContext(IssuesContext);

  if (context === null) {
    throw new Error("useIssues must be used inside IssuesProvider");
  }

  return context;
}
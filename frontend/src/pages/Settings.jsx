import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api";
import { NEIGHBOURHOODS } from "../data/neighbourhoods";

export default function Settings() {
  const { user, token } = useAuth();

  const [form, setForm] = useState({
    ward: user?.ward || "Chikkamagaluru",
    notifyStatus: user?.notifyStatus ?? true,
    notifyCrew: user?.notifyCrew ?? true,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      ward: user?.ward || "Chikkamagaluru",
      notifyStatus: user?.notifyStatus ?? true,
      notifyCrew: user?.notifyCrew ?? true,
    });
  }, [user]);

  async function saveSettings(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await apiRequest("/api/auth/me", {
        token,
        method: "PATCH",
        body: JSON.stringify({
          ward: form.ward,
          notifyStatus: form.notifyStatus,
          notifyCrew: form.notifyCrew,
        }),
      });

      setMessage("Settings saved.");
    } catch (err) {
      setError(err.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  const neighbourhoods = (NEIGHBOURHOODS || [])
    .map((item) => (typeof item === "string" ? item : item.name))
    .filter(Boolean);

  if (!neighbourhoods.includes(form.ward)) {
    neighbourhoods.unshift(form.ward);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account and notification preferences.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Account</h2>

        <div>
          <p className="text-xs text-slate-500">Name</p>
          <p className="font-medium text-slate-900">{user?.name || "—"}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Email</p>
          <p className="font-medium text-slate-900">{user?.email || "—"}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Account type</p>
          <p className="font-medium capitalize text-slate-900">
            {user?.role || "citizen"}
          </p>
        </div>
      </section>

      <form
        onSubmit={saveSettings}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="font-semibold text-slate-900">Preferences</h2>

        <label className="block text-sm font-medium text-slate-700">
          My neighbourhood
          <select
            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
            value={form.ward}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                ward: event.target.value,
              }))
            }
          >
            {neighbourhoods.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <section className="space-y-4 rounded-lg border border-slate-200 p-4">
          <h3 className="font-medium text-slate-900">Notifications</h3>

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.notifyStatus}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  notifyStatus: event.target.checked,
                }))
              }
            />
            Tell me when the status of my reports changes
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.notifyCrew}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  notifyCrew: event.target.checked,
                }))
              }
            />
            Tell me when a crew is assigned to my reports
          </label>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>

          {message && (
            <p role="status" className="text-sm text-emerald-700">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
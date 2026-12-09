import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, register, user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <div className="grid min-h-screen place-items-center">Loading CivicFix…</div>;
  }

  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      let signedInUser;

      if (mode === "register") {
        signedInUser = await register(form.name, form.email, form.password);
      } else {
        signedInUser = await login(form.email, form.password);
      }

      // Admin accounts always open the admin dashboard.
      // Citizens return to the requested page, or their dashboard.
      const destination =
        signedInUser.role === "admin"
          ? "/admin"
          : location.state?.from || "/";

      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Could not reach the backend.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-5">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-xl bg-blue-600 p-3 text-white">
            <MapPin />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">CivicFix</h1>
            <p className="text-sm text-slate-500">Community issue reporting</p>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-slate-900">
          {mode === "login" ? "Sign in" : "Create your account"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                className={inputClass}
                required
                minLength={2}
                autoComplete="name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              className={inputClass}
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              className={inputClass}
              type="password"
              required
              minLength={mode === "register" ? 8 : undefined}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
            />
            {mode === "register" && (
              <span className="mt-1 block text-xs text-slate-500">
                Use at least 8 characters.
              </span>
            )}
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {mode === "login" ? "New to CivicFix?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="font-semibold text-blue-600 hover:underline"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>

        <p className="mt-4 text-center text-xs text-slate-500">
          Admins use this same sign-in form.
        </p>
      </section>
    </main>
  );
}
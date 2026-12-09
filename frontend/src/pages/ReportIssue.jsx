import { useMemo, useState } from "react";
import { Camera, MapPin } from "lucide-react";
import LocationPicker from "../components/LocationPicker.jsx";
import { useIssues } from "../context/IssuesContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api";
import { findDuplicates } from "../utils/duplicates";

const CENTER = [13.3161, 75.772];

const CATEGORIES = [
  "Road",
  "Pothole",
  "Streetlight",
  "Water",
  "Waste",
  "Drainage",
  "Other",
];

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500";

function formatDistance(distance) {
  if (distance < 1) return "less than 1 m away";
  return `${Math.round(distance)} m away`;
}

export default function ReportIssue() {
  const { issues, refreshIssues, loading, error: issuesError } = useIssues();
  const { token } = useAuth();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    latitude: "",
    longitude: "",
  });
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const position =
    form.latitude !== "" && form.longitude !== ""
      ? [Number(form.latitude), Number(form.longitude)]
      : null;

  const mapIssues = issues.filter(
    (issue) => Number.isFinite(issue.lat) && Number.isFinite(issue.lng)
  );

  const duplicateReports = useMemo(
    () =>
      findDuplicates(issues, {
        category: form.category,
        position,
      }),
    [issues, form.category, form.latitude, form.longitude]
  );

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setMessage("");
  }

  function chooseLocation([latitude, longitude]) {
    setForm((current) => ({
      ...current,
      latitude: String(latitude),
      longitude: String(longitude),
    }));
    setMessage("");
  }

  function getLocation() {
    if (!navigator.geolocation) {
      setMessage("This browser does not support location access.");
      return;
    }

    setMessage("Getting your location…");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        chooseLocation([coords.latitude, coords.longitude]);
        setMessage("Location added. You can move the pin on the map.");
      },
      () => {
        setMessage(
          "Could not get your location. Allow location access or select a point on the map."
        );
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Choose a JPEG, PNG, or WebP photo.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Photo must be 5 MB or smaller.");
      return;
    }

    setPhoto(file);
    setMessage("");
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("Sign in before submitting a report.");
      return;
    }

    if (!position) {
      setMessage("Select the issue location on the map first.");
      return;
    }

    if (duplicateReports.length > 0) {
      setMessage(
        "A similar unresolved report is already nearby. Please use the existing report."
      );
      return;
    }

    setBusy(true);

    try {
      const body = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        body.append(key, value);
      });

      if (photo) {
        body.append("photo", photo);
      }

      await apiRequest("/api/issues", {
        token,
        method: "POST",
        body,
      });

      await refreshIssues();

      setForm({
        title: "",
        description: "",
        category: "",
        latitude: "",
        longitude: "",
      });
      setPhoto(null);
      setMessage("Your report was submitted.");
    } catch (submitError) {
      setMessage(
        submitError.message ||
          "Could not submit the report. Check the backend connection."
      );
    } finally {
      setBusy(false);
    }
  }

  const hasError =
    message.toLowerCase().includes("could not") ||
    message.toLowerCase().includes("already nearby") ||
    message.includes("5 MB") ||
    message.includes("JPEG");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
          CivicFix · Community reporting
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Report an issue
        </h1>
        <p className="mt-1 text-slate-500">
          Describe what needs attention and show where it is.
        </p>
      </header>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-700">
            Issue title
            <input
              className={inputClass}
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="e.g. Pothole near Main Road"
              required
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Category
            <select
              className={inputClass}
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Description
            <textarea
              className={`${inputClass} resize-y`}
              rows={5}
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="What is the problem? Add useful details for the response crew."
              required
            />
          </label>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Photo{" "}
              <span className="font-normal text-slate-400">
                (optional, JPEG/PNG/WebP up to 5 MB)
              </span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600 hover:border-blue-400">
              <Camera size={19} className="text-blue-600" />
              {photo ? photo.name : "Choose a photo of the issue"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </label>

            {photo && (
              <img
                className="mt-3 h-40 w-full rounded-lg object-cover"
                src={URL.createObjectURL(photo)}
                alt="Selected issue"
              />
            )}
          </div>

          {loading && (
            <p className="text-sm text-slate-500">
              Loading reports for duplicate checking…
            </p>
          )}

          {issuesError && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Existing reports could not be loaded, so duplicate checking may be
              incomplete. Check your backend connection and reload reports.
            </p>
          )}

          {duplicateReports.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <h2 className="font-semibold">
                Similar nearby report
                {duplicateReports.length > 1 ? "s" : ""} found
              </h2>
              <p className="mt-1">
                These unresolved {form.category} reports are within 100 metres:
              </p>

              <ul className="mt-2 list-disc space-y-1 pl-5">
                {duplicateReports.map((issue) => (
                  <li key={issue.id}>
                    <strong>{issue.title}</strong> —{" "}
                    {formatDistance(issue.distance)}
                  </li>
                ))}
              </ul>

              <p className="mt-2">
                This report will not be submitted. Please use the existing
                report instead.
              </p>
            </div>
          )}

          {message && (
            <p
              role="status"
              className={`text-sm ${
                hasError ? "text-red-700" : "text-emerald-700"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || duplicateReports.length > 0}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Submitting…" : "Submit report"}
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            Pin the issue location
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a point on the map or use your current location. Duplicate
            checking looks for unresolved reports in the same category within
            100 metres.
          </p>

          <button
            type="button"
            onClick={getLocation}
            className="my-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
          >
            <MapPin size={17} />
            Use my current location
          </button>

          <div className="h-[360px] overflow-hidden rounded-xl border border-slate-200">
            <LocationPicker
              position={position}
              onChange={chooseLocation}
              center={CENTER}
              issues={mapIssues}
              duplicateIds={duplicateReports.map((issue) => issue.id)}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {position
              ? `Selected: ${position[0].toFixed(5)}, ${position[1].toFixed(5)}`
              : "No location selected yet."}
          </p>
        </section>
      </form>
    </div>
  );
}
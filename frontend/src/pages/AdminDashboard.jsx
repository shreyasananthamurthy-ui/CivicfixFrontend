import { useRef, useState } from "react";
import { ShieldAlert, Camera } from "lucide-react";
import StatsRow from "../components/StatsRow";
import { useIssues } from "../context/IssuesContext";
import { CREWS } from "../data/crews";
import { STATUS_STYLES } from "../utils/status";

const FILTERS = ["All", "Open", "In Progress", "Resolved"];
const STATUSES = ["Open", "In Progress", "Resolved"];
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 5;

function AfterPhotoCell({ issue, onAttach }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    // Let the admin choose this same file again if needed.
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`The photo must be smaller than ${MAX_SIZE_MB} MB.`);
      return;
    }

    setError("");
    setUploading(true);

    try {
      // Send the actual file to IssuesContext for backend upload.
      await onAttach(issue.id, file);
    } catch (uploadError) {
      setError(uploadError.message || "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {issue.afterPhotoUrl && (
        <img
          src={issue.afterPhotoUrl}
          alt="After repair"
          className="mb-1 h-12 w-16 rounded-md object-cover"
        />
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 disabled:opacity-50"
      >
        <Camera size={14} />
        {uploading
          ? "Uploading..."
          : issue.afterPhotoUrl
            ? "Replace photo"
            : "Attach photo"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const {
    issues,
    role,
    assignCrew,
    updateStatus,
    attachAfterPhoto,
  } = useIssues();

  const [filter, setFilter] = useState("All");

  if (role !== "admin") {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto mb-3 text-red-500" size={36} />
        <h1 className="text-lg font-bold text-slate-900">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with an administrator account to manage reports.
        </p>
      </div>
    );
  }

  const visible = issues
    .filter((issue) => filter === "All" || issue.status === filter)
    .sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0));

  const selectClass =
    "rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">
          Municipal Admin Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          Assign crews, attach after-repair photos, and update reported issues.
        </p>
      </header>

      <StatsRow issues={issues} />

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((statusFilter) => (
            <button
              key={statusFilter}
              type="button"
              onClick={() => setFilter(statusFilter)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                filter === statusFilter
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {statusFilter}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Issue</th>
                <th className="py-2 pr-4 font-medium">Category</th>
                <th className="py-2 pr-4 font-medium">Upvotes</th>
                <th className="py-2 pr-4 font-medium">Reported</th>
                <th className="py-2 pr-4 font-medium">Crew</th>
                <th className="py-2 pr-4 font-medium">Repair photo</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((issue) => (
                <tr
                  key={issue.id}
                  className="border-b border-slate-100 align-middle"
                >
                  <td className="max-w-[220px] py-3 pr-4">
                    <p className="font-medium text-slate-900">{issue.title}</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs ${
                        STATUS_STYLES[issue.status]?.badge ?? ""
                      }`}
                    >
                      {issue.status}
                    </span>
                  </td>

                  <td className="py-3 pr-4 text-slate-600">
                    {issue.category}
                  </td>

                  <td className="py-3 pr-4 text-slate-600">
                    {issue.upvotes ?? 0}
                  </td>

                  <td className="py-3 pr-4 text-slate-600">
                    {issue.createdAt || "—"}
                  </td>

                  <td className="py-3 pr-4">
                    <select
                      className={selectClass}
                      value={issue.crew ?? ""}
                      onChange={(event) =>
                        assignCrew(issue.id, event.target.value)
                      }
                    >
                      <option value="">Assign crew</option>
                      {CREWS.map((crew) => (
                        <option key={crew} value={crew}>
                          {crew}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3 pr-4">
                    <AfterPhotoCell
                      issue={issue}
                      onAttach={attachAfterPhoto}
                    />
                  </td>

                  <td className="py-3">
                    <select
                      className={selectClass}
                      value={issue.status}
                      onChange={(event) =>
                        updateStatus(issue.id, event.target.value)
                      }
                    >
                      {STATUSES.map((status) => (
                        <option
                          key={status}
                          value={status}
                          disabled={
                            (status !== "Open" && !issue.crew) ||
                            (status === "Resolved" && !issue.afterPhotoUrl)
                          }
                        >
                          {status}
                        </option>
                      ))}
                    </select>

                    {!issue.crew ? (
                      <p className="mt-1 text-xs text-slate-400">
                        Assign a crew first
                      </p>
                    ) : issue.status !== "Resolved" && !issue.afterPhotoUrl ? (
                      <p className="mt-1 text-xs text-slate-400">
                        Attach a repair photo to resolve
                      </p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visible.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              No issues in this category.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
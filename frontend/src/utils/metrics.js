import { NEIGHBOURHOODS } from "../data/neighbourhoods";

// Finds the closest neighbourhood centre to an issue's pin
export function getNeighbourhood(issue) {
  let best = NEIGHBOURHOODS[0];
  let bestDist = Infinity;
  for (const n of NEIGHBOURHOODS) {
    const d = (issue.lat - n.lat) ** 2 + (issue.lng - n.lng) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = n;
    }
  }
  return best.name;
}

function daysBetween(start, end) {
  return Math.max(0, Math.round((new Date(end) - new Date(start)) / 86400000));
}

function summarise(list) {
  const resolved = list.filter((i) => i.status === "Resolved" && i.resolvedAt);
  const totalDays = resolved.reduce((sum, i) => sum + daysBetween(i.createdAt, i.resolvedAt), 0);
  return {
    total: list.length,
    active: list.filter((i) => i.status !== "Resolved").length,
    resolved: resolved.length,
    rate: list.length ? Math.round((resolved.length / list.length) * 100) : 0,
    avgDays: resolved.length ? totalDays / resolved.length : null,
  };
}

export function getNeighbourhoodStats(issues) {
  return NEIGHBOURHOODS.map((n) => ({
    name: n.name,
    ...summarise(issues.filter((i) => getNeighbourhood(i) === n.name)),
  }));
}

export function getOverallStats(issues) {
  return summarise(issues);
}

export function formatDays(days) {
  return days === null ? "—" : `${days.toFixed(1)} days`;
}
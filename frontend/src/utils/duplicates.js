export const DUPLICATE_RADIUS_M = 100;

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

export function distanceMeters(lat1, lng1, lat2, lng2) {
  const values = [lat1, lng1, lat2, lng2].map(Number);
  if (!values.every(Number.isFinite)) return Infinity;

  const [latitude1, longitude1, latitude2, longitude2] = values;
  const dLat = toRadians(latitude2 - latitude1);
  const dLng = toRadians(longitude2 - longitude1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

export function findDuplicates(issues = [], { category, position } = {}) {
  if (!category || !position || position.length !== 2) return [];

  const selectedCategory = String(category).trim().toLowerCase();
  const [latitude, longitude] = position.map(Number);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];

  return issues
    .filter((issue) => {
      const status = String(issue.status || "").trim().toLowerCase();
      const issueCategory = String(issue.category || "").trim().toLowerCase();

      return status !== "resolved" && issueCategory === selectedCategory;
    })
    .map((issue) => ({
      ...issue,
      distance: distanceMeters(latitude, longitude, issue.lat, issue.lng),
    }))
    .filter((issue) => issue.distance <= DUPLICATE_RADIUS_M)
    .sort((a, b) => a.distance - b.distance);
}
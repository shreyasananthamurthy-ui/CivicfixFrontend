// Turns coordinates into a readable address using OpenStreetMap's Nominatim service.
// Free, no API key needed. Please keep usage light (max 1 request per second).
export async function reverseGeocode(lat, lng, signal) {
  const url =
    `https://nominatim.openstreetmap.org/reverse` +
    `?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Address lookup failed");

  const data = await res.json();
  if (!data || data.error || !data.display_name) throw new Error("No address found");

  return data.display_name;
}
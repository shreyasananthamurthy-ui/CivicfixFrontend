import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { heatLayer } from "@linkurious/leaflet-heat";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [13.3161, 75.772];

const HEAT_GRADIENT = {
  0.15: "#2563eb",
  0.35: "#06b6d4",
  0.55: "#22c55e",
  0.72: "#facc15",
  0.88: "#f97316",
  1.0: "#ef4444",
};

function FitToIssues({ spots }) {
  const map = useMap();

  useEffect(() => {
    if (spots.length === 0) return;

    const bounds = spots.map((spot) => [spot.lat, spot.lng]);

    map.fitBounds(bounds, {
      padding: [45, 45],
      maxZoom: 14,
    });
  }, [spots, map]);

  return null;
}

function HeatLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;

    const layer = heatLayer(points, {
      radius: 34,
      blur: 26,
      minOpacity: 0.3,
      maxZoom: 17,
      max: 1,
      gradient: HEAT_GRADIENT,
    });

    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, points]);

  return null;
}

export default function HeatMap({ issues = [], center = DEFAULT_CENTER }) {
  const spots = useMemo(() => {
    return issues
      .filter((issue) => {
        const status = String(issue.status || "").toLowerCase();
        const latitude = issue.latitude ?? issue.lat;
        const longitude = issue.longitude ?? issue.lng;

        return (
          status !== "resolved" &&
          latitude != null &&
          longitude != null &&
          Number.isFinite(Number(latitude)) &&
          Number.isFinite(Number(longitude))
        );
      })
      .map((issue) => ({
        ...issue,
        lat: Number(issue.latitude ?? issue.lat),
        lng: Number(issue.longitude ?? issue.lng),
        upvotes: Number(issue.upvotes || 0),
      }));
  }, [issues]);

  const points = useMemo(() => {
    const highestUpvotes = Math.max(
      1,
      ...spots.map((spot) => spot.upvotes)
    );

    return spots.map((spot) => {
      const intensity = 0.35 + 0.65 * (spot.upvotes / highestUpvotes);
      return [spot.lat, spot.lng, intensity];
    });
  }, [spots]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitToIssues spots={spots} />
        <HeatLayer points={points} />
      </MapContainer>

      <div className="absolute bottom-3 left-3 z-[1000] min-w-52 rounded-lg border border-slate-200 bg-white/95 p-3 text-xs text-slate-700 shadow-lg">
        <p className="mb-2 font-semibold text-slate-900">
          {spots.length} active mapped{" "}
          {spots.length === 1 ? "issue" : "issues"}
        </p>

        <div
          className="mb-1 h-3 rounded-full"
          style={{
            background:
              "linear-gradient(to right, #2563eb, #06b6d4, #22c55e, #facc15, #f97316, #ef4444)",
          }}
        />

        <div className="flex justify-between text-slate-500">
          <span>Lower activity</span>
          <span>Higher density</span>
        </div>

        {spots.length === 0 && (
          <p className="mt-2 text-slate-500">
            No active issues with map locations yet.
          </p>
        )}
      </div>
    </div>
  );
}
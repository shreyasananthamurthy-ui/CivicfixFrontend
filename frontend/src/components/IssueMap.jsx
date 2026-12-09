import { useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STATUS_STYLES } from "../utils/status";
import { useIssues } from "../context/IssuesContext.jsx";

const CELL_PX = 60;
const NO_CLUSTER_ZOOM = 17;
const DEFAULT_CENTER = [13.3161, 75.772];

function Clusters({ issues }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());

  useMapEvents({
    zoomend: () => setZoom(map.getZoom()),
  });

  const groups = useMemo(() => {
    if (zoom >= NO_CLUSTER_ZOOM) return issues.map((issue) => [issue]);

    const cells = {};

    issues.forEach((issue) => {
      const point = map.project([issue.lat, issue.lng], zoom);
      const key = `${Math.floor(point.x / CELL_PX)}_${Math.floor(
        point.y / CELL_PX
      )}`;

      if (!cells[key]) cells[key] = [];
      cells[key].push(issue);
    });

    return Object.values(cells);
  }, [issues, zoom, map]);

  return groups.map((group) => {
    if (group.length === 1) {
      const issue = group[0];
      const style =
        STATUS_STYLES?.[issue.status] ??
        STATUS_STYLES?.[issue.status?.toLowerCase()] ??
        { color: "#2563eb" };
      const color = style.color || "#2563eb";

      return (
        <CircleMarker
          key={issue.id}
          center={[issue.lat, issue.lng]}
          radius={10}
          pathOptions={{
            color,
            fillColor: color,
            fillOpacity: 0.8,
          }}
        >
          <Popup>
            <strong>{issue.title}</strong>
            <br />
            {issue.category} · {issue.status}
            <br />
            👍 {issue.upvotes} upvotes
            {issue.afterPhotoUrl && (
              <>
                <br />
                <img
                  src={issue.afterPhotoUrl}
                  alt="After repair"
                  style={{ width: 160, marginTop: 6, borderRadius: 6 }}
                />
              </>
            )}
          </Popup>
        </CircleMarker>
      );
    }

    const lat =
      group.reduce((sum, issue) => sum + issue.lat, 0) / group.length;
    const lng =
      group.reduce((sum, issue) => sum + issue.lng, 0) / group.length;
    const size = 34 + Math.min(group.length, 10) * 3;

    const icon = L.divIcon({
      html: `<div style="width:${size}px;height:${size}px;line-height:${size}px;border-radius:50%;background:#2563eb;color:#fff;font-weight:700;text-align:center;border:3px solid white">${group.length}</div>`,
      className: "",
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });

    return (
      <Marker
        key={group.map((issue) => issue.id).join("-")}
        position={[lat, lng]}
        icon={icon}
        eventHandlers={{
          click: () =>
            map.fitBounds(
              group.map((issue) => [issue.lat, issue.lng]),
              { padding: [60, 60], maxZoom: 18 }
            ),
        }}
      />
    );
  });
}

export default function IssueMap({ issues: suppliedIssues, center }) {
  const context = useIssues();
  const sourceIssues = suppliedIssues ?? context.issues ?? [];

  const mapIssues = sourceIssues
    .map((issue) => {
      const rawLat = issue.latitude ?? issue.lat;
      const rawLng = issue.longitude ?? issue.lng;

      return {
        ...issue,
        lat: rawLat == null ? null : Number(rawLat),
        lng: rawLng == null ? null : Number(rawLng),
        status:
          issue.status === "reported" ? "Open" : issue.status || "Open",
        upvotes: issue.upvotes ?? 0,
      };
    })
    .filter(
      (issue) =>
        issue.lat != null &&
        issue.lng != null &&
        Number.isFinite(issue.lat) &&
        Number.isFinite(issue.lng)
    );

  return (
    <div
      style={{
        height: "calc(100vh - 24px)",
        minHeight: "500px",
        width: "100%",
      }}
    >
      <MapContainer
        center={center || DEFAULT_CENTER}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Clusters issues={mapIssues} />
      </MapContainer>
    </div>
  );
}
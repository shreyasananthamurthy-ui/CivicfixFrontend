import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  CircleMarker,
  Tooltip,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { DUPLICATE_RADIUS_M } from "../utils/duplicates";

const pinIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

// moves the map when the pin position changes (e.g. "Use my location")
function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, Math.max(map.getZoom(), 15));
  }, [position, map]);
  return null;
}

export default function LocationPicker({ position, onChange, center, issues = [], duplicateIds = [] }) {
  return (
    <MapContainer center={position || center} zoom={14} className="h-full w-full rounded-lg z-0">
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onChange} />
      <Recenter position={position} />

      {/* issues that are already reported */}
      {issues.map((issue) => {
        const isDuplicate = duplicateIds.includes(issue.id);
        const color = isDuplicate ? "#f59e0b" : "#64748b";
        return (
          <CircleMarker
            key={issue.id}
            center={[issue.lat, issue.lng]}
            radius={isDuplicate ? 8 : 5}
            pathOptions={{ color: "#ffffff", weight: 1.5, fillColor: color, fillOpacity: 0.9 }}
          >
            <Tooltip>
              {issue.title} ({issue.category})
            </Tooltip>
          </CircleMarker>
        );
      })}

      {/* the duplicate-check area around the pin */}
      {position && (
        <Circle
          center={position}
          radius={DUPLICATE_RADIUS_M}
          interactive={false}
          pathOptions={{ color: "#2563eb", weight: 1, dashArray: "4", fillOpacity: 0.06 }}
        />
      )}

      {position && (
        <Marker
          position={position}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend(e) {
              const { lat, lng } = e.target.getLatLng();
              onChange([lat, lng]);
            },
          }}
        />
      )}
    </MapContainer>
  );
}
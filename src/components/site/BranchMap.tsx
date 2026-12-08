"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { Branch } from "@/types";

const icon = L.divIcon({
  className: "",
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c8a951;border:2px solid #0a0a0b;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.6)"><span style="transform:rotate(45deg);font-family:serif;font-weight:700;color:#0a0a0b">G</span></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -28],
});

export default function BranchMap({ branches }: { branches: Branch[] }) {
  const center: [number, number] = [
    branches.reduce((s, b) => s + b.lat, 0) / branches.length,
    branches.reduce((s, b) => s + b.lng, 0) / branches.length,
  ];
  return (
    <div className="glossify-map h-[420px] overflow-hidden rounded-[var(--radius-card)] border border-line">
      <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {branches.map((b) => (
          <Marker key={b.id} position={[b.lat, b.lng]} icon={icon}>
            <Popup>
              <strong>{b.name}</strong>
              <br />
              {b.address}
              <br />
              <em>Demo mövqe</em>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

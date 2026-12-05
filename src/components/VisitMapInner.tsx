"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const cafe: [number, number] = [50.8207, -0.1297];
const pier: [number, number] = [50.8153, -0.1367];

function FitMarkers() {
  const map = useMap();
  useEffect(() => { map.fitBounds([cafe, pier], { padding: [40, 40] }); }, [map]);
  return null;
}

export default function VisitMapInner() {
  const touch = useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(pointer: coarse)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );
  const cafeIcon = useMemo(() => L.divIcon({ className: "map-marker", html: '<span class="map-marker-cafe">little sprig</span>', iconSize: [112, 38], iconAnchor: [56, 19] }), []);
  const pierIcon = useMemo(() => L.divIcon({ className: "map-marker", html: '<span class="map-marker-pier">Palace Pier</span>', iconSize: [112, 38], iconAnchor: [56, 19] }), []);
  return <MapContainer center={cafe} zoom={15} zoomControl={false} scrollWheelZoom={false} dragging={!touch} touchZoom={false} aria-label="Map showing Little Sprig and Palace Pier" style={{ height: "420px", width: "100%", borderRadius: "20px" }}>
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <Marker position={cafe} icon={cafeIcon} />
    <Marker position={pier} icon={pierIcon} />
    <FitMarkers />
  </MapContainer>;
}

"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/VisitMapInner"), {
  ssr: false,
  loading: () => <div className="map-placeholder" role="status">Map loading</div>,
});

export function VisitMap() {
  return <div className="map-shell"><MapView /></div>;
}

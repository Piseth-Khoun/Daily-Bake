"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { PhotoKey } from "@/lib/photos";
import { photos } from "@/lib/photos";

export function Photo({ photo, priority = false, className = "" }: { photo: PhotoKey; priority?: boolean; className?: string }) {
  const item = photos[photo];
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(item.src, { method: "HEAD", cache: "force-cache" })
      .then((response) => { if (active) setAvailable(response.ok); })
      .catch(() => { if (active) setAvailable(false); });
    return () => { active = false; };
  }, [item.src]);
  return <div className={`photo-frame ${className}`} style={{ position: "relative" }}>
    {available ? <Image src={item.src} alt={item.alt} fill sizes="(max-width: 700px) 90vw, 40vw" priority={priority} onError={() => setAvailable(false)} style={{ objectFit: "cover", borderRadius: "28px" }} /> : <p>{item.alt}</p>}
  </div>;
}

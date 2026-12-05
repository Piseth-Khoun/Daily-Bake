"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import type { PhotoKey } from "@/lib/photos";

type Slide = { photo: PhotoKey; caption?: string };

export function PhotoCarousel({ title, label, slides }: { title: string; label: string; slides: Slide[] }) {
  const [viewportRef, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", duration: 18 });
  const [position, setPosition] = useState(1);
  useEffect(() => {
    if (!api) return;
    const update = () => setPosition(api.selectedScrollSnap() + 1);
    api.on("select", update);
    window.requestAnimationFrame(update);
    return () => { api.off("select", update); };
  }, [api]);
  return <section className="photo-carousel" aria-label={label}>
    <div className="section-head"><h2 className="section-title">{title}</h2><div className="carousel-controls">
      <button className="button small" type="button" onClick={() => api?.scrollPrev()} disabled={!api?.canScrollPrev()}>Previous</button>
      <button className="button small" type="button" onClick={() => api?.scrollNext()} disabled={!api?.canScrollNext()}>Next</button>
      <span className="sr-only" aria-live="polite">{position} of {slides.length}</span>
    </div></div>
    <div className="photo-carousel-viewport" ref={viewportRef} role="region" aria-label={label} tabIndex={0} onKeyDown={(event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); api?.scrollPrev(); }
      if (event.key === "ArrowRight") { event.preventDefault(); api?.scrollNext(); }
    }}>
      <div className="photo-carousel-track">{slides.map((slide, index) => <figure key={slide.photo} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
        <div className="photo-panel lemon"><Photo photo={slide.photo} /></div>
        {slide.caption && <figcaption className="muted">{slide.caption}</figcaption>}
      </figure>)}</div>
    </div>
  </section>;
}

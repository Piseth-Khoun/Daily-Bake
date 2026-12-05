"use client";

import useSWR from "swr";
import { useEffect, useMemo, useState } from "react";
import { counterItems, money } from "@/lib/menu";
import { AddButton } from "@/components/CartControls";
import { Photo } from "@/components/Photo";
import type { PhotoKey } from "@/lib/photos";
import useEmblaCarousel from "embla-carousel-react";
import { nextOpeningPhrase } from "@/lib/hours";

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((response) => response.json());

export function CounterCards({ carousel = false }: { carousel?: boolean }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", duration: 18 });
  const [slide, setSlide] = useState(1);
  const [clock, setClock] = useState(0);
  const [visibleSlides, setVisibleSlides] = useState<number[]>([0, 1, 2, 3, 4]);
  const { data } = useSWR("/api/counter", fetcher, { refreshInterval: 30000, refreshWhenHidden: false });
  const { data: slotsData } = useSWR("/api/slots", fetcher, { refreshInterval: 60000 });
  const live = useMemo(() => new Map((data?.items ?? []).map((item: { id: string; left: number | null; status: string }) => [item.id, item])), [data]);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const minutesSinceUpdate = data?.updatedAt ? Math.floor(Math.max(0, (clock || Date.parse(data.updatedAt)) - Date.parse(data.updatedAt)) / 60000) : 0;
  const updatedLabel = minutesSinceUpdate === 0 ? "Updated just now" : `Updated ${minutesSinceUpdate} ${minutesSinceUpdate === 1 ? "minute" : "minutes"} ago`;
  const cards = counterItems.map((item, index) => {
    const current = live.get(item.id) as { left: number | null; status: string } | undefined;
    const left = current ? current.left : item.stock;
    const isMade = current?.status === "made" || item.stock === null;
    const gone = current?.status === "gone" || left === 0;
    const label = isMade ? "Made to order" : current?.status === "not_started" ? "Baking starts at six" : gone ? "Gone for today" : left !== null && left <= 3 ? `Only ${left} left` : `${left} left`;
    const menuItem = item.id === "rainbow-bowl" ? "Rainbow bowl" : item.name;
    return <article className="product-card" key={item.id} role={carousel ? "group" : undefined} aria-roledescription={carousel ? "slide" : undefined} aria-label={carousel ? `${index + 1} of ${counterItems.length}` : undefined} aria-hidden={carousel ? !visibleSlides.includes(index) : undefined} inert={carousel ? !visibleSlides.includes(index) : undefined}>
      <div className={`photo-panel ${gone ? "surface" : index % 2 === 0 ? "lemon" : "surface"}`}><Photo photo={photoKey(item.photo)} /></div>
      <div className="row"><h3>{item.name}</h3><span className="price">{money(item.price)}</span></div>
      <span key={label} className="status-chip stock-label" aria-live="polite">{label}</span>
      <AddButton itemId={item.id} name={menuItem} price={item.price} disabled={gone || slotsData?.open === false} />
    </article>;
  });
  useEffect(() => {
    if (!emblaApi) return;
    const select = () => {
      setSlide(emblaApi.selectedScrollSnap() + 1);
      setVisibleSlides(emblaApi.slidesInView());
    };
    emblaApi.on("select", select);
    emblaApi.on("slidesInView", select);
    window.requestAnimationFrame(select);
    return () => { emblaApi.off("select", select); emblaApi.off("slidesInView", select); };
  }, [emblaApi]);
  return <div>
    {slotsData && !slotsData.open && <p className="notice" role="status">We are closed. Baking starts at six and we open {nextOpeningPhrase()}.</p>}
    {carousel && <div className="section-head"><p className="muted" aria-live="polite">{updatedLabel}</p><div className="carousel-controls">
      <button className="button small" onClick={() => emblaApi?.scrollPrev()} disabled={!emblaApi?.canScrollPrev()} type="button">Previous</button>
      <button className="button small" onClick={() => emblaApi?.scrollNext()} disabled={!emblaApi?.canScrollNext()} type="button">Next</button>
      <span className="sr-only" aria-live="polite">{slide} of {counterItems.length}</span>
    </div></div>}
    <div className={carousel ? "carousel-viewport" : "counter-grid"} ref={carousel ? emblaRef : undefined} role={carousel ? "region" : undefined} aria-label={carousel ? "Counter carousel" : undefined} tabIndex={carousel ? 0 : undefined} onKeyDown={carousel ? (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); emblaApi?.scrollPrev(); }
      if (event.key === "ArrowRight") { event.preventDefault(); emblaApi?.scrollNext(); }
    } : undefined}>
      <div className={carousel ? "carousel-track" : "counter-grid-inner"}>{cards}</div>
    </div>
  </div>;
}

function photoKey(filename: string): PhotoKey {
  const lookup: Record<string, PhotoKey> = {
    "loaf.jpg": "loaf", "rainbow-bowl.jpg": "bowl", "cinnamon-bun.jpg": "bun",
    "brownie.jpg": "brownie", "galette.jpg": "galette",
  };
  return lookup[filename] ?? "loaf";
}

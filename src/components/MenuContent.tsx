"use client";

import { useState } from "react";
import { AddButton } from "@/components/CartControls";
import { menu, menuCategories, money } from "@/lib/menu";
import useSWR from "swr";

export function MenuContent() {
  const [category, setCategory] = useState<(typeof menuCategories)[number]>("Breakfast");
  const { data } = useSWR("/api/counter", (url: string) => fetch(url, { cache: "no-store" }).then((response) => response.json()), { refreshInterval: 30000 });
  return <>
    <div className="tabs" role="tablist" aria-label="Menu sections">
      {menuCategories.map((name) => <button key={name} type="button" role="tab" aria-selected={category === name} onClick={() => setCategory(name)}>{name}</button>)}
    </div>
    <div className="food-grid">
      {menuCategories.map((name) => <section className={category === name ? "active" : ""} key={name} aria-label={name}>
        <h2>{name}</h2>
        {menu.filter((item) => item.category === name).map((item) => <article className="food-item" key={item.id}>
          <div className="item-top"><h3>{item.name}</h3><span className="price">{money(item.price)}</span></div>
          <p>{item.description}</p>
          {item.allergens?.map((allergen) => <p className="eyebrow" key={allergen}>Contains nuts</p>)}
          {item.counted && (() => {
            const live = data?.items?.find((counter: { id: string }) => counter.id === item.id);
            return live && <p className="eyebrow">{live.status === "not_started" ? "Baking starts at six" : live.status === "gone" ? "Gone for today" : live.status === "low" ? `Only ${live.left} left` : `${live.left} left`}</p>;
          })()}
          <AddButton itemId={item.id} name={item.name} price={item.price} label="Add" disabled={!!(item.counted && data?.items?.some((counter: { id: string; left: number | null }) => counter.id === item.id && counter.left === 0))} />
        </article>)}
      </section>)}
    </div>
  </>;
}

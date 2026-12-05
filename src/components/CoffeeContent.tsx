"use client";

import { useState } from "react";
import { AddButton } from "@/components/CartControls";
import { Photo } from "@/components/Photo";
import { drinks, money } from "@/lib/menu";

export function CoffeeContent() {
  const [milk, setMilk] = useState("Oat");
  const [selected, setSelected] = useState<string | null>(null);
  return <section className="section container">
    <div className="panel lemon-panel coffee-layout">
      <div>
        <p className="eyebrow">Good coffee, close to home</p><h1 className="section-title">Coffee from up the road</h1>
        <p>Our beans are roasted by Small Batch in Hove, a fifteen minute cycle away. Oat milk is the default, soya and almond are free.</p>
        <div className="photo-panel surface"><Photo photo="coffee" /></div>
      </div>
      <div className="stack">
        {drinks.map((drink) => <article className="food-item" key={drink.id}>
          <div className="row"><h2>{drink.name}</h2><span className="price">{money(drink.price)}</span></div>
          <p className="muted">{drink.description}</p>
          {drink.options ? selected === drink.id ? <div className="notice">
            <p className="field-label">Milk</p><div className="radio-line">
              {["Oat", "Soya", "Almond"].map((choice) => <button className="choice" type="button" aria-pressed={milk === choice} key={choice} onClick={() => setMilk(choice)}>{choice}</button>)}
            </div>
            <AddButton itemId={drink.id} name={drink.name} price={drink.price} options={{ milk }} label="Add to order" />
            <button type="button" className="button small" onClick={() => setSelected(null)}>Cancel</button>
          </div> : <button className="button small" type="button" onClick={() => setSelected(drink.id)}>Add</button>
            : <AddButton itemId={drink.id} name={drink.name} price={drink.price} label="Add" />}
        </article>)}
      </div>
    </div>
  </section>;
}

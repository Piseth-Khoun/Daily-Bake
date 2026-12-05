import type { Metadata } from "next";
import { Minus, Plus } from "lucide-react";
import { menu } from "@/lib/menu";

export const metadata: Metadata = {
  title: "Allergen guide | Little Sprig",
  description: "Ask our team about ingredients and allergens at Little Sprig.",
  openGraph: { title: "Allergen guide | Little Sprig", description: "Ask our team about ingredients and allergens at Little Sprig." },
};

const groups = ["Gluten", "Nuts", "Soya", "Sesame"];
export default function AllergensPage() {
  return <section className="section container">
    <p className="eyebrow">Food information</p><h1 className="section-title">Allergen guide</h1>
    <p className="lede">Everything we make is plant based. Our kitchen also handles gluten, nuts, soya and sesame, so we cannot promise any dish is free of them. If you have an allergy, please tell the team.</p>
    <div className="stack">{groups.map((allergen) => <details className="allergen-row" key={allergen}>
      <summary><span>{allergen}</span><Plus size={22} aria-hidden="true" /><Minus size={22} aria-hidden="true" /></summary><div className="allergen-table"><p className="field-label">Dish</p><p className="field-label">{allergen}</p>
        {menu.map((item) => <div className="allergen-entry" key={item.id}><span>{item.name}</span><span>{item.allergens?.includes(allergen) ? allergen : "Ask the team"}</span></div>)}
      </div>
    </details>)}</div>
  </section>;
}

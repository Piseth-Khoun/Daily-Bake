import type { Metadata } from "next";
import Link from "next/link";
import { MenuContent } from "@/components/MenuContent";

export const metadata: Metadata = {
  title: "Menu | Little Sprig",
  description: "Breakfast, lunch and bakes at Little Sprig in Kemptown.",
  openGraph: { title: "Menu | Little Sprig", description: "Breakfast, lunch and bakes at Little Sprig in Kemptown." },
};

export default function MenuPage() {
  return <section className="section container">
    <p className="eyebrow">Plant based, made fresh</p><h1 className="section-title">The menu</h1>
    <p className="lede">Add what you fancy, pick a time, collect it at the counter.</p>
    <MenuContent />
    <p className="notice">Most dishes can be made gluten free. Please ask about nuts, we use them in the kitchen. <Link href="/allergens">Read the allergen guide</Link></p>
    <p><Link className="button" href="/coffee">Coffee and drinks</Link></p>
  </section>;
}

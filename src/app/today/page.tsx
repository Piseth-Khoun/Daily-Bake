import type { Metadata } from "next";
import { CounterCards } from "@/components/CounterCards";

export const metadata: Metadata = {
  title: "Today | Little Sprig",
  description: "See what is on the counter today at Little Sprig.",
  openGraph: { title: "Today | Little Sprig", description: "See what is on the counter today at Little Sprig." },
};

export default function TodayPage() {
  return <section className="section container">
    <p className="eyebrow">Baked fresh this morning</p>
    <h1 className="section-title">On the counter today</h1>
    <p className="lede">This is the real counter. Numbers drop as orders come in, and anything marked gone is gone until tomorrow.</p>
    <p className="muted">The counter updates every thirty seconds.</p>
    <CounterCards />
  </section>;
}

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found | Little Sprig",
  description: "We cannot find that Little Sprig page.",
  openGraph: { title: "Page not found | Little Sprig", description: "We cannot find that Little Sprig page." },
};

export default function NotFound() {
  return <section className="section container">
    <p className="eyebrow">We cannot find that page</p>
    <h1 className="section-title">That page has gone, like the last cinnamon bun.</h1>
    <p>Try the menu, or head back home.</p>
    <div className="hero-actions"><Link className="button primary" href="/menu">See the menu</Link><Link className="button" href="/">Back home</Link></div>
  </section>;
}

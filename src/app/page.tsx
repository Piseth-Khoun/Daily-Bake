import Link from "next/link";
import { Photo } from "@/components/Photo";
import { CounterCards } from "@/components/CounterCards";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { currentOpening, nextOpeningPhrase, openingHours } from "@/lib/hours";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const status = currentOpening();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: "Little Sprig",
    servesCuisine: "Vegan",
    address: {
      "@type": "PostalAddress",
      streetAddress: "88 St James's Street",
      addressLocality: "Brighton",
      postalCode: "BN2 1TH",
      addressCountry: "GB",
    },
    openingHoursSpecification: openingHours.map((entry) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: entry.day, opens: entry.open, closes: entry.close })),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Plant based café and bakery, Kemptown</p>
        <h1 className="display">Brunch so good nobody asks where the bacon went.</h1>
        <p>Pancakes, proper coffee and cakes baked every morning on St James&apos;s Street. Everything is plant based, nothing tastes like a compromise.</p>
        <div className="hero-actions"><Link className="button primary" href="/menu">See the menu</Link><Link className="button" href="/cakes">Order a cake</Link></div>
      </div>
      <div className="hero-visual"><Photo photo="hero" priority /></div>
    </section>
    <section className="section container">
      <div className="section-head"><div><p className="eyebrow">Baked fresh each day</p><h2 className="section-title">On the counter today</h2></div><p className="muted">Baked at six, gone by two.</p></div>
      <CounterCards carousel />
      <Link className="button" href="/today">See the whole counter</Link>
    </section>
    <section className="container"><div className="panel leaf-panel big-line">We just make breakfast, lunch and cake. It happens to be vegan.</div></section>
    <section className="section container">
      <div className="three-links">
        <Link className="product-card" href="/menu"><div className="photo-panel lemon"><Photo photo="bowl" /></div><h3>The menu</h3><p className="muted">Breakfast, lunch and bakes, ready when you are.</p></Link>
        <Link className="product-card" href="/coffee"><div className="photo-panel surface"><Photo photo="coffee" /></div><h3>Coffee</h3><p className="muted">Roasted fifteen minutes away.</p></Link>
        <Link className="product-card" href="/cakes"><div className="photo-panel lemon"><Photo photo="cake" /></div><h3>Cakes</h3><p className="muted">Made for birthdays, weddings and Tuesdays.</p></Link>
      </div>
    </section>
    <section className="section surface-panel"><div className="container"><PhotoCarousel title="The room" label="Café room photographs" slides={[
      { photo: "room1", caption: "Thirty two seats, a sunny window and room for your dog." },
      { photo: "room2", caption: "The tiles are green, the cakes are under glass." },
      { photo: "room3", caption: "The best seat in the house belongs to whoever gets there first." },
      { photo: "room4", caption: "Find us by the chairs outside." },
      { photo: "room5", caption: "Six in the morning, and the buns are cooling." },
    ]} /></div></section>
    <section className="section container"><div className="panel lemon-panel visit-snippet"><div><p className="eyebrow">Come see us</p><h2 className="section-title">A sunny seat is waiting.</h2><p>{status.open ? `Open now, until ${status.closes}` : `Closed, opens ${nextOpeningPhrase()}`}</p></div><Link className="button" href="/visit">Find us</Link></div></section>
  </>;
}

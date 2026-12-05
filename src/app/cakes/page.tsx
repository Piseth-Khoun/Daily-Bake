import type { Metadata } from "next";
import { CakeBuilder } from "@/components/CakeBuilder";
import { Photo } from "@/components/Photo";
import { PhotoCarousel } from "@/components/PhotoCarousel";

export const metadata: Metadata = {
  title: "Cakes | Little Sprig",
  description: "Build a plant based cake for birthdays, weddings and Tuesdays.",
  openGraph: { title: "Cakes | Little Sprig", description: "Build a plant based cake for birthdays, weddings and Tuesdays." },
};

export default function CakesPage() {
  return <>
    <section className="section container cake-intro">
      <div className="photo-panel lemon"><Photo photo="cake" /></div>
      <div><p className="eyebrow">Made for your day</p><h1 className="section-title">A cake for the occasion</h1>
        <p>Birthdays, weddings or a Tuesday that needs it. Tell us a flavour and a date, we will do the rest. Seven days notice please.</p>
        <p>6 inch, serves 10, from £45<br />8 inch, serves 16, from £65<br />Two tier, serves 40, from £160</p>
      </div>
    </section>
    <CakeBuilder />
    <section className="section container"><PhotoCarousel title="Cakes we have made" label="Cake photographs" slides={[{ photo: "cake" }, { photo: "cake2" }, { photo: "cake3" }, { photo: "cake4" }]} /></section>
  </>;
}

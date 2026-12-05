import type { Metadata } from "next";
import Link from "next/link";
import { VisitMap } from "@/components/VisitMap";
import { address, currentOpening, nextOpeningPhrase, openingHours } from "@/lib/hours";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visit | Little Sprig",
  description: "Find Little Sprig at 88 St James's Street in Kemptown, Brighton.",
  openGraph: { title: "Visit | Little Sprig", description: "Find Little Sprig at 88 St James's Street in Kemptown, Brighton." },
};

export default function VisitPage() {
  const status = currentOpening();
  return <section className="section container">
    <p className="eyebrow">Kemptown, Brighton</p><h1 className="section-title">Come and say hello</h1>
    <div className="panel surface-panel visit-columns">
      <div><h2>Find us</h2><p>{address}</p></div>
      <div><h2>Opening hours</h2><p>{status.open ? `Open now, until ${status.closes}` : `Closed, opens ${nextOpeningPhrase()}`}</p>
        <table><tbody>{openingHours.map((entry) => <tr key={entry.day}><th>{entry.day.slice(0, 3)}</th><td>{entry.open} to {entry.close}</td></tr>)}</tbody></table>
      </div>
      <div><h2>Getting here</h2><p>Seven minutes on foot from the Palace Pier. The number 7 bus stops right outside.</p></div>
    </div>
    <div className="map-section"><VisitMap /><p className="muted">{address}</p><Link className="button primary" href="https://maps.google.com/?q=Little+Sprig+88+St+James%27s+Street+Brighton" target="_blank" rel="noreferrer">Get directions</Link></div>
  </section>;
}

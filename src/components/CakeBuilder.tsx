"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DayPicker } from "react-day-picker";

const sizes = [
  { label: "6 inch, serves 10, from £45", price: 4500 },
  { label: "8 inch, serves 16, from £65", price: 6500 },
  { label: "Two tier, serves 40, from £160", price: 16000 },
];
const flavours = ["Lemon and elderflower", "Chocolate and orange", "Vanilla and raspberry", "Carrot and walnut", "Something else"];
const finishes = ["Fresh flowers", "Berries", "Plain and simple"];

export function CakeBuilder() {
  const [size, setSize] = useState("");
  const [flavour, setFlavour] = useState("");
  const [finish, setFinish] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const minimum = useMemo(() => {
    const now = new Date();
    const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
    const [year, month, day] = localDate.split("-").map(Number);
    const date = new Date(Date.UTC(year!, month! - 1, day! + 7));
    return date.toISOString().slice(0, 10);
  }, []);
  const chosenSize = sizes.find((item) => item.label === size);
  const minimumDate = new Date(`${minimum}T00:00:00`);
  const selectedDate = date ? new Date(`${date}T00:00:00`) : undefined;
  const displayDate = selectedDate ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(selectedDate) : "";
  const summary = [
    `Size: ${size || "Not chosen"}`, `Flavour: ${flavour || "Not chosen"}`,
    `Finish: ${finish || "Not chosen"}`, `Message on top: ${message || "None"}`,
    `Collection date: ${displayDate || "Not chosen"}`, `Anything we should know: ${notes || "None"}`,
  ].join("\n");
  const enabled = !!(size && flavour && date && date >= minimum);
  const email = process.env.NEXT_PUBLIC_CAKE_EMAIL || "hello@littlesprig.co.uk";
  const mailto = `mailto:${email}?subject=${encodeURIComponent(`Cake enquiry for ${displayDate}`)}&body=${encodeURIComponent(summary)}`;
  async function copyDetails() {
    await navigator.clipboard.writeText(summary);
    toast("Copied. Paste it into an email.");
  }
  return <section className="section container">
    <div className="panel surface-panel">
      <p className="eyebrow">Tell us what you have in mind</p><h2 className="section-title">Build your cake</h2>
      <p>Pick what you like. We will confirm the details and the price by email.</p>
      <div className="form-layout">
        <div className="stack">
          <fieldset><legend className="field-label">Size</legend><div className="radio-line">{sizes.map((item) => <button className="choice" type="button" key={item.label} aria-pressed={size === item.label} onClick={() => setSize(item.label)}>{item.label}</button>)}</div></fieldset>
          <fieldset><legend className="field-label">Flavour</legend><div className="radio-line">{flavours.map((item) => <button className="choice" type="button" key={item} aria-pressed={flavour === item} onClick={() => setFlavour(item)}>{item}{item === "Carrot and walnut" ? " · Contains nuts" : ""}</button>)}</div></fieldset>
          <fieldset><legend className="field-label">Finish</legend><div className="radio-line">{finishes.map((item) => <button className="choice" type="button" key={item} aria-pressed={finish === item} onClick={() => setFinish(item)}>{item}</button>)}</div></fieldset>
          <label className="field"><span>Message on top</span><input maxLength={30} value={message} onChange={(event) => setMessage(event.target.value)} /><small className="muted">Up to 30 letters</small></label>
          <div className="field"><span className="field-label">Collection date</span>
            <button className="button date-trigger" type="button" aria-expanded={calendarOpen} onClick={() => setCalendarOpen(!calendarOpen)}>{displayDate || "Choose a date"}</button>
            {calendarOpen && <div className="calendar-popover" role="dialog" aria-label="Choose a collection date">
              <DayPicker mode="single" selected={selectedDate} disabled={{ before: minimumDate }} onSelect={(day) => {
                if (!day) return;
                setDate(`${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`);
                setCalendarOpen(false);
              }} />
            </div>}
            <small className="muted">Seven days notice please</small>
          </div>
          <label className="field"><span>Anything we should know</span><textarea placeholder="Allergies, colours, a theme" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        </div>
        <aside className="panel lemon-panel sticky-summary">
          <h3>Your cake</h3><p>{size || "Choose a size"}</p><p>{flavour || "Choose a flavour"}</p><p>{finish || "Choose a finish"}</p>
          <p><strong>{chosenSize ? `From £${chosenSize.price / 100}` : "Choose a size"}</strong></p><p>Final price confirmed by email.</p>
          <div className="stack"><button className="button primary" disabled={!enabled} type="button" onClick={() => { window.location.href = mailto; }}>Email us about a cake</button>
            <button className="button" disabled={!enabled} type="button" onClick={() => void copyDetails()}>Copy the details</button></div>
        </aside>
      </div>
    </div>
  </section>;
}

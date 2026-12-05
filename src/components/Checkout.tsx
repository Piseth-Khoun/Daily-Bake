"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useSWR from "swr";
import { z } from "zod";
import { useCart, cartTotal } from "@/lib/cart";
import { money } from "@/lib/menu";
import { Quantity } from "@/components/CartControls";

const schema = z.object({
  name: z.string().trim().min(1, "Please add your name."),
  phone: z.string().trim().regex(/^(?:(?:\+44\s?7\d{3})|(?:\(?07\d{3}\)?))[\s\d]{6,12}$/, "Please check your mobile number."),
  email: z.string().email("Please check your email address.").or(z.literal("")),
  note: z.string().max(200, "Please keep your note under 200 characters."),
  nutsConfirmed: z.literal(true, { error: "Please tick the box so we know you have seen the note about nuts." }),
  website: z.string(),
});
type Fields = z.infer<typeof schema>;
const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((response) => response.json());

export function Checkout() {
  const router = useRouter();
  const lines = useCart((state) => state.lines);
  const clear = useCart((state) => state.clear);
  const removeItem = useCart((state) => state.removeItem);
  const total = cartTotal(lines);
  const { data: slotData } = useSWR("/api/slots", fetcher, { refreshInterval: 30000 });
  const form = useForm<Fields>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", email: "", note: "", website: "" } as Partial<Fields> as Fields });
  const [picked, setPicked] = useState("");
  const [serverError, setServerError] = useState("");
  async function submit(values: Fields) {
    if (!picked) { setServerError("Pick a time to collect."); return; }
    setServerError("");
    const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      ...values, pickupAt: picked, lines: lines.map((line) => ({ itemId: line.itemId, qty: line.qty, options: line.options })),
    }) });
    const result = await response.json();
    if (!response.ok) {
      if (result.code === "stock" && result.itemId) removeItem(result.itemId);
      setServerError(result.error || "Something went wrong. Please try again.");
      return;
    }
    clear();
    router.push(`/order/${result.id}`);
  }
  return <section className="section container">
    <p className="eyebrow">Click and collect</p><h1 className="section-title">Your order</h1>
    {!lines.length ? <div className="panel surface-panel"><p>Nothing here yet. Have a look at the menu.</p><Link className="button primary" href="/menu">See the menu</Link></div> : <form className="form-layout" onSubmit={form.handleSubmit(submit)} noValidate>
      <div className="stack">
        <section className="panel surface-panel"><h2>Items</h2>{lines.map((line) => <div className="cart-line" key={line.key}>
          <div className="row"><strong>{line.name}</strong><span>{money(line.price * line.qty)}</span></div>
          {Object.values(line.options).map((value) => <p className="muted" key={value}>{value}</p>)}
          <Quantity lineKey={line.key} quantity={line.qty} label={line.name} />
        </div>)}</section>
        <section className="panel surface-panel">
          <h2>Pick a time</h2>
          {slotData?.open ? <div className="slot-grid">{slotData.slots?.map((slot: { value: string; label: string; full: boolean }) => <button key={slot.value} className="slot" type="button" aria-pressed={picked === slot.value} disabled={slot.full} onClick={() => setPicked(slot.value)}>{slot.full ? "Full" : slot.label}</button>)}</div>
            : <p className="notice">{slotData?.message || "We are closed right now. Online orders open again at 08:00."}</p>}
          {!picked && <p className="field-error" aria-live="polite">{form.formState.isSubmitted ? "Pick a time to collect." : ""}</p>}
        </section>
        <section className="panel surface-panel stack">
          <h2>Your details</h2>
          <label className="field"><span>Name</span><input autoComplete="name" {...form.register("name")} />{form.formState.errors.name && <span className="field-error">{form.formState.errors.name.message}</span>}</label>
          <label className="field"><span>Mobile number</span><input autoComplete="tel" inputMode="tel" {...form.register("phone")} />{form.formState.errors.phone && <span className="field-error">Please check your mobile number.</span>}</label>
          <label className="field"><span>Email (optional)</span><input type="email" autoComplete="email" {...form.register("email")} />{form.formState.errors.email && <span className="field-error">{form.formState.errors.email.message}</span>}</label>
          <label className="field"><span>Anything we should know</span><textarea maxLength={200} {...form.register("note")} />{form.formState.errors.note && <span className="field-error">{form.formState.errors.note.message}</span>}</label>
          <label className="check-label"><input type="checkbox" {...form.register("nutsConfirmed")} /> <span>I know the kitchen uses nuts, and I will tell the team about any allergies.</span></label>
          {form.formState.errors.nutsConfirmed && <span className="field-error">{form.formState.errors.nutsConfirmed.message}</span>}
          <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" {...form.register("website")} /></label>
        </section>
      </div>
      <aside className="panel lemon-panel sticky-summary stack">
        <h2>Summary</h2><div className="row"><strong>Total</strong><strong>{money(total, true)}</strong></div>
        <p>Pay when you collect, card or cash.</p>
        <p className="muted">We use your name and number only to run your order, and we delete them after thirty days.</p>
        {serverError && <p className="field-error" role="alert">{serverError}</p>}
        <button className="button primary" type="submit" disabled={!slotData?.open || form.formState.isSubmitting}>Place order</button>
      </aside>
    </form>}
  </section>;
}

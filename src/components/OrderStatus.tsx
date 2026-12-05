"use client";

import useSWR from "swr";
import Link from "next/link";

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then(async (response) => {
  if (!response.ok) throw new Error("Order not found");
  return response.json();
});
const steps = ["received", "making", "ready", "collected"];
const labels = ["Received", "Being made", "Ready to collect", "Collected"];

export function OrderStatus({ id }: { id: string }) {
  const { data, error } = useSWR(`/api/orders/${id}`, fetcher, { refreshInterval: 15000 });
  if (error) return <section className="section container"><h1 className="section-title">We cannot find that order.</h1><Link className="button" href="/menu">See the menu</Link></section>;
  if (!data) return <section className="section container" aria-live="polite">Loading your order</section>;
  const current = steps.indexOf(data.status);
  return <section className="section container">
    <p className="eyebrow">A fresh order is on its way</p><h1 className="section-title">Thanks, {data.name}.</h1>
    <p>Order number {data.number}. Pay when you collect.</p><p>Collect at {data.pickupLabel} from the counter on St James&apos;s Street.</p>
    <ol className="status-steps">{labels.map((label, index) => <li className={index <= current ? "current" : ""} key={label}>{label}</li>)}</ol>
    <div className="panel surface-panel"><h2>Your order</h2>{data.items.map((item: { name: string; qty: number; options: Record<string, string>; lineTotal: number }) => <div className="row order-item" key={`${item.name}${JSON.stringify(item.options)}`}><span>{item.qty} × {item.name} {Object.values(item.options).join(" ")}</span><span>{new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(item.lineTotal / 100)}</span></div>)}<hr className="rule" /><div className="row"><strong>Total</strong><strong>{data.totalLabel}</strong></div></div>
    <p className="muted">Keep this page open or bookmark it. It updates by itself.</p>
  </section>;
}

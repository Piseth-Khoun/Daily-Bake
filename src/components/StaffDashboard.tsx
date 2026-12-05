"use client";

import { useState } from "react";
import useSWR from "swr";
import { counterItems } from "@/lib/menu";

const fetcher = async (url: string) => {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Please sign in.");
  return response.json();
};

export function StaffDashboard() {
  const [pin, setPin] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState("");
  const { data: orders, mutate: reloadOrders } = useSWR(signedIn ? "/api/staff/orders" : null, fetcher, { refreshInterval: 10000 });
  const { data: counter, mutate: reloadStock } = useSWR(signedIn ? "/api/counter" : null, fetcher, { refreshInterval: 30000 });

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/staff/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
    if (!response.ok) { setError("That PIN did not match."); return; }
    setError("");
    setSignedIn(true);
  }
  async function updateOrder(id: string, status: string) {
    const response = await fetch(`/api/staff/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (response.ok) await reloadOrders();
  }
  async function updateStock(itemId: string, left: number) {
    await fetch("/api/staff/stock", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId, left }) });
    await reloadStock();
  }

  if (!signedIn) return <section className="section container">
    <p className="eyebrow">Team access</p><h1 className="section-title">Staff sign in</h1>
    <form className="panel surface-panel stack staff-login" onSubmit={login}>
      <label className="field"><span>Team PIN</span><input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(event) => setPin(event.target.value)} required /></label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="button primary" type="submit">Sign in</button>
    </form>
  </section>;

  return <section className="section container">
    <p className="eyebrow">Today at Little Sprig</p><h1 className="section-title">Team board</h1>
    <h2>Incoming orders</h2>
    {!orders?.length && <p className="notice">No open orders right now.</p>}
    <div className="staff-orders">{orders?.map((order: { id: string; number: number; name: string; phone: string; pickupLabel: string; status: string }) => <article className="panel lemon-panel staff-order" key={order.id}>
      <div className="row"><h3>Order {order.number}</h3><span className="status-chip">{order.pickupLabel}</span></div>
      <p>{order.name} · {order.phone}</p>
      <div className="hero-actions">
        {order.status === "received" && <button className="button" type="button" onClick={() => void updateOrder(order.id, "making")}>Start</button>}
        {order.status !== "ready" && order.status !== "collected" && <button className="button primary" type="button" onClick={() => void updateOrder(order.id, "ready")}>Ready</button>}
        {order.status !== "collected" && <button className="button" type="button" onClick={() => void updateOrder(order.id, "collected")}>Collected</button>}
      </div>
    </article>)}</div>
    <h2>Counter stock</h2><div className="staff-orders">{counterItems.filter((item) => item.stock !== null).map((item) => {
      const live = counter?.items?.find((entry: { id: string }) => entry.id === item.id);
      const left = live?.left ?? item.stock ?? 0;
      return <article className="panel surface-panel row stock-row" key={item.id}>
        <div><h3>{item.name}</h3><p>{left} left</p></div>
        <div className="hero-actions"><button className="button small" aria-label={`Remove one ${item.name}`} type="button" onClick={() => void updateStock(item.id, Math.max(0, left - 1))}>Less</button><button className="button small" aria-label={`Add one ${item.name}`} type="button" onClick={() => void updateStock(item.id, left + 1)}>More</button><button className="button small" type="button" onClick={() => void updateStock(item.id, 0)}>Mark as gone</button></div>
      </article>;
    })}</div>
  </section>;
}

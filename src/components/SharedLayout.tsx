"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart, cartCount, cartTotal } from "@/lib/cart";
import { menu, money } from "@/lib/menu";
import { Quantity } from "@/components/CartControls";
import { toast } from "sonner";

const links = [
  ["Today", "/today"], ["Menu", "/menu"], ["Coffee", "/coffee"], ["Cakes", "/cakes"], ["Visit", "/visit"],
];

export function CartProvider() {
  useEffect(() => {
    let active = true;
    async function reconcileCart() {
      await useCart.persist.rehydrate();
      if (!active) return;
      try {
        const response = await fetch("/api/counter", { cache: "no-store" });
        const data = await response.json();
        const before = useCart.getState().lines;
        const available: Record<string, number | null> = Object.fromEntries(menu.map((item) => [item.id, null]));
        for (const item of data.items as { id: string; left: number | null }[]) available[item.id] = item.left;
        useCart.getState().reconcile(available);
        const after = useCart.getState().lines;
        if (before.some((line) => !after.some((next) => next.key === line.key && next.qty === line.qty))) toast("Your order was updated because some items are no longer available.");
      } catch {
        return;
      }
    }
    void reconcileCart();
    return () => { active = false; };
  }, []);
  return null;
}

export function Header() {
  const path = usePathname();
  const lines = useCart((state) => state.lines);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const orderButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  const count = cartCount(lines);
  const total = cartTotal(lines);
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        const target = window.matchMedia("(max-width: 767px)").matches ? mobileButton.current : orderButton.current;
        target?.focus();
      }
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const focusable = () => sheet.current?.querySelectorAll<HTMLElement>("button, a, input, [tabindex]:not([tabindex='-1'])");
    focusable()?.[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); return; }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1]?.focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0]?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  return <>
    <header className="site-header">
      <div className="container header-inner">
        <Link className="wordmark" href="/">little sprig</Link>
        <nav className="main-nav" aria-label="Main navigation">
          {links.map(([label, href]) => <Link className="nav-link" aria-current={path === href ? "page" : undefined} href={href} key={href}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="button small" href="/cakes">Order a cake</Link>
          <button ref={orderButton} className="button primary small" type="button" onClick={() => setOpen(true)}>{count ? `Your order, ${count} ${count === 1 ? "item" : "items"}` : "Your order"}</button>
        </div>
        <button ref={mobileButton} className="button small mobile-menu-trigger" type="button" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>Menu</button>
      </div>
    </header>
    {mobile && <nav className="mobile-menu" aria-label="Mobile navigation">
      <button className="button small" onClick={() => setMobile(false)} type="button">Close</button>
      {links.map(([label, href]) => <Link href={href} key={href} onClick={() => setMobile(false)}>{label}</Link>)}
      <Link href="/cakes" onClick={() => setMobile(false)}>Order a cake</Link>
      <button className="button primary" onClick={() => { setOpen(true); setMobile(false); }} type="button">Your order</button>
    </nav>}
    {open && <div className="sheet-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <aside ref={sheet} className="cart-sheet" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="row"><h2 id="cart-title">Your order</h2><button className="button small" type="button" onClick={() => setOpen(false)}>Close</button></div>
        {lines.length ? <div className="stack">
          {lines.map((line) => <div className="cart-line" key={line.key}>
            <div className="row"><strong>{line.name}</strong><span>{money(line.price * line.qty)}</span></div>
            {Object.values(line.options).map((value) => <p className="muted" key={value}>{value}</p>)}
            <Quantity lineKey={line.key} quantity={line.qty} label={line.name} />
          </div>)}
          <div className="row"><strong>Total</strong><strong>{money(total, true)}</strong></div>
          <Link className="button primary" href="/order" onClick={() => setOpen(false)}>Check out</Link>
          <button className="button" type="button" onClick={() => setOpen(false)}>Keep browsing</button>
        </div> : <p>Nothing here yet. Have a look at the menu.</p>}
      </aside>
    </div>}
    {path !== "/order" && <div className="mobile-bar">
      {count ? <button className="button primary" onClick={() => setOpen(true)} type="button">Your order, {count} {count === 1 ? "item" : "items"} · {money(total, true)}</button>
        : <Link className="button primary" href="/cakes">Order a cake</Link>}
    </div>}
  </>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-row"><div><Link className="wordmark" href="/">little sprig</Link><p className="muted">Come hungry, leave a little bit greener.</p></div>
        <nav className="footer-links" aria-label="Footer navigation"><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:hello@littlesprig.co.uk">Email</a><Link href="/allergens">Allergen guide</Link><Link href="/privacy">Privacy</Link></nav></div>
      <hr className="rule" /><p className="muted">Little Sprig Ltd, registered in England and Wales.</p>
    </div>
  </footer>;
}

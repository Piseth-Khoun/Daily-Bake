import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";

export const metadata: Metadata = {
  title: "Your order | Little Sprig",
  description: "Choose a pickup time and place your Little Sprig order.",
  robots: { index: false, follow: false },
  openGraph: { title: "Your order | Little Sprig", description: "Choose a pickup time and place your Little Sprig order." },
};

export default function OrderPage() { return <Checkout />; }

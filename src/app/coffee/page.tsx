import type { Metadata } from "next";
import { CoffeeContent } from "@/components/CoffeeContent";

export const metadata: Metadata = {
  title: "Coffee | Little Sprig",
  description: "Small Batch coffee, oat milk and bright drinks in Kemptown.",
  openGraph: { title: "Coffee | Little Sprig", description: "Small Batch coffee, oat milk and bright drinks in Kemptown." },
};

export default function CoffeePage() { return <CoffeeContent />; }

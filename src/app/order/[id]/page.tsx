import type { Metadata } from "next";
import { OrderStatus } from "@/components/OrderStatus";

export const metadata: Metadata = {
  title: "Order status | Little Sprig",
  description: "Follow your Little Sprig order as it is prepared.",
  robots: { index: false, follow: false },
  openGraph: { title: "Order status | Little Sprig", description: "Follow your Little Sprig order as it is prepared." },
};

export default async function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderStatus id={id} />;
}

import type { Metadata } from "next";
import { StaffDashboard } from "@/components/StaffDashboard";

export const metadata: Metadata = {
  title: "Staff | Little Sprig",
  description: "Private Little Sprig team order and counter board.",
  robots: { index: false, follow: false },
  openGraph: { title: "Staff | Little Sprig", description: "Private Little Sprig team order and counter board." },
};

export default function StaffPage() { return <StaffDashboard />; }

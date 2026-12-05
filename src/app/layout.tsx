import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { CartProvider, Footer, Header } from "@/components/SharedLayout";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], weight: ["400", "600", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://littlesprig.co.uk"),
  title: "Little Sprig | Plant based café and bakery in Kemptown, Brighton",
  description: "Pancakes, proper coffee and cakes baked every morning on St James's Street in Brighton.",
  openGraph: {
    title: "Little Sprig | Plant based café and bakery in Kemptown, Brighton",
    description: "Pancakes, proper coffee and cakes baked every morning on St James's Street in Brighton.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={hanken.variable} data-scroll-behavior="smooth">
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <CartProvider />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Toaster position="bottom-center" toastOptions={{ style: { background: "var(--lemon)", color: "var(--ink)", border: "0", borderRadius: "28px", boxShadow: "none" } }} />
    </body>
  </html>;
}

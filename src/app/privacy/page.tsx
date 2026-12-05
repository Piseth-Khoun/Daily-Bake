import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy | Little Sprig",
  description: "How Little Sprig uses information you share with us.",
  openGraph: { title: "Privacy | Little Sprig", description: "How Little Sprig uses information you share with us." },
};

export default function PrivacyPage() {
  return <section className="section container">
    <p className="eyebrow">Your information</p><h1 className="section-title">Privacy</h1>
    <p>We use the details you share to prepare your order and contact you about collection. Order details are deleted after thirty days. We do not sell personal information.</p>
    <p>For a cake enquiry, your message goes to our team by email. You can contact us at hello@littlesprig.co.uk with any privacy question.</p>
  </section>;
}

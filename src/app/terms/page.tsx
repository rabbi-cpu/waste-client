import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the terms and conditions that govern your use of the EcoCollect waste collection and recycling platform.",
};

const SECTIONS: LegalSection[] = [
  {
    heading: "Acceptance of these terms",
    paragraphs: [
      "Welcome to EcoCollect. By creating an account, accessing our website or using our waste collection and recycling services, you agree to be bound by these Terms & Conditions and our Privacy Policy.",
      "If you are using EcoCollect on behalf of a business or other organization, you confirm that you have authority to accept these terms on its behalf.",
    ],
  },
  {
    heading: "Accounts and eligibility",
    paragraphs: [
      "You must provide accurate, current and complete information when registering and keep it up to date. Public registration creates a Customer account. Operator and Administrator accounts are provisioned only by authorized EcoCollect personnel.",
      "You are responsible for keeping your login credentials confidential and for all activity that occurs under your account. Notify us immediately if you believe your account has been compromised.",
    ],
  },
  {
    heading: "Collection services",
    paragraphs: [
      "EcoCollect coordinates scheduled waste collection and recycling services through its own teams and vetted partners. Collection windows are estimates and may be affected by weather, traffic, route changes, holidays or events outside our reasonable control.",
      "You agree to present acceptable materials in the manner described in our waste category guidance. We may decline to collect or may charge additional handling fees for materials that are contaminated, improperly prepared, hazardous without prior arrangement or not permitted by law.",
    ],
  },
  {
    heading: "Pricing, payments and buy-back rewards",
    paragraphs: [
      "Service fees and buy-back rates are displayed on the platform and may be updated from time to time. Applicable charges are shown before you confirm a booking or payment.",
      "Buy-back rewards apply only to qualifying materials that are accepted, properly sorted and successfully processed. Rates depend on material type, quality and market conditions. Rewards are not guaranteed for contaminated or non-qualifying items.",
      "Unless stated otherwise, fees are exclusive of applicable taxes, which you are responsible for paying.",
    ],
  },
  {
    heading: "Acceptable use",
    paragraphs: [
      "You agree to use EcoCollect lawfully and respectfully. You must not:",
    ],
    bullets: [
      "Submit false, misleading or fraudulent information or bookings.",
      "Place prohibited, explosive, medical, radioactive or otherwise unlawful materials in any collection.",
      "Attempt to access another user's account or interfere with the security, availability or integrity of the platform.",
      "Use automated tools to scrape, overload or reverse engineer the service without our written permission.",
      "Resell or misrepresent EcoCollect services without authorization.",
    ],
  },
  {
    heading: "Cancellations and missed pickups",
    paragraphs: [
      "You may reschedule or cancel a pickup in accordance with the window shown when you book. Cancellations made after a collection crew has been dispatched may incur a fee.",
      "If you miss a pickup because materials were not accessible or did not match your booking, we may attempt a second collection subject to availability and an additional fee.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      "The EcoCollect name, logo, website design, content and software are owned by EcoCollect or its licensors and are protected by applicable intellectual property laws. You receive a limited, non-exclusive, non-transferable right to use the platform for your personal or internal business purposes.",
      "You may not copy, modify, distribute or create derivative works from any part of the platform without our prior written consent.",
    ],
  },
  {
    heading: "Disclaimers and limitation of liability",
    paragraphs: [
      "EcoCollect provides the platform and services on an \"as available\" basis. While we work hard to keep everything reliable and accurate, we do not warrant that the platform will be uninterrupted, error-free or free of harmful components.",
      "To the fullest extent permitted by law, EcoCollect is not liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, data or goodwill. Our total liability for any claim relating to the services is limited to the greater of the amount you paid us for the affected service in the three months before the claim or one hundred US dollars.",
    ],
  },
  {
    heading: "Changes to these terms",
    paragraphs: [
      "We may revise these Terms & Conditions from time to time. Updated terms will be posted on this page with a new \"Last updated\" date. If changes are material, we will provide reasonable advance notice by email or through the platform. Continued use of EcoCollect after changes take effect means you accept the revised terms.",
    ],
  },
  {
    heading: "Governing law and contact",
    paragraphs: [
      "These terms are governed by the laws of the State of Oregon, without regard to conflict of law principles. Any dispute shall be brought exclusively in the state or federal courts located in Multnomah County, Oregon.",
      "Questions about these terms can be sent to legal@ecocollect.com or mailed to EcoCollect, 128 Greenway Avenue, Suite 400, Portland, OR 97205.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      description="Please read these terms carefully. They explain the rules for using your EcoCollect account and our collection and recycling services."
      lastUpdated="December 2026"
      sections={SECTIONS}
    />
  );
}

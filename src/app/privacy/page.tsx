import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how EcoCollect collects, uses, stores and protects your personal information.",
};

const SECTIONS: LegalSection[] = [
  {
    heading: "Information we collect",
    paragraphs: [
      "When you create an EcoCollect account or use our services, we collect the information you choose to share with us, along with limited technical data needed to keep the platform secure and reliable.",
    ],
    bullets: [
      "Account details such as your full name, email address, phone number and password (stored only as a secure hash).",
      "Profile details you add later, such as a profile photo, and pickup information like service addresses and preferred collection windows.",
      "Usage information such as pages visited, device type, browser and approximate location, collected to improve the service.",
      "Communications you send us, including support requests and feedback.",
    ],
  },
  {
    heading: "How we use your information",
    paragraphs: [
      "We use your information only for legitimate business purposes connected to operating and improving EcoCollect.",
    ],
    bullets: [
      "To create and secure your account and sign you in using email or Google.",
      "To schedule, coordinate and confirm waste collection services.",
      "To process payments and buy-back rewards for qualifying recyclable materials.",
      "To send essential service messages, pickup reminders and, where permitted, optional updates you can opt out of at any time.",
      "To detect fraud, prevent abuse and maintain the security of our systems.",
      "To understand how our services are used so we can improve them.",
    ],
  },
  {
    heading: "Sharing and service providers",
    paragraphs: [
      "We do not sell your personal information. We share it only with trusted providers who help us operate EcoCollect and only to the extent needed to deliver the service.",
    ],
    bullets: [
      "Authentication providers such as Better Auth and Google Sign-In, to securely verify your identity.",
      "Hosting, database and infrastructure providers that store data on our behalf under appropriate safeguards.",
      "Collection operators and certified recycling partners, who receive only the details needed to complete your pickup.",
      "Payment processors, when you make a payment or receive a buy-back reward.",
      "Authorities where required by law or to protect the rights, safety and property of EcoCollect, our customers or the public.",
    ],
  },
  {
    heading: "Data retention and security",
    paragraphs: [
      "We keep your personal information for as long as your account is active or as needed to provide services, resolve disputes, meet legal obligations and enforce our agreements. When information is no longer needed, we delete or anonymize it.",
      "We use industry-standard safeguards including encrypted connections, hashed passwords, short-lived API tokens and role-based access controls. No method of transmission or storage is completely secure, so please choose a strong, unique password and keep your sign-in details private.",
    ],
  },
  {
    heading: "Cookies and similar technologies",
    paragraphs: [
      "EcoCollect uses essential cookies and local storage to keep you signed in, remember your preferences and protect against fraudulent activity. We may also use privacy-friendly analytics to understand aggregate usage patterns.",
      "You can clear cookies or block them in your browser settings, but some features — including signing in and scheduling pickups — may not work without essential cookies.",
    ],
  },
  {
    heading: "Your rights and choices",
    paragraphs: [
      "Depending on where you live, you may have the right to access, correct, export or delete the personal information we hold about you, and to object to or restrict certain processing.",
    ],
    bullets: [
      "You can review your account details at any time from your profile.",
      "You can opt out of non-essential emails using the unsubscribe link in those messages.",
      "To request a copy of your data or ask us to delete your account, contact us using the details below. We may need to verify your identity before acting on a request.",
    ],
  },
  {
    heading: "Children's privacy",
    paragraphs: [
      "EcoCollect is intended for households and businesses and is not directed to children under 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us and we will take appropriate steps to remove it.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes in our services or legal requirements. When we make material changes, we will notify you by email or through a clear notice on the platform before the changes take effect.",
      "The \"Last updated\" date at the top of this page shows when this policy was most recently revised.",
    ],
  },
  {
    heading: "Contact us",
    paragraphs: [
      "If you have questions about this Privacy Policy or how your information is handled, contact our privacy team at privacy@ecocollect.com or write to us at 128 Greenway Avenue, Suite 400, Portland, OR 97205.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="Your trust matters. This policy explains what information EcoCollect collects, how we use it and the choices you have."
      lastUpdated="December 2026"
      sections={SECTIONS}
    />
  );
}

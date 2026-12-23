export interface NavItem {
  label: string;
  href: string;
}

/**
 * Central place for brand, navigation, contact and social details used across
 * the site chrome. Update these values when real accounts are provisioned.
 */
export const siteConfig = {
  name: "EcoCollect",
  tagline: "Smart Waste Collection & Recycling",
  description:
    "EcoCollect connects homes and businesses with reliable, transparent waste pickup and recycling — making it easy to schedule collections, track pickups, and see your environmental impact.",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Categories", href: "/waste-categories" },
  ] satisfies NavItem[],
  footerQuickLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Waste Categories", href: "/waste-categories" },
    { label: "Login", href: "/login" },
    { label: "Create Account", href: "/register" },
  ] satisfies NavItem[],
  footerCategoryLinks: [
    { label: "Recyclables", href: "/waste-categories?category=Recyclables" },
    { label: "Organic Waste", href: "/waste-categories?category=Organic" },
    { label: "E-Waste", href: "/waste-categories?category=E-Waste" },
    { label: "Hazardous Waste", href: "/waste-categories?category=Hazardous" },
    { label: "General Waste", href: "/waste-categories?category=General" },
  ] satisfies NavItem[],
  contact: {
    email: "hello@ecocollect.com",
    supportEmail: "support@ecocollect.com",
    phoneDisplay: "+1 (800) 555-0199",
    phoneHref: "tel:+18005550199",
    addressLine1: "128 Greenway Avenue, Suite 400",
    addressLine2: "Portland, OR 97205",
    hours: "Mon – Sat · 8:00 AM – 6:00 PM",
  },
  socials: [
    { name: "X", href: "https://x.com/ecocollect" },
    { name: "Facebook", href: "https://www.facebook.com/ecocollect" },
    { name: "Instagram", href: "https://www.instagram.com/ecocollect" },
    { name: "LinkedIn", href: "https://www.linkedin.com/company/ecocollect" },
  ],
} as const;

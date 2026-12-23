import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Container } from "@/components/layout/Container";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XLogoIcon,
} from "@/components/shared/SocialIcons";
import { siteConfig } from "@/lib/site";

const socialIconMap = {
  X: XLogoIcon,
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  LinkedIn: LinkedInIcon,
} as const;

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-[#04251c] text-emerald-50/75">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-light opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-80 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-lime-400/10 blur-3xl"
      />

      <Container className="relative">
        <div className="grid gap-10 py-14 lg:grid-cols-[1.45fr_0.75fr_0.95fr_1.05fr] lg:gap-8 lg:py-16">
          {/* Brand + description + socials */}
          <div className="max-w-sm">
            <BrandLogo variant="light" />
            <p className="mt-5 text-sm leading-6 text-emerald-50/70">
              {siteConfig.description}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {siteConfig.socials.map((social) => {
                const Icon = socialIconMap[social.name];
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`EcoCollect on ${social.name}`}
                    className="grid size-9 place-items-center rounded-lg bg-white/5 text-emerald-100 ring-1 ring-white/10 transition-colors hover:bg-emerald-500 hover:text-white hover:ring-emerald-400"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3">
              {siteConfig.footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-emerald-50/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Waste categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Waste Categories
            </h3>
            <ul className="mt-5 space-y-3">
              {siteConfig.footerCategoryLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-emerald-50/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Get in Touch
            </h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-xs uppercase tracking-wide text-emerald-200/50">
                    Email
                  </span>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-emerald-50/80 transition-colors hover:text-white"
                  >
                    {siteConfig.contact.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-xs uppercase tracking-wide text-emerald-200/50">
                    Phone
                  </span>
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="text-emerald-50/80 transition-colors hover:text-white"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-xs uppercase tracking-wide text-emerald-200/50">
                    Office
                  </span>
                  <span className="block text-emerald-50/80">
                    {siteConfig.contact.addressLine1}
                  </span>
                  <span className="block text-emerald-50/80">
                    {siteConfig.contact.addressLine2}
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-xs uppercase tracking-wide text-emerald-200/50">
                    Support Hours
                  </span>
                  <span className="text-emerald-50/80">
                    {siteConfig.contact.hours}
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-emerald-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 EcoCollect. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

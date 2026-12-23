import { FileText, Mail } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PageHero } from "@/components/layout/PageHero";
import { siteConfig } from "@/lib/site";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Shared long-form layout for the Privacy Policy and Terms pages. */
export function LegalPage({
  eyebrow,
  title,
  description,
  lastUpdated,
  sections,
}: LegalPageProps) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[230px_1fr]">
            {/* Table of contents */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
                <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <FileText className="size-3.5" aria-hidden="true" />
                  On this page
                </p>
                <nav aria-label="Document sections" className="mt-3.5 space-y-1">
                  {sections.map((section, index) => (
                    <a
                      key={section.heading}
                      href={`#${slugify(section.heading)}`}
                      className="flex items-baseline gap-2 rounded-lg px-2.5 py-1.5 text-xs leading-5 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <span className="w-5 shrink-0 font-mono text-[0.65rem] text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.heading}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Document body */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10">
                  Last updated: {lastUpdated}
                </span>
                <span className="text-xs text-slate-500">
                  {sections.length} sections
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {sections.map((section, index) => {
                  const id = slugify(section.heading);
                  return (
                    <section
                      key={section.heading}
                      id={id}
                      className="scroll-mt-24 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-7"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/10">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                          {section.heading}
                        </h2>
                      </div>

                      {section.paragraphs && section.paragraphs.length > 0 && (
                        <div className="mt-4 space-y-3.5 text-sm leading-7 text-slate-600">
                          {section.paragraphs.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                        </div>
                      )}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="mt-4 space-y-2.5">
                          {section.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-sm leading-6 text-slate-600"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emerald-500"
                              />
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  );
                })}
              </div>

              {/* Contact callout */}
              <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 p-6 text-white shadow-lg shadow-emerald-900/10 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-lime-200 ring-1 ring-white/15">
                    <Mail className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Questions about this document?</p>
                    <p className="mt-1 text-xs leading-5 text-emerald-50/75">
                      Our team is happy to explain anything in plain language.
                    </p>
                  </div>
                </div>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-white px-4 text-xs font-semibold text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

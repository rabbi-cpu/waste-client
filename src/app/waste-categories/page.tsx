import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryExplorer, CategoriesSkeleton } from "@/components/categories/CategoryExplorer";
import { PageHero } from "@/components/layout/PageHero";
import { CtaBanner } from "@/components/shared/CtaBanner";

export const metadata: Metadata = {
  title: "Waste Categories",
  description:
    "Browse the waste categories EcoCollect collects, see examples and current buy-back rates, and check the service areas we cover.",
};

export default function WasteCategoriesPage() {
  return (
    <>
      <PageHero
        eyebrow="What we collect"
        title={
          <>
            Know what goes where — and what it&apos;s{" "}
            <span className="text-gradient-emerald">worth</span>
          </>
        }
        description="Explore accepted materials, typical examples and transparent buy-back rates. Then check whether your neighborhood is inside our service areas."
      />

      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoryExplorer />
      </Suspense>

      <CtaBanner
        title="Have recyclables ready to go?"
        description="Create your free account to get started with EcoCollect. Online pickup scheduling is now live for customers in our service areas."
        primaryLabel="Create free account"
        secondaryLabel="Request a pickup"
        secondaryHref="/services"
      />
    </>
  );
}

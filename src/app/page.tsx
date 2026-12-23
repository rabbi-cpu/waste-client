import { Hero } from "@/components/home/Hero";
import {
  DynamicCategories,
  FaqSection,
  HowItWorks,
  RecyclingAwareness,
  ServiceAreas,
  TrustStats,
  WhyChooseUs,
} from "@/components/home/HomeSections";
import { CtaBanner } from "@/components/shared/CtaBanner";

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <Hero />
      <TrustStats />
      {/* 2. Dynamic waste categories (live catalog) */}
      <DynamicCategories />
      {/* 3. Why choose us */}
      <WhyChooseUs />
      {/* 4. How it works — five-step workflow */}
      <HowItWorks />
      {/* 5. Recycling awareness */}
      <RecyclingAwareness />
      {/* 6. Active service areas (live) */}
      <ServiceAreas />
      {/* 7. FAQ + CTA banner */}
      <FaqSection />
      <CtaBanner
        title="Ready to waste less and recycle more?"
        description="Create your free EcoCollect account, schedule a pickup in your neighborhood and follow every kilogram from doorstep to recycling partner."
        primaryLabel="Request your first pickup"
        primaryHref="/register"
        secondaryLabel="Explore categories"
        secondaryHref="/waste-categories"
      />
    </>
  );
}

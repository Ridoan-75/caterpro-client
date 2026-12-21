import { Hero } from "@/components/home/hero";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { HowItWorks } from "@/components/home/how-it-works";
import { CategoriesSection } from "@/components/home/categories-section";
import { WhyChoose } from "@/components/home/why-choose";
import { Testimonials } from "@/components/home/testimonials";
import { PartnerCta } from "@/components/home/partner-cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <CategoriesSection />
      <WhyChoose />
      <Testimonials />
      <PartnerCta />
    </>
  );
}

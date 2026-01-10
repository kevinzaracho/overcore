/**
 * Landing Page Component
 * 
 * Composes all widgets to create the main landing page.
 */

import { Box } from "@mantine/core";
import {
  Header,
  Footer,
  HeroSection,
  FeaturesSection,
  AudienceSection,
  TechStackSection,
  CTASection,
} from "@/widgets";
import { Playground } from "@/features";
import { useTemplateContext } from "@/application/providers";

export function LandingPage() {
  const { templates, activeTemplateId, onTemplateChange } = useTemplateContext();

  return (
    <Box>
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <Playground
          templates={templates}
          activeTemplateId={activeTemplateId}
          onTemplateChange={onTemplateChange}
        />
        <AudienceSection />
        <TechStackSection />
        <CTASection />
      </main>
      <Footer />
    </Box>
  );
}

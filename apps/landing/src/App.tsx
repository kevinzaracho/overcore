import { MantineProvider } from "@mantine/core";
import { Header } from "./components/Header";
import { Hero } from "./sections/Hero";
import { Features } from "./sections/Features";
import { ComponentShowcase } from "./sections/ComponentShowcase";
import { Audience } from "./sections/Audience";
import { TechStack } from "./sections/TechStack";
import { CTA } from "./sections/CTA";
import { Footer } from "./components/Footer";

export function App() {
  return (
    <MantineProvider defaultColorScheme="auto">
      <Header />
      <main>
        <Hero />
        <Features />
        <ComponentShowcase />
        <Audience />
        <TechStack />
        <CTA />
      </main>
      <Footer />
    </MantineProvider>
  );
}

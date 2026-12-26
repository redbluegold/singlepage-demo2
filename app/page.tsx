import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PrincipalsDesk from "@/components/PrincipalsDesk";
import MilestonesGallery from "@/components/MilestonesGallery";
import CareerTimeline from "@/components/CareerTimeline";
import ContactFooter from "@/components/ContactFooter";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <PrincipalsDesk />
        <MilestonesGallery />
        <CareerTimeline />
      </main>
      <ContactFooter />
    </>
  );
}

import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import CakeSection from "@/components/cake/CakeSection";
import Ingredients from "@/components/Ingredients";
import Meaning from "@/components/Meaning";
import Story from "@/components/Story";
import Order from "@/components/Order";
import CareersBand from "@/components/CareersBand";
import Footer from "@/components/Footer";
import MobileBar from "@/components/MobileBar";
import SmoothScroll from "@/components/motion/SmoothScroll";

export default function Home() {
  return (
    <SmoothScroll>
      <a
        href="#menu"
        className="fixed left-4 top-3 z-[60] -translate-y-20 bg-cocoa px-4 py-3 text-[15px] font-semibold text-cream focus:translate-y-0"
      >
        Skip to the menu
      </a>
      <Nav />
      <main>
        <Hero />
        <Menu />
        <CakeSection />
        <Ingredients />
        <Meaning />
        <Story />
        <Order />
        <CareersBand />
      </main>
      <Footer />
      <MobileBar />
    </SmoothScroll>
  );
}

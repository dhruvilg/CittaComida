import SmoothScroll from "@/components/motion/SmoothScroll";
import CineNav from "@/components/cine/CineNav";
import Intro from "@/components/cine/Intro";
import FlingPit from "@/components/cine/FlingPit";
import Reel from "@/components/cine/Reel";
import BuildBox from "@/components/cine/BuildBox";
import Inside from "@/components/cine/Inside";
import FilmStrip from "@/components/cine/FilmStrip";
import FullMenu from "@/components/cine/FullMenu";
import Finale from "@/components/cine/Finale";
import CocoaDust from "@/components/cine/CocoaDust";
import Curtain from "@/components/cine/Curtain";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="bg-cream">
        <a href="#build" className="fixed left-4 top-3 z-[60] -translate-y-20 bg-cocoa px-4 py-3 text-[15px] font-semibold text-cream focus:translate-y-0">
          Skip to building your box
        </a>
        <CineNav />
        <main>
          <Intro />
          <FlingPit />
          <Reel />
          <BuildBox />
          <Inside />
          <FilmStrip />
          <FullMenu />
          <Finale />
        </main>
        <Footer />
        <CocoaDust />
        <Curtain />
      </div>
    </SmoothScroll>
  );
}

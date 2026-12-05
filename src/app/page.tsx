import fs from "node:fs";
import path from "node:path";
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
import ScrubFilm, { type FilmManifest } from "@/components/cine/ScrubFilm";
import Footer from "@/components/Footer";

/** the scroll-played ganache film appears once its frames are in public/film/ganache */
function filmManifest(): FilmManifest | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/film/ganache/manifest.json"), "utf8"));
  } catch {
    return null;
  }
}

export default function Home() {
  const film = filmManifest();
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
          {film && <ScrubFilm base="/film/ganache" film={film} />}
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

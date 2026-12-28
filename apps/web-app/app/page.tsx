import Nav from "@/components/Nav";
import ChatPanel from "@/components/ChatPanel";
import Loader from "@/components/site/Loader";
import Hero from "@/components/site/Hero";
import TechBelt from "@/components/site/TechBelt";
import Projects from "@/components/site/Projects";
import Experience from "@/components/site/Experience";
import Skills from "@/components/site/Skills";
import Contact from "@/components/site/Contact";
import SiteEffects from "@/components/site/SiteEffects";

// Server component: the static sections (belt, experience, skills) ship as plain HTML;
// only the interactive pieces are client components.
export default function Home() {
  return (
    <>
      <Loader />
      <div className="progress-bar" id="pbar" aria-hidden="true" />
      <Nav />
      <main className="relative">
        <Hero />
        <TechBelt />
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <ChatPanel />
      {/* last, so every section above is in the DOM when its effects attach */}
      <SiteEffects />
    </>
  );
}

import React, { useState, useEffect } from "react";
import NavBar from "./components/NavBar";
import Homepage from "./components/Homepage";
import TeamPage from "./components/TeamPage";
import ProjectPage from "./components/ProjectPage";
import PortfolioPage from "./components/PortfolioPage";
import Footer from "./components/Footer";

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [scrollY, setScrollY] = useState(0);

  // Monitor pops of browser navigation state
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Monitor scroll for premium fixed header behaviors
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Structural route updater
  const navigate = (path: string, hash?: string) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);

    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  // Route extraction
  const isProjectRoute = currentPath.startsWith("/portfolio/");
  const projectId = isProjectRoute ? currentPath.split("/portfolio/")[1] : "";
  const isTeamRoute = currentPath === "/about/team";
  const isPortfolioRoute = currentPath === "/portfolio";

  // Calculate dynamic styling theme for Navbar overlay
  // If home page ("/") and scrolled less than viewport height, use light text on transparent (isDarkTheme = true)
  // Otherwise, use dark text (isDarkTheme = false)
  const isHome = currentPath === "/";
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight : 800;
  
  // A navbar is "overlay mode" (white text) ONLY if we are at home page and scrolled less than 85% of screen
  const isNavbarWhiteText = isHome && scrollY < viewportHeight * 0.85;

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-between selection:bg-neutral-800 selection:text-[#FAF7F2]">
      {/* Scroll indicator bar at top (Luxury track) */}
      <div 
        className="fixed top-0 left-0 h-[2.5px] bg-[#B59F7E] z-50 transition-all duration-100 ease-out" 
        style={{ 
          width: `${
            typeof document !== "undefined" 
              ? (scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100 
              : 0
          }%` 
        }}
      />

      {/* Persistent navbar sticking with premium transition effect */}
      <div 
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isHome && scrollY > 50 
            ? "sticky-nav animate-slide-up" 
            : ""
        }`}
      >
        <div className={`transition-all duration-500 ${
          !isNavbarWhiteText 
            ? "bg-[#FAF7F2]/95 backdrop-blur-md shadow-[0_1px_15px_-4px_rgba(0,0,0,0.03)] border-b border-stone-200/40 py-1" 
            : "py-0"
        }`}>
          <NavBar 
            currentPath={currentPath} 
            navigate={navigate} 
            isDarkTheme={isNavbarWhiteText} 
          />
        </div>
      </div>

      {/* Main Page Content Body */}
      <main className="flex-grow">
        {isTeamRoute ? (
          <TeamPage navigate={navigate} />
        ) : isProjectRoute ? (
          <ProjectPage projectId={projectId} navigate={navigate} />
        ) : isPortfolioRoute ? (
          <PortfolioPage navigate={navigate} />
        ) : (
          <Homepage navigate={navigate} />
        )}
      </main>

      {/* Persistent cinematic footer */}
      <Footer />
    </div>
  );
}

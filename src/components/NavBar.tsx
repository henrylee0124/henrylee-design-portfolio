import React, { useState } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { PROJECTS } from "../data";
import { Project } from "../types";

interface NavBarProps {
  currentPath: string;
  navigate: (path: string, hash?: string) => void;
  isDarkTheme?: boolean; // If true, forces white text on transparent. If false, dark gray text on white.
}

export default function NavBar({ currentPath, navigate, isDarkTheme = true }: NavBarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Project[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    // Simulate slight luxury-app loading transition
    setTimeout(() => {
      const filtered = PROJECTS.filter(
        (p) =>
          p.title.toLowerCase().includes(query.toLowerCase()) ||
          p.subtitle.toLowerCase().includes(query.toLowerCase()) ||
          p.specs.some((spec) => spec.value.toLowerCase().includes(query.toLowerCase()))
      );
      setSearchResults(filtered);
      setIsSearching(false);
    }, 300);
  };

  const handleNavClick = (sectionId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (currentPath === "/") {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/", sectionId);
    }
  };

  const textClass = isDarkTheme
    ? "text-white hover:text-neutral-300"
    : "text-neutral-900 hover:text-neutral-500";
  const borderClass = isDarkTheme ? "border-white/20" : "border-neutral-200";

  return (
    <>
      <header
        id="global-header"
        className={`relative w-full z-40 transition-colors duration-500 bg-transparent`}
      >
        <div className="max-w-[1700px] mx-auto px-6 py-6 md:py-8 flex flex-col md:flex-row items-center justify-between text-center md:text-left gap-4 md:gap-0">
          {/* Left Navigation */}
          <nav className="flex items-center gap-8 text-[11px] font-mono tracking-[0.25em] uppercase order-2 md:order-1">
            <a
              href="#about"
              onClick={(e) => handleNavClick("about-section", e)}
              className={`${textClass} transition-colors duration-300`}
            >
              ABOUT
            </a>
            <a
              href="/portfolio"
              onClick={(e) => {
                e.preventDefault();
                navigate("/portfolio");
              }}
              className={`${textClass} transition-colors duration-300`}
            >
              PORTFOLIO
            </a>
          </nav>

          {/* Center Brand Identity (Dieter Vander Velpen) */}
          <div className="flex flex-col items-center order-1 md:order-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
              className="group flex flex-col items-center"
            >
              <h1
                className={`text-base md:text-xl font-serif tracking-[0.28em] font-medium leading-none ${textClass} transition-colors duration-300`}
              >
                HENRY LEE DESIGN
              </h1>
              <span
                className={`text-[8px] md:text-[9px] font-mono tracking-[0.4em] uppercase mt-2.5 opacity-90 transition-all duration-300 ${isDarkTheme ? "text-neutral-300" : "text-neutral-500"}`}
              >
                ARCHITECTURE & INTERIOR
              </span>
            </a>
          </div>

          {/* Right Navigation */}
          <nav className="flex items-center gap-8 text-[11px] font-mono tracking-[0.25em] uppercase order-3">
            <a
              href="#process"
              onClick={(e) => handleNavClick("process-section", e)}
              className={`${textClass} hidden lg:inline-block transition-colors duration-300`}
            >
              PROCESS
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNavClick("footer-section", e)}
              className={`${textClass} transition-colors duration-300`}
            >
              CONTACT
            </a>
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search architecture projects"
              className={`${textClass} flex items-center justify-center p-1 transition-colors duration-300 focus:outline-none`}
            >
              <Search className="w-4 h-4 stroke-[1.5]" />
            </button>
          </nav>
        </div>
      </header>

      {/* MINIMALIST LUXURY SEARCH OVERLAY */}
      {isSearchOpen && (
        <div id="search-overlay" className="fixed inset-0 z-50 bg-[#FAF7F2]/98 backdrop-blur-md flex flex-col pt-32 px-6 animate-fade-in">
          <button
            onClick={() => {
              setIsSearchOpen(false);
              setSearchQuery("");
              setSearchResults([]);
            }}
            className="absolute top-8 right-8 text-neutral-900 p-2 hover:opacity-60 transition-opacity focus:outline-none"
            aria-label="Close search"
          >
            <X className="w-6 h-6 stroke-[1.2]" />
          </button>

          <div className="max-w-3xl mx-auto w-full">
            <div className={`border-b ${borderClass} pb-4 flex items-center gap-4`}>
              <Search className="w-5 h-5 text-neutral-400 stroke-[1.5]" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="SEARCH PORTFOLIO, LOCATIONS, MATERIALS..."
                className="w-full bg-transparent border-none text-xl font-serif text-neutral-900 tracking-wider focus:outline-none placeholder-neutral-300 uppercase"
                autoFocus
              />
              {isSearching && <Loader2 className="w-5 h-5 animate-spin text-neutral-400" />}
            </div>

            {/* Results Grid */}
            <div className="mt-12 overflow-y-auto max-h-[60vh] pr-2">
              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-12">
                  {searchResults.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                        setSearchResults([]);
                        navigate(`/portfolio/${project.id}`);
                      }}
                      className="group cursor-pointer block"
                    >
                      <div className="aspect-[16:10] overflow-hidden bg-neutral-100">
                        <img
                          src={project.heroImage}
                          alt={project.title}
                          className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-all duration-700"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <h4 className="mt-3 font-serif text-sm tracking-widest text-neutral-900 uppercase">
                        {project.title}
                      </h4>
                      <p className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase mt-1">
                        {project.specs.find((s) => s.label === "LOCATION")?.value || ""}
                      </p>
                    </div>
                  ))}
                </div>
              ) : searchQuery.trim() ? (
                <div className="text-center py-16">
                  <p className="font-serif text-base text-neutral-400 uppercase tracking-widest">
                    No residential or hospitality designs found matching "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="py-8">
                  <h5 className="font-mono text-[10px] tracking-[0.3em] text-neutral-400 uppercase mb-4">
                    SUGGESTED EXPLORATIONS
                  </h5>
                  <div className="flex flex-wrap gap-3">
                    {["Antwerp", "Private Residence", "Hospitality", "Marble", "Travertine", "Fumed Oak"].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setSearchQuery(tag);
                          handleSearchChange({
                            target: { value: tag },
                          } as React.ChangeEvent<HTMLInputElement>);
                        }}
                        className="px-4 py-2 border border-neutral-200 text-[10px] font-mono tracking-widest uppercase hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors duration-300"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

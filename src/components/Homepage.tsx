import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, Play, X, Eye } from "lucide-react";
import { PROJECTS } from "../data";
import { Project } from "../types";

interface HomepageProps {
  navigate: (path: string) => void;
}

export default function Homepage({ navigate }: HomepageProps) {
  // Hero Carousel State
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = right, -1 = left
  
  // Cinematic Video Player Modal State
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // Auto-slide effect for Hero (every 8 seconds, quiet luxury pace)
  useEffect(() => {
    const timer = setInterval(() => {
      handleNextSlide();
    }, 8000);
    return () => clearInterval(timer);
  }, [activeHeroIdx]);

  const handleNextSlide = () => {
    setDirection(1);
    setActiveHeroIdx((prev) => (prev + 1) % PROJECTS.length);
  };

  const handlePrevSlide = () => {
    setDirection(-1);
    setActiveHeroIdx((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length);
  };

  const handleDiscoverMore = () => {
    navigate("/portfolio");
  };

  // Sort PROJECTS by year completed descending, and limit to at most 8
  const sortedHomeProjects = [...PROJECTS]
    .sort((a, b) => {
      const yearA = parseInt(a.specs.find(s => s.label === "YEARCompleted")?.value || "0", 10) || 0;
      const yearB = parseInt(b.specs.find(s => s.label === "YEARCompleted")?.value || "0", 10) || 0;
      if (yearB !== yearA) {
        return yearB - yearA; // Newest first
      }
      return a.title.localeCompare(b.title);
    })
    .slice(0, 8);

  // Divide projects for staggered 2-column masonry grid
  const col1Projects = sortedHomeProjects.filter((_, idx) => idx % 2 === 0);
  const col2Projects = sortedHomeProjects.filter((_, idx) => idx % 2 === 1);

  return (
    <div className="w-full bg-[#FAF7F2] relative animate-fade-in">
      {/* 1. HERO SLIDER */}
      <section id="hero-section" className="relative h-screen w-full bg-black overflow-hidden select-none">
        {/* Carousel Slide */}
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={activeHeroIdx}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Dark tint overlay */}
            <div className="absolute inset-0 bg-neutral-950/45 z-10" />
            <img
              src={PROJECTS[activeHeroIdx].heroImage}
              alt={PROJECTS[activeHeroIdx].title}
              className="w-full h-full object-cover brightness-95"
              referrerPolicy="referrer"
            />
          </motion.div>
        </AnimatePresence>

        {/* Hero Slider Content Center-Bottom */}
        <div className="absolute bottom-[16%] left-0 w-full z-20 px-6 flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeHeroIdx}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center max-w-4xl"
            >
              <h2
                onClick={() => navigate(`/portfolio/${PROJECTS[activeHeroIdx].id}`)}
                className="text-4xl md:text-6xl font-serif text-white tracking-[0.25em] hover:opacity-85 transition-opacity cursor-pointer font-light leading-none"
              >
                {PROJECTS[activeHeroIdx].title}
              </h2>
              <p className="text-[10px] md:text-[11px] font-mono text-neutral-300 tracking-[0.35em] mt-6 uppercase leading-relaxed font-light">
                {PROJECTS[activeHeroIdx].subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* High-end Thin Horizontal Line (Matches screenshot (2)) */}
        <div className="absolute bottom-[12%] left-0 w-full z-20 px-6 md:px-12">
          <div className="w-full border-t border-white/20" />
        </div>

        {/* Carousel Controls (image (2) Arrows and Indicator) */}
        <div className="absolute bottom-6 left-0 w-full z-20 px-6 md:px-12 flex justify-between items-center text-white">
          <button
            onClick={handlePrevSlide}
            className="group flex items-center gap-3 p-3 text-[10px] font-mono tracking-[0.25em] uppercase hover:opacity-75 transition-opacity focus:outline-none"
            aria-label="Previous slide"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.2] group-hover:-translate-x-1 transition-transform" />
            <span className="hidden md:inline">PREV</span>
          </button>

          {/* Bullet Indicators */}
          <div className="flex gap-4">
            {PROJECTS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setDirection(idx > activeHeroIdx ? 1 : -1);
                  setActiveHeroIdx(idx);
                }}
                className={`h-1 transition-all duration-500 focus:outline-none ${
                  idx === activeHeroIdx ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/75"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={handleNextSlide}
            className="group flex items-center gap-3 p-3 text-[10px] font-mono tracking-[0.25em] uppercase hover:opacity-75 transition-opacity focus:outline-none"
            aria-label="Next slide"
          >
            <span className="hidden md:inline">NEXT</span>
            <ArrowRight className="w-4 h-4 stroke-[1.2] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* 2. PORTFOLIO GRID (image (3).jpg) */}
      <section
        id="portfolio-section"
        className="w-full bg-[#FAF7F2] py-24 md:py-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto"
      >
        <div className="text-center mb-16 md:mb-24">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
            SELECTED WORK
          </span>
          <h3 className="text-3xl md:text-4xl font-serif text-neutral-900 tracking-[0.15em] font-light uppercase mt-3">
            THE PORTFOLIO
          </h3>
        </div>

        {/* 2-Column Grid with Heavy White Padding */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24 lg:gap-32 items-start">
          {/* Column 1 */}
          <div className="flex flex-col gap-16 md:gap-32">
            {col1Projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: idx * 0.1 }}
                className="group cursor-pointer flex flex-col"
                onClick={() => navigate(`/portfolio/${project.id}`)}
              >
                {/* Image Container with Padding */}
                <div className="aspect-[4/3] overflow-hidden bg-stone-100 relative">
                  {/* Subtle luxurious dark overlay on hover */}
                  <div className="absolute inset-0 bg-neutral-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 flex items-center justify-center">
                    <span className="px-5 py-2.5 bg-white text-[9px] font-mono tracking-[0.25em] text-neutral-900 uppercase font-medium flex items-center gap-2 transform translate-y-3 group-hover:translate-y-0 transition-all duration-500">
                      <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
                      EXPLORE DETAILS
                    </span>
                  </div>
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="w-full h-full object-cover brightness-95 group-hover:scale-[1.04] transition-all duration-1000 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* Caption centered below in a clean serif typeface */}
                <div className="text-center mt-6">
                  <h4 className="font-serif text-lg md:text-xl text-neutral-900 tracking-widest uppercase font-light">
                    {project.title}
                  </h4>
                  <p className="text-[9px] font-mono tracking-[0.3em] text-neutral-400 uppercase mt-2.5">
                    {project.specs.find((s) => s.label === "LOCATION")?.value || ""}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-16 md:gap-32 pt-0 md:pt-24 lg:pt-36">
            {col2Projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: idx * 0.1 }}
                className="group cursor-pointer flex flex-col"
                onClick={() => navigate(`/portfolio/${project.id}`)}
              >
                {/* Image Container with Padding */}
                <div className="aspect-[4/3] overflow-hidden bg-stone-100 relative">
                  <div className="absolute inset-0 bg-neutral-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 flex items-center justify-center">
                    <span className="px-5 py-2.5 bg-white text-[9px] font-mono tracking-[0.25em] text-neutral-900 uppercase font-medium flex items-center gap-2 transform translate-y-3 group-hover:translate-y-0 transition-all duration-500">
                      <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
                      EXPLORE DETAILS
                    </span>
                  </div>
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="w-full h-full object-cover brightness-95 group-hover:scale-[1.04] transition-all duration-1000 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* Caption centered below */}
                <div className="text-center mt-6">
                  <h4 className="font-serif text-lg md:text-xl text-neutral-900 tracking-widest uppercase font-light">
                    {project.title}
                  </h4>
                  <p className="text-[9px] font-mono tracking-[0.3em] text-neutral-400 uppercase mt-2.5">
                    {project.specs.find((s) => s.label === "LOCATION")?.value || ""}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CALL-TO-ACTION SECTION (image (4).jpg) */}
      <section id="cta-section" className="relative w-full h-[55vh] md:h-[65vh] overflow-hidden bg-stone-900">
        {/* Parallax Timber/Cabinet Close up */}
        <div className="absolute inset-0 w-full h-full opacity-65">
          <img
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1920&q=80"
            alt="Warm architectural oak cabinetry texture"
            className="w-full h-full object-cover brightness-75 scale-105"
            referrerPolicy="no-referrer"
          />
        </div>
        
        {/* High contrast center overlaid items */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-300 uppercase mb-4 md:mb-6">
            FURTHER EXPLORATION
          </span>
          <h3 className="text-3xl md:text-5xl lg:text-6xl font-serif text-white tracking-[0.18em] font-light uppercase leading-tight max-w-5xl">
            FROM VISION TO ARCHITECTURAL REALITY.
          </h3>
          
          {/* Black, sharp-edged rectangular button below it */}
          <a
            href="/portfolio"
            onClick={(e) => {
              e.preventDefault();
              navigate("/portfolio");
            }}
            className="mt-10 px-8 py-4 bg-[#1a1a1a] text-white hover:bg-white hover:text-black transition-all duration-500 font-mono text-[11px] tracking-[0.3em] uppercase border border-[#1a1a1a] shadow-lg rounded-none cursor-pointer focus:outline-none text-center"
          >
            DISCOVER OUR PORTFOLIO
          </a>
        </div>
      </section>

      {/* 4. ABOUT / STUDIO PROFILE (image (5).jpg) */}
      <section
        id="about-section"
        className="w-full bg-[#FAF7F2] max-w-[1700px] mx-auto overflow-hidden"
      >
        {/* Asymmetrical Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left portrait - expanded to use all space on top, bottom, and left */}
          <div className="lg:col-span-6 relative w-full min-h-[450px] md:min-h-[550px] lg:min-h-[700px] xl:min-h-[800px] overflow-hidden">
            <img
              src="/image/HK_GARDEN.jpg"
              alt="Portrait of Architect"
              className="absolute inset-0 w-full h-full object-cover brightness-95"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Right editorial copy */}
          <div className="lg:col-span-6 flex flex-col justify-center items-start py-20 md:py-28 lg:py-36 px-6 md:px-16 lg:px-24">
            <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase mb-5">
              STUDIO PROFILE
            </span>
            
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif text-neutral-900 tracking-[0.1em] font-light leading-[1.3] uppercase mb-8">
              Henry Lee Design Ltd, <br />
              Hong Kong based architecture <br />
              interior office specializing <br />
              in high end residential <br />
              & commercial design.
            </h3>

            <p className="text-xs md:text-sm text-neutral-500 font-light tracking-[0.12em] leading-[2] uppercase max-w-lg mb-10">
              We believe that interior design is not just about a space looks - it's about how it makes you feel.
            </p>

            {/* Crucial black rectangular "MEET THE TEAM" button */}
            <button
              onClick={() => navigate("/about/team")}
              className="px-8 py-4 bg-black text-white hover:bg-neutral-800 transition-colors duration-300 font-mono text-[11px] tracking-[0.3em] uppercase rounded-none cursor-pointer focus:outline-none"
            >
              MEET THE TEAM
            </button>
          </div>
        </div>
      </section>

      {/* 5. PROCESS SECTION (image (6).jpg) */}
      <section
        id="video-section"
        className="w-full bg-[#FAF7F2] py-24 md:py-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto border-t border-stone-200/50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center">
          {/* Left Text */}
          <div className="lg:col-span-5 flex flex-col items-start pr-0 lg:pr-8">
            <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase mb-5">
              OUR PROCESS
            </span>
            
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif text-neutral-900 tracking-[0.1em] font-light leading-snug uppercase mb-10">
              Let’s create <br />
              something <br />
              timeless. <br />
              Enduring, <br />
              quiet luxury.
            </h3>

            <button
              id="watch-video-btn"
              onClick={() => setIsVideoOpen(true)}
              className="px-8 py-4 bg-black text-white hover:bg-neutral-800 transition-colors duration-300 font-mono text-[11px] tracking-[0.3em] uppercase rounded-none cursor-pointer flex items-center gap-3.5 group focus:outline-none"
            >
              <ArrowRight className="w-4 h-4 stroke-[1.5] group-hover:translate-x-1 transition-transform duration-300" />
              DETAIL
            </button>
          </div>

          {/* Right Cropped Portrait with giant overlaid typography */}
          <div className="lg:col-span-7 flex justify-center relative">
            <div className="relative w-full max-w-[550px] aspect-square overflow-hidden bg-neutral-200 shadow-sm group">
              <img
                src="https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=800&q=80"
                alt="Architecture design process sketching and material craft"
                className="w-full h-full object-cover brightness-90 group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              
              {/* Luxury Overlaid Bold Tracking Typography exactly matching Image 6 */}
              <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center p-6 text-center select-none pointer-events-none">
                <div className="flex flex-col items-center gap-2">
                  <div className="text-white text-base md:text-xl font-mono tracking-[1.4em] font-light uppercase translate-x-[0.7em]">
                    HENRY
                  </div>
                  <div className="text-white text-base md:text-xl font-mono tracking-[1.4em] font-light uppercase translate-x-[0.7em] mt-3">
                    LEE
                  </div>
                  <div className="text-white text-base md:text-xl font-mono tracking-[1.4em] font-light uppercase translate-x-[0.7em] mt-3">
                    DESIGN
                  </div>
                  
                  {/* Divider line spanning */}
                  <div className="w-[180px] md:w-[220px] h-[1px] bg-white/60 my-6" />
                  
                  <div className="text-white text-[9px] md:text-[11px] font-mono tracking-[0.2em] font-light uppercase">
                    ARCHITECTURE & INTERIOR
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DETAILED LUXURY PROCESS OVERLAY DRAWER/PAGE */}
      <AnimatePresence>
        {isVideoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#FAF7F2]/98 backdrop-blur-md overflow-y-auto animate-fade-in"
          >
            {/* Close Trigger */}
            <button
              onClick={() => setIsVideoOpen(false)}
              className="fixed top-4 right-4 md:top-6 md:right-6 z-[60] text-neutral-900 bg-white/80 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none px-4 py-3 md:p-3 shadow-sm md:shadow-none border border-neutral-200/50 md:border-none hover:opacity-65 focus:outline-none cursor-pointer flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
              aria-label="Close process"
            >
              <X className="w-5 h-5 stroke-[1.2]" />
              CLOSE
            </button>

            <div className="min-h-full w-full flex items-center justify-center p-4 md:p-12 py-20 md:py-12">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              className="w-full max-w-5xl bg-[#FAF7F2] p-6 md:p-16 border border-neutral-200/50 shadow-2xl relative mt-4 mb-4 md:my-auto"
            >
              <div className="text-center mb-16">
                <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-3">
                  METHODOLOGY
                </span>
                <h2 className="text-3xl md:text-5xl font-serif text-neutral-900 tracking-[0.08em] font-light uppercase">
                  OUR DESIGN PROCESS
                </h2>
                <div className="w-16 h-[1px] bg-[#B59F7E] mx-auto mt-6"></div>
              </div>

              {/* Steps grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
                {[
                  {
                    num: "01",
                    title: "STRATEGIC LAYOUT & CONCEPT",
                    timeline: "Timeline: 2 – 3 Weeks",
                    scopeItems: [
                      { label: "Rapid Diagnostic:", desc: "Immediate on-site survey, spatial diagnosis, and fast-track alignment on budget and hard move-in deadlines." },
                      { label: "Layout Optimization:", desc: "Draft high-efficiency space-planning options within days to maximize usable floor area and volumetric efficiency." },
                      { label: "Visual Direction:", desc: "High-fidelity 3D renderings and immediate physical moodboard presentation for quick aesthetic sign-off." },
                      { label: "Management Submission:", desc: "Immediate preparation and submission of architectural layouts to property management or landlord teams for rapid vetting." }
                    ]
                  },
                  {
                    num: "02",
                    title: "DETAIL DESIGN & TECHNICAL INTEGRATION",
                    timeline: "Timeline: 3 – 4 Weeks",
                    scopeItems: [
                      { label: "Fast-Track Sourcing:", desc: "Express selection of premium finishes, stones, lighting fixtures, and sanitary ware with optimized lead times to avoid supply chain delays." },
                      { label: "MEP Coordination:", desc: "Simultaneous integration of complex HVAC, smart home automation, and electrical layouts into clean architectural planes." },
                      { label: "Construction Drawings:", desc: "Rapid production of a comprehensive drawing package—including reflected ceiling plans, power layouts, and detailed millwork sections—for immediate contractor bidding." }
                    ]
                  },
                  {
                    num: "03",
                    title: "SITE MANAGEMENT & CONSTRUCT",
                    timeline: "Timeline: 2 – 5 Months (Depending on project scale and structural complexity)",
                    scopeItems: [
                      { label: "Overlapping Schedules:", desc: "Overlapping demolition, MEP first-fix, and off-site millwork fabrication to compress the critical path." },
                      { label: "Trade Synchronization:", desc: "Hyper-coordinated management of specialized subcontractors (master joiners, masons, electricians) to optimize daily site efficiency and restricted working hours." },
                      { label: "Micro-Supervision:", desc: "Daily site coordination and weekly milestone tracking to prevent variation orders, ensure rigorous quality standards, and guarantee on-time delivery." }
                    ]
                  },
                  {
                    num: "04",
                    title: "FF&E CURATION & SITE HANDOVER",
                    timeline: "Timeline: Executed in tandem with Part 03 (Final On-Site Styling: 3 – 5 Days)",
                    scopeItems: [
                      { label: "Parallel Procurement:", desc: "Furniture, custom rugs, fabrics, and decorative art are ordered during Part 02 and tracked continuously alongside site progress." },
                      { label: "Express Installation:", desc: "White-glove logistical staging, loose furniture assembly, art hanging, and lighting fine-tuning completed within days." },
                      { label: "Snagging & Handover:", desc: "Fast-track defect listing and immediate rectification for a pristine, turn-key handover, ensuring a seamless move-in experience." }
                    ]
                  }
                ].map((step, idx) => (
                  <div key={idx} className="flex gap-6 items-start border-t border-stone-200/60 pt-8 group" id={`process-step-${idx + 1}`}>
                    <span className="font-serif text-2xl text-neutral-400 tracking-widest leading-none font-light">
                      {step.num}
                    </span>
                    <div className="flex flex-col gap-4">
                      <div>
                        <h4 className="font-serif text-xs md:text-[14px] text-neutral-900 tracking-[0.12em] uppercase font-light leading-snug group-hover:text-[#B59F7E] transition-colors duration-300">
                          {step.title}
                        </h4>
                        <p className="text-[10px] font-mono tracking-widest text-[#B59F7E] uppercase mt-1">
                          {step.timeline}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="text-[9px] font-mono tracking-[0.2em] text-neutral-400 uppercase">Scope & Delivery:</span>
                        <ul className="flex flex-col gap-3 text-[11px] md:text-xs text-neutral-500 font-light tracking-wide leading-relaxed uppercase">
                          {step.scopeItems.map((item, itemIdx) => (
                            <li key={itemIdx} className="list-none">
                              <strong className="font-medium text-neutral-800">{item.label}</strong> {item.desc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sub-label overlay at the bottom of the modal */}
              <div className="w-full text-center mt-16 border-t border-stone-200/40 pt-8">
                <p className="text-[8.5px] font-mono tracking-[0.4em] text-neutral-400 uppercase">
                  WE DESIGN WHAT YOU DESERVE
                </p>
              </div>
            </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

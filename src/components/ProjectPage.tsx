import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, HelpCircle, Layers, Calendar, Maximize2, MapPin, Minimize2, ChevronLeft, ChevronRight } from "lucide-react";
import { PROJECTS } from "../data";
import { Project } from "../types";

interface ProjectPageProps {
  projectId: string;
  navigate: (path: string) => void;
}

export default function ProjectPage({ projectId, navigate }: ProjectPageProps) {
  const [project, setProject] = useState<Project | null>(null);
  
  // Gallery Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const currentProj = PROJECTS.find((p) => p.id === projectId);
    if (currentProj) {
      setProject(currentProj);
    } else {
      // Fallback if incorrect ID
      setProject(PROJECTS[0]);
    }
    // Scroll to top instantly when project changes
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [projectId]);

  if (!project) return null;

  // Find next project in circular queue
  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  const handleNextProject = () => {
    navigate(`/portfolio/${nextProject.id}`);
  };

  const handlePrevLightbox = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => (prev! - 1 + project.gallery.length) % project.gallery.length);
  };

  const handleNextLightbox = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => (prev! + 1) % project.gallery.length);
  };

  return (
    <div className="w-full bg-[#FAF7F2] relative text-neutral-900 animate-fade-in">
      {/* 1. CINEMATIC FULL-SCREEN LANDSCAPE HERO COVER */}
      <section className="relative h-screen w-full bg-black overflow-hidden select-none">
        {/* Dark shading layer */}
        <div className="absolute inset-0 bg-neutral-950/40 z-10" />
        
        {/* Background Image */}
        <img
          src={project.heroImage}
          alt={`${project.title} master cover`}
          className="w-full h-full object-cover brightness-95 scale-102"
          referrerPolicy="no-referrer"
        />

        {/* Floating Return Button */}
        <div className="absolute top-[14%] left-6 md:left-12 lg:left-24 z-20">
          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-3 text-[10px] font-mono tracking-[0.25em] uppercase text-white hover:text-neutral-300 transition-colors focus:outline-none"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.2] group-hover:-translate-x-1 transition-transform" />
            BACK TO PORTFOLIO
          </button>
        </div>

        {/* Centered Heading Details */}
        <div className="absolute bottom-[16%] left-0 w-full z-20 px-6 flex flex-col items-center text-center">
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="max-w-4xl"
          >
            <h2 className="text-4xl md:text-6xl font-serif text-white tracking-[0.28em] font-light leading-none uppercase">
              {project.title}
            </h2>
            <p className="text-[10px] md:text-[11px] font-mono text-neutral-300 tracking-[0.35em] mt-6 uppercase leading-relaxed font-light">
              {project.subtitle}
            </p>
          </motion.div>
        </div>

        {/* Elegant thin line above controls */}
        <div className="absolute bottom-[10%] left-0 w-full z-20 px-6 md:px-12">
          <div className="w-full border-t border-white/20" />
        </div>

        {/* Scroll helper */}
        <div className="absolute bottom-6 left-0 w-full z-20 text-center text-white/50 animate-bounce">
          <span className="text-[9px] font-mono tracking-widest uppercase">
            SCROLL TO COMMENCE STUDY ↓
          </span>
        </div>
      </section>

      {/* 2. SPECIFICATION SHEETS & ESSAY SECTION (Dual Column) */}
      <section className="w-full bg-[#FAF7F2] py-24 md:py-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
        {/* Left Column: Heavy architectural spec sheet */}
        <div className="lg:col-span-4 bg-[#F5EFE6] p-8 md:p-10 border border-stone-200/40 flex flex-col gap-8">
          <h3 className="font-serif text-lg tracking-[0.2em] uppercase font-light border-b border-neutral-200 pb-5 text-neutral-900">
            SPECIFICATION SHEET
          </h3>

          <div className="flex flex-col gap-5">
            {project.specs.map((spec, i) => (
              <div key={i} className="flex flex-col gap-1.5 pb-4 border-b border-neutral-100 last:border-0 last:pb-0">
                <span className="text-[9px] font-mono tracking-[0.25em] text-neutral-400 uppercase">
                  {spec.label}
                </span>
                <span className="text-xs md:text-sm text-neutral-800 font-light tracking-wide uppercase">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-3 text-neutral-400">
            <div className="flex items-center gap-1.5 text-[9px] font-mono tracking-widest uppercase">
              <Layers className="w-3.5 h-3.5" />
              TOTAL CONSTRUCT
            </div>
          </div>
        </div>

        {/* Right Column: In-depth Editorial Essay & Quote */}
        <div className="lg:col-span-8 flex flex-col gap-10">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
            DESIGN REPORT
          </span>
          
          <div className="flex flex-col gap-8 text-neutral-600">
            {project.description.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm md:text-base font-light tracking-[0.13em] leading-[2] uppercase text-justify"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {project.quote && (
            <div className="mt-6 border-l-2 border-neutral-900 pl-6 py-2 bg-stone-100/50">
              <p className="font-serif text-lg md:text-xl text-neutral-800 italic leading-relaxed tracking-wider">
                "{project.quote}"
              </p>
              <span className="block mt-4 text-[9px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
                ⎯ HENRY LEE, STUDIO PRINCIPAL
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 3. CORE HIGHLIGHTS EXHIBIT (Horizontal layout) */}
      <section className="w-full bg-[#FAF7F2] py-20 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto border-t border-stone-200/50">
        <div className="mb-12">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
            DETAIL ARCHIVE
          </span>
          <h3 className="text-2xl md:text-3xl font-serif font-light tracking-[0.15em] uppercase text-neutral-900 mt-2">
            DESIGN HIGHLIGHTS
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {project.highlights.map((highlight, idx) => (
            <div key={idx} className="flex flex-col gap-5 group">
              <div className="aspect-[16:10] overflow-hidden bg-neutral-200">
                <img
                  src={highlight.image}
                  alt={highlight.title}
                  className="w-full h-full object-cover brightness-95 group-hover:scale-102 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h4 className="font-serif text-lg tracking-widest text-neutral-900 uppercase font-light mt-2">
                {highlight.title}
              </h4>
              <p className="text-xs text-neutral-500 font-light tracking-widest leading-[1.8] uppercase">
                {highlight.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FULL-BLEED GALLERY PORTALS (Interlocking Grid) */}
      <section className="w-full bg-[#FAF7F2] py-24 md:py-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto">
        <div className="text-center mb-16 md:mb-24">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
            IMMERSIVE EXPOSURE
          </span>
          <h3 className="text-2xl md:text-3xl font-serif font-light tracking-[0.15em] uppercase text-neutral-900 mt-2">
            GALLERY FEEDS
          </h3>
          <p className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase mt-4">
            CLICK ON PANELS TO TRIGGER FULLSCREEN DETAILED VEIL
          </p>
        </div>

        {/* Multi aspect ratios grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {project.gallery.map((image, idx) => (
            <div
              key={idx}
              onClick={() => setLightboxIndex(idx)}
              className="group cursor-pointer relative aspect-[4/3] md:aspect-square lg:aspect-auto lg:h-[350px] overflow-hidden bg-neutral-100 shadow-sm first:lg:col-span-2 first:lg:h-[450px]"
            >
              <div className="absolute inset-0 bg-neutral-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                <Maximize2 className="w-5 h-5 text-white stroke-[1.5]" />
              </div>
              <img
                src={image}
                alt={`${project.title} detail layout n${idx}`}
                className="w-full h-full object-cover brightness-[0.93] group-hover:scale-[1.03] transition-all duration-700 ease-out"
                referrerPolicy="no-referrer"
              />
            </div>
          ))}
        </div>
      </section>

      {/* LIGHTBOX SLIDER MODAL */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-neutral-950 flex flex-col justify-between py-8 px-6">
          {/* Top header block */}
          <div className="flex justify-between items-center text-white select-none">
            <span className="text-[10px] font-mono tracking-[0.3em] uppercase">
              {project.title} PORTALS — ARCHIVAL VIEW {lightboxIndex + 1} / {project.gallery.length}
            </span>
            <button
              onClick={() => setLightboxIndex(null)}
              className="text-[10px] font-mono tracking-[0.2em] uppercase hover:text-neutral-400 focus:outline-none flex items-center gap-2"
            >
              <Minimize2 className="w-4 h-4" />
              EXIT VEIL
            </button>
          </div>

          {/* Central Image Viewer */}
          <div className="flex justify-between items-center h-[74vh] relative group max-w-5xl mx-auto w-full">
            {/* Prev arrow button */}
            <button
              onClick={handlePrevLightbox}
              className="text-white/60 hover:text-white p-3 hover:bg-white/10 rounded-full transition-all focus:outline-none select-none"
              aria-label="Previous detail"
            >
              <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
            </button>

            {/* Large full cover screen image */}
            <div className="w-full max-w-4xl h-full flex items-center justify-center relative px-4">
              <img
                src={project.gallery[lightboxIndex]}
                alt={`${project.title} gallery zoomed ${lightboxIndex}`}
                className="max-h-full max-w-full object-contain shadow-2xl transition-all duration-500 ease-out"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Next arrow button */}
            <button
              onClick={handleNextLightbox}
              className="text-white/60 hover:text-white p-3 hover:bg-white/10 rounded-full transition-all focus:outline-none select-none"
              aria-label="Next detail"
            >
              <ChevronRight className="w-6 h-6 stroke-[1.5]" />
            </button>
          </div>

          {/* Bottom status line */}
          <div className="text-center text-neutral-500 text-[9px] font-mono tracking-widest uppercase">
            HENRY LEE DESIGN LAB — INTERACTION ENGINE
          </div>
        </div>
      )}

      {/* 5. NEXT WORK CHOREOGRAPHY (Call back scroll router button) */}
      <section
        onClick={handleNextProject}
        className="group relative w-full h-[35vh] md:h-[45vh] bg-neutral-950 flex flex-col justify-center items-center text-center overflow-hidden cursor-pointer selection:bg-none"
      >
        {/* Next project visual subtle cover background fading */}
        <div className="absolute inset-0 opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-1000">
          <img
            src={nextProject.heroImage}
            alt="Next project backdrop"
            className="w-full h-full object-cover brightness-90"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="relative z-10 px-4">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-500 uppercase group-hover:text-neutral-400 transition-colors">
            NEXT RESIDENTIAL PROJECT →
          </span>
          <h3 className="text-3xl md:text-5xl font-serif text-white tracking-[0.25em] font-light uppercase leading-none mt-4 group-hover:opacity-80 transition-opacity">
            {nextProject.title}
          </h3>
          <p className="text-[9px] font-mono text-neutral-400 tracking-[0.3em] uppercase mt-4">
            {nextProject.specs.find((s) => s.label === "LOCATION")?.value || ""}
          </p>
        </div>
      </section>
    </div>
  );
}

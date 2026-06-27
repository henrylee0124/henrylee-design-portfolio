import { useState, useEffect } from "react";
import { PROJECTS } from "../data";
import { Project } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

interface PortfolioPageProps {
  navigate: (path: string) => void;
  initialFilter?: string;
}

export default function PortfolioPage({ navigate, initialFilter }: PortfolioPageProps) {
  const categories = ["All", "Extra Large", "Large", "Medium", "Small"] as const;
  type Category = typeof categories[number];

  const [activeCategory, setActiveCategory] = useState<Category>("All");

  // Allow setting initial filter category if navigated from home page details or URL query
  useEffect(() => {
    if (initialFilter && categories.includes(initialFilter as any)) {
      setActiveCategory(initialFilter as Category);
    } else {
      // Look at URL query params for fallback/persistence
      const queryParams = new URLSearchParams(window.location.search);
      const catParam = queryParams.get("category");
      if (catParam && categories.includes(catParam as any)) {
        setActiveCategory(catParam as Category);
      }
    }
  }, [initialFilter]);

  const handleCategoryChange = (cat: Category) => {
    setActiveCategory(cat);
    // Silent update to address bar query without full reload
    const newUrl = cat === "All" 
      ? window.location.pathname 
      : `${window.location.pathname}?category=${encodeURIComponent(cat)}`;
    window.history.replaceState({ path: newUrl }, "", newUrl);
  };

  // Filter projects based on the sizeCategory
  const filteredProjects = activeCategory === "All"
    ? PROJECTS
    : PROJECTS.filter(project => project.sizeCategory === activeCategory);

  return (
    <div className="w-full bg-[#FAF7F2] text-neutral-900 pt-32 pb-24 md:pb-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto animate-fade-in">
      {/* 1. STRUCTURAL HEADING HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16 pb-12 border-b border-stone-200/40">
        <div>
          {/* Back Home Link */}
          <button
            onClick={() => navigate("/")}
            className="group inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-neutral-400 hover:text-neutral-900 uppercase transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 transform group-hover:-translate-x-1 transition-transform" />
            VANDERVELPEN HOME
          </button>
          
          <h1 className="font-serif text-4xl md:text-5xl font-light tracking-[0.05em] uppercase text-neutral-950">
            Portfolio
          </h1>
          <p className="text-[11px] text-neutral-400 font-light tracking-[0.25em] uppercase mt-5 leading-relaxed max-w-xl">
            Our everyday work is presented here, we do what we love, <br/>
            We design what you deserve
          </p>
        </div>

        {/* 2. CHOREOGRAPHED SIZE CATEGORY TABS */}
        <div className="flex flex-wrap gap-x-6 gap-y-3 pt-6 md:pt-0">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className="relative py-2 text-[10px] md:text-xs font-mono tracking-[0.22em] text-neutral-400 hover:text-neutral-950 uppercase cursor-pointer transition-colors focus:outline-none"
              >
                <span className={isSelected ? "text-neutral-950 font-medium" : "text-neutral-400"}>
                  {cat}
                </span>
                {isSelected && (
                  <motion.div
                    layoutId="category-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#B59F7E]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. INTERLOCKING GRID PORTFOLIO */}
      <AnimatePresence mode="popLayout">
        {filteredProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full text-center py-24 border border-dashed border-stone-200 rounded-none bg-stone-50/20"
          >
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
              No architectural models found in this scale
            </span>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-stretch"
          >
            {filteredProjects.map((project) => (
              <motion.div
                layout
                key={project.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                onClick={() => navigate(`/portfolio/${project.id}`)}
                className="group cursor-pointer flex flex-col items-stretch"
              >
                {/* Image layout container */}
                <div className="aspect-[4/3] overflow-hidden bg-stone-100 relative mb-4">
                  {/* Subtle luxurious dark overlay on hover */}
                  <div className="absolute inset-0 bg-neutral-900/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 flex items-center justify-center">
                    <span className="px-5 py-2.5 bg-[#FAF7F2] text-[9px] font-mono tracking-[0.25em] text-neutral-900 uppercase font-medium flex items-center gap-2 transform translate-y-3 group-hover:translate-y-0 transition-all duration-500 shadow-sm">
                      EXPLORE DETAILS
                      <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
                    </span>
                  </div>
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="w-full h-full object-cover brightness-[0.93] group-hover:scale-[1.04] transition-all duration-1000 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Project Metadata details info */}
                <div className="flex flex-col items-start gap-1">
                  <span className="text-[9px] font-mono tracking-widest text-[#B59F7E] uppercase">
                    {project.sizeCategory} PANEL / {project.specs.find(s => s.label === "SIZE")?.value || "N/A"}
                  </span>
                  <h3 className="font-serif text-lg tracking-[0.1em] text-neutral-950 uppercase group-hover:text-[#B59F7E] transition-colors mt-1 font-light">
                    {project.title}
                  </h3>
                  <p className="text-[10px] text-neutral-400 tracking-wider uppercase font-light mt-0.5 line-clamp-1 max-w-[92%]">
                    {project.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

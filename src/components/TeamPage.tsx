import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, User, Sparkles, MessageSquare, Compass } from "lucide-react";
import { TEAM, PHILOSOPHIES } from "../data";
import { TeamMember } from "../types";

interface TeamPageProps {
  navigate: (path: string) => void;
}

export default function TeamPage({ navigate }: TeamPageProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [copiedMail, setCopiedMail] = useState(false);

  const handleApply = () => {
    navigator.clipboard.writeText("info@henrylee.com.hk");
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 4500);
  };

  return (
    <div className="w-full bg-[#FAF7F2] text-neutral-900 pt-32 pb-24 md:pb-36 px-6 md:px-12 lg:px-24 max-w-[1700px] mx-auto animate-fade-in">
      {/* Back to Home Header button */}
      <div className="mb-12">
        <button
          onClick={() => navigate("/")}
          className="group flex items-center gap-3 text-[10px] font-mono tracking-[0.25em] uppercase text-neutral-400 hover:text-black transition-colors focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.2] group-hover:-translate-x-1 transition-transform" />
          BACK TO HOMEPAGE
        </button>
      </div>

      {/* Hero Title */}
      <div className="border-b border-neutral-100 pb-16 mb-16">
        <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
          PEOPLE & CULTURE
        </span>
        <h2 className="text-4xl md:text-6xl font-serif font-light tracking-[0.18em] uppercase mt-4 leading-tight">
          THE TEAM
        </h2>
        <p className="text-xs md:text-sm text-neutral-500 font-light tracking-widest leading-[1.8] uppercase max-w-3xl mt-6">
          Established in 2017, HENRY LEE DESIGN LTD brings over 15 years of deep interior architecture expertise. We believe that exceptional spatial experiences are born from design integrity and unyielding professional commitment. Henry and his team approach each project as a unique narrative—offering distinctive design solutions while meticulously overseeing execution alongside clients and consultants. Every space deserves its own signature. To that end, our goal is to deliver bespoke, tailored environments that ensure an unparalleled final result.
          <br /><br />
          成立於 2017 年的 HENRY LEE DESIGN LTD，凝聚了超過 15 年的深厚室內建築與設計經驗。我們深信，卓越的空間體驗源於對設計美學的堅持與專業的承諾。Henry 及其團隊將每個項目視為獨一無二的空間敘事——在與業主和專業顧問團隊的緊密協作中，精心把控從概念到落實的每一步細節。我們相信每個空間都應擁有其獨特的標誌性靈魂。為此，我們致力於通過量身定制的私屬方案，為每一位客戶締造無可比擬的空間極致。
        </p>
      </div>

      {/* PHILOSOPHY SECTION (Bento styled grid) */}
      <section className="mb-24 md:mb-36">
        <div className="mb-12">
          <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
            STUDIO ALIGNMENT
          </span>
          <h3 className="text-2xl md:text-3xl font-serif font-light tracking-[0.14em] uppercase mt-2">
            OUR PHILOSOPHY
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {PHILOSOPHIES.map((p, idx) => (
            <div key={idx} className="border-t border-neutral-200 pt-6 flex flex-col gap-4">
              <span className="text-[11px] font-mono text-neutral-300 tracking-widest">
                0{idx + 1}
              </span>
              <h4 className="font-serif text-lg tracking-[0.15em] uppercase font-light text-neutral-900">
                {p.title}
              </h4>
              <p className="text-xs text-neutral-500 font-light tracking-widest leading-[1.8] uppercase">
                {p.content}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM PORTRAITS SECTION */}
      <section className="mb-24 md:mb-36">
        <div className="mb-12 flex justify-between items-end">
          <div>
            <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
              STUDIO CORES
            </span>
            <h3 className="text-2xl md:text-3xl font-serif font-light tracking-[0.14em] uppercase mt-2">
              MEET THE LEADERSHIP
            </h3>
          </div>
          <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase hidden md:inline">
            CLICK MEMBER FOR COMPREHENSIVE PROFILE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          {TEAM.map((member) => (
            <div
              key={member.id}
              onClick={() => setSelectedMember(member)}
              className="group cursor-pointer flex flex-col items-stretch"
            >
              {/* Profile Image Frame with Subtle Shadows inside */}
              <div className="aspect-[3/4] overflow-hidden bg-stone-100 relative border border-transparent group-hover:border-stone-200 transition-colors">
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 flex items-center justify-center">
                  <span className="bg-white/95 px-4 py-2 text-[8.5px] font-mono tracking-widest uppercase text-neutral-900">
                    READ BIOGRAPHY
                  </span>
                </div>
                <img
                  src={member.portrait}
                  alt={member.name}
                  className="w-full h-full object-cover brightness-[0.93] group-hover:scale-[1.02] transition-all duration-1000 ease-out"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Tagging under picture */}
              <div className="mt-6 flex flex-col items-center text-center">
                <h4 className="font-serif text-[15px] md:text-base text-neutral-900 tracking-widest uppercase font-light group-hover:text-neutral-600 transition-colors">
                  {member.name}
                </h4>
                <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase mt-2">
                  {member.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FULL BIO DRAWER / MODAL OVERLAY */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-sm flex justify-end"
          >
            {/* Modal Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#FAF7F2] h-full overflow-y-auto px-8 py-12 md:px-12 md:py-16 flex flex-col justify-between"
            >
              <div>
                {/* Close handle button */}
                <button
                  onClick={() => setSelectedMember(null)}
                  className="mb-10 text-[9px] font-mono tracking-widest uppercase text-neutral-400 hover:text-black transition-colors flex items-center gap-2 focus:outline-none"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[1.2]" />
                  CLOSE PROFILE
                </button>

                {/* Profile Top header split */}
                <div className="flex gap-6 items-start border-b border-stone-200/50 pb-8 mb-8">
                  <div className="w-[120px] aspect-[3/4] bg-[#F5EFE6] overflow-hidden shadow-center">
                    <img
                      src={selectedMember.portrait}
                      alt={selectedMember.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg md:text-xl tracking-[0.14em] uppercase font-light text-neutral-900">
                      {selectedMember.name}
                    </h3>
                    <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase mt-1">
                      {selectedMember.role}
                    </p>
                  </div>
                </div>

                {/* Narrative Biography */}
                <div className="mb-8">
                  <h5 className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-3">
                    BIOGRAPHY
                  </h5>
                  <p className="text-xs text-neutral-600 font-light tracking-[0.13em] leading-relaxed uppercase whitespace-pre-line">
                    {selectedMember.bio}
                  </p>
                </div>

                {/* Creative Quote */}
                {selectedMember.quote && (
                  <div className="border-l-2 border-neutral-900 pl-4 py-1 italic text-neutral-800">
                    <p className="font-serif text-sm md:text-base leading-relaxed tracking-wider">
                      "{selectedMember.quote}"
                    </p>
                  </div>
                )}
              </div>

              {/* Lower brand note */}
              <div className="text-[9px] font-mono tracking-widest text-neutral-300 uppercase mt-12 text-center">
                HENRY LEE DESIGN — ANTWERP / NEW YORK
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SPECIAL COMPREHENSIVE STUDY CALL TO WORK */}
      <section className="bg-[#F5EFE6] px-8 py-12 md:p-16 text-center max-w-4xl mx-auto mt-24 border border-stone-200/40">
        <span className="text-[9px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
          START A DIALOGUE
        </span>
        <h4 className="font-serif text-2xl tracking-[0.15em] font-light uppercase text-neutral-900 mt-3">
          EXPERTISE TAILORED TO YOU
        </h4>
        <p className="text-xs text-neutral-500 font-light tracking-[0.12em] leading-loose uppercase mt-4 max-w-lg mx-auto">
          Ready to transform your property? Our seasoned design team is here to translate your lifestyle into exceptional interior reality. Connect with our studio, share your preliminary site layouts or blueprints, and let our experts structure a bespoke design solution tailored exclusively for you.
        </p>
        
        <div className="flex flex-col items-center gap-4 mt-8">
          <button
            onClick={handleApply}
            className="px-6 py-3 border border-neutral-300 text-[10px] font-mono tracking-[0.25em] uppercase hover:bg-neutral-900 hover:border-neutral-900 hover:text-white transition-all duration-300 rounded-none cursor-pointer focus:outline-none"
          >
            {copiedMail ? "OFFICE EMAIL COPIED" : "CONTACT US"}
          </button>
          
          {copiedMail && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[9px] font-mono tracking-widest text-[#B59F7E] uppercase"
            >
              Please submit details directly to info@henrylee.com.hk
            </motion.p>
          )}
        </div>
      </section>
    </div>
  );
}

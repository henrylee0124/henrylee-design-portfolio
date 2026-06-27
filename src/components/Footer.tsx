import React from "react";

export default function Footer() {
  return (
    <footer
      id="footer-section"
      className="w-full bg-[#E5DCD0] text-neutral-900 border-t border-stone-300 py-16 px-6 md:px-12 lg:px-20 transition-colors duration-300"
    >
      <div className="max-w-[1700px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-start">
        
        {/* LEFT: Brand Logo & Socials */}
        <div className="lg:col-span-4 flex flex-col items-start">
          <h3 className="font-serif text-3xl md:text-4xl tracking-[0.05em] text-neutral-900 uppercase font-light leading-none mb-6">
            HENRY LEE DESIGN
          </h3>
          <div className="flex items-center gap-4">
            {/* Instagram SVG */}
            <a
              href="https://www.instagram.com/henryleedesignltd/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-neutral-800 hover:text-neutral-500 transition-colors duration-200"
            >
              <svg className="w-5 h-5 stroke-[1.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            {/* Facebook SVG */}
            <a
              href="https://www.facebook.com/henryleedesignltd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="text-neutral-800 hover:text-neutral-500 transition-colors duration-200"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"></path>
              </svg>
            </a>
          </div>
        </div>

        {/* CENTER: Rich Contact Details */}
        <div className="lg:col-span-5 flex flex-col gap-4 text-xs md:text-[13px] font-sans text-neutral-700/90 tracking-wide font-light leading-relaxed">
          <div>
            Email: <a href="mailto:info@henrylee.com.hk" className="hover:underline text-neutral-800">info@henrylee.com.hk</a>
          </div>
          <div>
            Tel: <a href="https://wa.me/85293293433" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2 decoration-neutral-400 text-neutral-800">+852 9329 3433</a> / <a href="tel:+12367006339" className="hover:underline underline-offset-2 decoration-neutral-400 text-neutral-800">+1 236 700 6339</a>
          </div>
          <div>
            Address: <span className="text-neutral-800">G/F, 181 Tai Nam Street, Sham Shui Po, Hong Kong</span> <span className="text-neutral-500 italic">(Appointment Only)</span>
          </div>
          <div>
            HQ: <span className="text-neutral-800">1500 - 6081 No3. Road, Richmond, BC V6Y 2B2</span>
          </div>
        </div>

        {/* RIGHT: Copyright details */}
        <div className="lg:col-span-3 flex flex-col lg:items-end gap-1.5 text-xs md:text-[13px] font-sans text-neutral-600 tracking-wide font-light lg:text-right">
          <div className="text-neutral-800">
            2026 HENRY LEE DESIGN
          </div>
          <div className="text-neutral-500">
            All Rights Reserved.
          </div>
        </div>

      </div>
    </footer>
  );
}

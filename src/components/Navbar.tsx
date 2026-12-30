import React, { useEffect, useState } from "react";
import { CinematicHubLink } from "./CinematicHubLink";

export const Navbar: React.FC<{ isDaylight?: boolean }> = ({ isDaylight = false }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const lightTop = isDaylight && !scrolled;

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{
        backgroundColor: lightTop ? "rgba(255,255,255,0.88)" : "rgba(16,15,14,0.92)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: lightTop ? "1px solid rgba(16,15,14,0.10)" : "1px solid rgba(255,255,255,0.12)",
        padding: scrolled ? "12px 0" : "16px 0",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-3">
        <a href="#top" className="group flex items-baseline gap-3">
          <span
            className={`font-serif text-xl sm:text-2xl tracking-[0.14em] font-normal transition-colors ${
              lightTop ? 'text-obsidian' : 'text-travertine'
            }`}
          >
            HALDEN <span className={`italic font-light ${lightTop ? 'text-[#8c6a32]' : 'text-bronze'}`}>&amp;</span> VALE
          </span>
          <span
            className={`hidden md:inline-block font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
              lightTop ? 'text-obsidian/65' : 'text-travertine/75'
            }`}
          >
            Coal Harbour
          </span>
        </a>
        {lightTop ? (
        <CinematicHubLink
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            flexShrink: 0,
            minHeight: 40,
            padding: "6px 13px",
            borderRadius: 999,
            fontSize: 12,
            lineHeight: 1.2,
            fontWeight: 500,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            textDecoration: "none",
            color: "#1C1B19", backgroundColor: "rgba(255,255,255,0.72)", border: "1px solid rgba(28,27,25,0.22)",
          }}
        />
        ) : (
        <CinematicHubLink
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            flexShrink: 0,
            minHeight: 40,
            padding: "6px 13px",
            borderRadius: 999,
            fontSize: 12,
            lineHeight: 1.2,
            fontWeight: 500,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            textDecoration: "none",
            color: "#f7f3eb", backgroundColor: "rgba(10,12,16,0.72)", border: "1px solid rgba(255,255,255,0.28)",
          }}
        />
        )}
      </div>
    </header>
  );
};

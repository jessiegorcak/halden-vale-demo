import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '#residences', label: 'Residences' },
  { href: '#virtual-tour', label: '360° Tour' },
  { href: '#floorplans', label: 'Floor Plans' },
  { href: '#calculator', label: 'Financing' },
  { href: '#neighbourhood', label: 'Coal Harbour' },
];

export const Navbar: React.FC<{ isDaylight?: boolean }> = ({ isDaylight = false }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const lightTop = isDaylight && !scrolled;

  return (
    <header
      style={{ backgroundColor: lightTop ? "rgba(255,255,255,0.88)" : "rgba(16,15,14,0.92)" }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-obsidian/95 backdrop-blur-md border-b border-travertine/10 py-3.5'
          : lightTop
            ? 'bg-white/70 backdrop-blur-md border-b border-obsidian/10 py-4'
            : 'bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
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

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`text-xs uppercase tracking-[0.18em] transition-colors ${
                lightTop
                  ? 'text-obsidian/80 hover:text-[#8c6a32]'
                  : 'text-travertine/75 hover:text-bronze'
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href="#showing"
            className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] border transition-all duration-300 ${
              lightTop
                ? 'border-obsidian bg-obsidian text-white hover:bg-[#8c6a32] hover:border-[#8c6a32]'
                : 'border-bronze/70 text-travertine hover:bg-bronze hover:text-obsidian'
            }`}
          >
            Private Showing
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`lg:hidden p-2 ${lightTop ? 'text-obsidian' : 'text-travertine/90 hover:text-bronze'}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-obsidian/95 backdrop-blur-lg border-b border-travertine/10 px-6 py-6 space-y-4">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-travertine/85 hover:text-bronze py-1"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#showing"
            onClick={() => setOpen(false)}
            className="inline-block mt-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] border border-bronze text-travertine"
          >
            Book Private Showing
          </a>
        </div>
      )}
    </header>
  );
};

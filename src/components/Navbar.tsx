import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '#residences', label: 'Residences' },
  { href: '#virtual-tour', label: '360° Tour' },
  { href: '#floorplans', label: 'Floor Plans' },
  { href: '#calculator', label: 'Financing' },
  { href: '#neighbourhood', label: 'Coal Harbour' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-obsidian/88 backdrop-blur-md border-b border-travertine/10 py-3.5'
          : 'bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
        <a href="#top" className="group flex items-baseline gap-3">
          <span className="font-serif text-xl sm:text-2xl tracking-[0.14em] text-travertine font-normal">
            HALDEN <span className="text-bronze italic font-light">&amp;</span> VALE
          </span>
          <span className="hidden md:inline-block font-mono text-[10px] tracking-[0.22em] text-travertine/55 uppercase">
            Coal Harbour
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-xs uppercase tracking-[0.18em] text-travertine/75 hover:text-bronze transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href="#showing"
            className="px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] border border-bronze/70 text-travertine hover:bg-bronze hover:text-obsidian transition-all duration-300"
          >
            Private Showing
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 text-travertine/90 hover:text-bronze"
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

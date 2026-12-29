import React, { useState } from 'react';
import { NEIGHBOURHOOD_POIS, NeighbourhoodPoi } from '../data/residences';
import { MapPin, Navigation, Clock } from 'lucide-react';

const CATEGORIES = [
  'All',
  'Marina & Seawall',
  'Dining',
  'Aviation & Transit',
  'Culture & Luxury',
  'Wellness',
] as const;

export const NeighbourhoodMap: React.FC = () => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selected, setSelected] = useState<NeighbourhoodPoi>(NEIGHBOURHOOD_POIS[0]);

  const filtered =
    category === 'All'
      ? NEIGHBOURHOOD_POIS
      : NEIGHBOURHOOD_POIS.filter((p) => p.category === category);

  return (
    <section id="neighbourhood" className="bg-obsidian text-travertine py-20 sm:py-28 border-b hairline-dark">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-bronze mb-3">
              05 / Coal Harbour · Waterfront Cartography
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05]">
              At the Edge of Forest &amp; Harbour
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-travertine/70 font-light leading-relaxed">
              Positioned where Coal Harbour’s deep-water yacht slips meet the entrance to Stanley Park — steps from floatplanes, Michelin-calibre dining, and Alberni Street’s luxury corridor.
            </p>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  const next = cat === 'All' ? NEIGHBOURHOOD_POIS[0] : NEIGHBOURHOOD_POIS.find((p) => p.category === cat);
                  if (next) setSelected(next);
                }}
                className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                  active
                    ? 'bg-bronze text-obsidian border-bronze font-medium'
                    : 'bg-basalt text-travertine/70 border-travertine/15 hover:border-bronze/60 hover:text-travertine'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Custom Editorial Vector Map */}
          <div className="lg:col-span-8 relative aspect-[16/10] w-full bg-[#0A0D12] border border-travertine/15 overflow-hidden">
            <svg
              viewBox="0 0 100 62"
              className="w-full h-full"
              role="img"
              aria-label="Stylized waterfront map of Coal Harbour, Vancouver showing Halden & Vale Residences and nearby amenities"
            >
              {/* Burrard Inlet Water */}
              <rect width="100" height="62" fill="#0B131E" />

              {/* Subtle Bathymetry Water Contours */}
              <path d="M 0 12 Q 35 16 70 10 T 100 14" fill="none" stroke="rgba(184,150,90,0.08)" strokeWidth="0.3" />
              <path d="M 0 22 Q 40 26 78 20 T 100 25" fill="none" stroke="rgba(184,150,90,0.07)" strokeWidth="0.3" />

              {/* Stanley Park Peninsula (Left) */}
              <path
                d="M 0 0 L 28 0 Q 34 15 26 27 Q 22 33 27 40 L 0 42 Z"
                fill="#111C18"
                stroke="rgba(184,150,90,0.22)"
                strokeWidth="0.35"
              />
              <text x="11" y="18" fill="rgba(245,242,236,0.38)" fontSize="2.2" letterSpacing="0.5" fontFamily="JetBrains Mono">
                STANLEY PARK
              </text>

              {/* Downtown Coal Harbour Shoreline & Urban Grid */}
              <path
                d="M 0 42 L 27 40 Q 36 33 48 34 Q 62 35 76 39 L 100 44 L 100 62 L 0 62 Z"
                fill="#13151A"
                stroke="rgba(245,242,236,0.22)"
                strokeWidth="0.4"
              />

              {/* Seawall Promenade Highlight */}
              <path
                d="M 19 25 Q 24 34 35 34 Q 52 34 75 39 L 94 43"
                fill="none"
                stroke="#B8965A"
                strokeWidth="0.45"
                strokeDasharray="1.2 0.8"
                opacity="0.7"
              />

              {/* Subtle Street Grid Lines (W Georgia, Alberni, Robson, Burrard) */}
              <g stroke="rgba(245,242,236,0.08)" strokeWidth="0.28">
                <line x1="25" y1="45" x2="96" y2="52" />
                <line x1="22" y1="51" x2="94" y2="58" />
                <line x1="18" y1="57" x2="88" y2="62" />
                <line x1="42" y1="35" x2="36" y2="62" />
                <line x1="56" y1="36" x2="50" y2="62" />
                <line x1="70" y1="38" x2="64" y2="62" />
                <line x1="84" y1="41" x2="78" y2="62" />
              </g>

              {/* Distance Radii centered on Halden & Vale (x=46, y=36) */}
              <circle cx="46" cy="36" r="10" fill="none" stroke="rgba(184,150,90,0.22)" strokeWidth="0.25" strokeDasharray="0.8 0.8" />
              <circle cx="46" cy="36" r="22" fill="none" stroke="rgba(184,150,90,0.14)" strokeWidth="0.25" strokeDasharray="0.8 0.8" />

              {/* Water & District Labels */}
              <text x="58" y="14" fill="rgba(245,242,236,0.32)" fontSize="2.3" letterSpacing="0.8" fontFamily="JetBrains Mono">
                BURRARD INLET
              </text>
              <text x="39" y="50" fill="rgba(245,242,236,0.25)" fontSize="1.7" letterSpacing="0.3" fontFamily="JetBrains Mono">
                W GEORGIA ST
              </text>
              <text x="49" y="56" fill="rgba(245,242,236,0.25)" fontSize="1.7" letterSpacing="0.3" fontFamily="JetBrains Mono">
                ALBERNI LUXURY CORRIDOR
              </text>
            </svg>

            {/* Halden & Vale Primary Beacon (46%, 58% -> scaled cleanly to map) */}
            <div
              style={{ left: '46%', top: '56%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none flex flex-col items-center"
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-bronze opacity-60 animate-ping" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-bronze border-2 border-travertine" />
              </span>
              <span className="mt-1.5 px-2.5 py-0.5 bg-obsidian/95 border border-bronze text-[9px] font-mono uppercase tracking-[0.18em] text-travertine whitespace-nowrap shadow-xl">
                Halden &amp; Vale
              </span>
            </div>

            {/* Interactive Amenity Pins */}
            {filtered.map((poi) => {
              const isSelected = selected.id === poi.id;
              return (
                <button
                  key={poi.id}
                  type="button"
                  onClick={() => setSelected(poi)}
                  style={{ left: `${poi.x}%`, top: `${poi.y}%` }}
                  aria-label={`${poi.name} — ${poi.time}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all focus:outline-none ${
                    isSelected ? 'z-30 scale-110' : 'z-10 hover:scale-110'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? 'bg-travertine text-obsidian border-bronze shadow-[0_0_20px_rgba(184,150,90,0.7)]'
                        : 'bg-obsidian/90 text-bronze border-travertine/35 hover:border-bronze'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}

            <div className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-[0.2em] text-travertine/55">
              49.2909° N, 123.1281° W · COAL HARBOUR
            </div>
          </div>

          {/* Curated Landmark List & Active Focus Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-basalt border border-bronze/50 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                {selected.category}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-travertine mt-1">
                {selected.name}
              </h3>
              <div className="flex items-center gap-4 mt-3 font-mono text-xs text-travertine/75">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-bronze" />
                  {selected.time}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-bronze" />
                  {selected.distance}
                </span>
              </div>
              <p className="text-sm text-travertine/75 font-light leading-relaxed mt-4">
                {selected.note}
              </p>
            </div>

            <div className="divide-y divide-travertine/10 border border-travertine/12 bg-basalt/50 max-h-[300px] overflow-y-auto">
              {filtered.map((poi) => {
                const active = selected.id === poi.id;
                return (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => setSelected(poi)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                      active ? 'bg-bronze/15 text-travertine' : 'hover:bg-travertine/5 text-travertine/75'
                    }`}
                  >
                    <span className="text-xs sm:text-sm truncate">{poi.name}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-bronze shrink-0">
                      {poi.time}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

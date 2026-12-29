import React, { useState } from 'react';
import { FLOOR_TIERS, FloorTier } from '../data/residences';
import { ArrowUpRight, Compass, Layers, Sparkles } from 'lucide-react';

interface Props {
  onSelectPlan: (planId: string) => void;
  onLoadCalculator: (tier: FloorTier) => void;
  onRequestShowing: (residenceName: string) => void;
}

export const TowerFloorSelector: React.FC<Props> = ({
  onSelectPlan,
  onLoadCalculator,
  onRequestShowing,
}) => {
  const [selectedId, setSelectedId] = useState<string>(FLOOR_TIERS[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeTier =
    FLOOR_TIERS.find((t) => t.id === (hoveredId || selectedId)) || FLOOR_TIERS[0];

  return (
    <section id="residences" className="bg-travertine text-ink py-20 sm:py-28 border-b hairline-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Editorial Header */}
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-brass mb-3">
              01 / Interactive Elevation &amp; Availability
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05] text-ink">
              Select Your Horizon
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-stone font-light leading-relaxed">
              Hover or tap any architectural band on the Coal Harbour elevation to inspect live residence availability, CAD pricing, ceiling heights, and private terrace proportions.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive Rendered Tower Elevation */}
          <div className="lg:col-span-6 relative">
            <div className="relative overflow-hidden bg-obsidian shadow-2xl border border-ink/10 aspect-[3/4] max-h-[760px] mx-auto">
              <img
                src="/media/tower-elevation.webp"
                alt="Halden & Vale 42-storey architectural elevation in Coal Harbour, Vancouver"
                width={1080}
                height={1440}
                loading="lazy"
                className="w-full h-full object-cover select-none"
              />

              {/* Subtle architectural grid overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/45 via-transparent to-obsidian/20 pointer-events-none" />

              {/* Interactive Floor Bands mapped to the tower facade */}
              {FLOOR_TIERS.map((tier) => {
                const isActive = activeTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(tier.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setSelectedId(tier.id)}
                    onClick={() => setSelectedId(tier.id)}
                    style={{
                      top: `${tier.topPct}%`,
                      height: `${tier.heightPct}%`,
                    }}
                    aria-label={`${tier.name}, ${tier.levels}, ${tier.priceLabel}`}
                    className="group absolute inset-x-0 flex items-center focus:outline-none cursor-pointer"
                  >
                    {/* Tower Facade Highlight Box (aligned to tower silhouette x: 34%..66%) */}
                    <div
                      className={`absolute left-[34%] right-[34%] inset-y-[2px] transition-all duration-300 border ${
                        isActive
                          ? 'bg-bronze/35 border-bronze shadow-[0_0_24px_rgba(184,150,90,0.45)]'
                          : 'bg-transparent border-transparent group-hover:bg-bronze/20 group-hover:border-bronze/70'
                      }`}
                    />

                    {/* Horizontal Datum Line & Elevation Label */}
                    <div
                      className={`hidden sm:flex items-center transition-all duration-300 pl-4 ${
                        isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
                      }`}
                    >
                      <span
                        className={`px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] uppercase backdrop-blur-md border ${
                          isActive
                            ? 'bg-obsidian/90 text-bronze border-bronze'
                            : 'bg-obsidian/65 text-travertine/85 border-travertine/20'
                        }`}
                      >
                        {tier.levels}
                      </span>
                      <span
                        className={`h-[1px] transition-all duration-300 ${
                          isActive ? 'w-12 bg-bronze' : 'w-6 bg-travertine/40'
                        }`}
                      />
                    </div>

                    {/* Right Price Callout Pill on active */}
                    <div
                      className={`ml-auto pr-4 transition-all duration-300 ${
                        isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
                      }`}
                    >
                      <span className="px-2.5 py-1 bg-obsidian/90 backdrop-blur-md border border-bronze/70 font-mono text-[11px] text-travertine">
                        {tier.priceLabel}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Bottom Elevation Caption */}
              <div className="absolute bottom-3 inset-x-4 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-travertine/80 pointer-events-none">
                <span>SOUTH-WEST ELEVATION</span>
                <span>42 STOREYS · 468 FT</span>
              </div>
            </div>
          </div>

          {/* Architectural Specification Dossier */}
          <div className="lg:col-span-6 space-y-6">
            {/* Compact Tier Selector Pills (great for mobile & quick compare) */}
            <div className="flex flex-wrap gap-2">
              {FLOOR_TIERS.map((tier) => {
                const active = activeTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedId(tier.id)}
                    className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                      active
                        ? 'bg-ink text-travertine border-ink'
                        : 'bg-limestone text-stone border-ink/15 hover:border-brass hover:text-ink'
                    }`}
                  >
                    {tier.levels}
                  </button>
                );
              })}
            </div>

            {/* Active Tier Dossier Card */}
            <div className="bg-limestone border border-ink/12 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b hairline-light">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass">
                    {activeTier.levels}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-normal text-ink mt-1">
                    {activeTier.name}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] border ${
                    activeTier.status === 'Last Residence'
                      ? 'bg-brass/15 text-brass border-brass/50'
                      : 'bg-emerald-900/10 text-emerald-900 border-emerald-900/25'
                  }`}
                >
                  {activeTier.availableCount} of {activeTier.totalCount} Available
                </span>
              </div>

              {/* Price + Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-12 gap-5 py-6 border-b hairline-light">
                <div className="sm:col-span-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                    Starting CAD
                  </p>
                  <p className="font-serif text-2xl text-ink mt-1 whitespace-nowrap">
                    {activeTier.priceLabel}
                  </p>
                </div>
                <div className="sm:col-span-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                    Interior
                  </p>
                  <p className="font-mono text-sm text-ink mt-2 whitespace-nowrap">
                    {activeTier.interiorSqFt.toLocaleString()} sq ft
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                    Exterior
                  </p>
                  <p className="font-mono text-sm text-ink mt-2 whitespace-nowrap">
                    {activeTier.terraceSqFt.toLocaleString()} sq ft
                  </p>
                </div>
                <div className="sm:col-span-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                    Layout
                  </p>
                  <p className="font-mono text-sm text-ink mt-2">{activeTier.beds}</p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-stone font-light leading-relaxed py-5">
                {activeTier.summary}
              </p>

              {/* Technical Specs */}
              <div className="grid sm:grid-cols-2 gap-3 pb-6 border-b hairline-light text-xs text-ink/85">
                <div className="flex items-center gap-2.5">
                  <Compass className="w-4 h-4 text-brass shrink-0" />
                  <span>{activeTier.exposure}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-brass shrink-0" />
                  <span>{activeTier.ceilingHeight}</span>
                </div>
              </div>

              {/* Architectural Highlights */}
              <ul className="py-5 space-y-2.5">
                {activeTier.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-ink/85 font-light">
                    <Sparkles className="w-3.5 h-3.5 text-brass mt-1 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {/* Action Bar */}
              <div className="pt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPlan(activeTier.planId)}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-ink text-travertine text-xs uppercase tracking-[0.18em] hover:bg-brass transition-colors"
                >
                  <span>Inspect Floor Plan</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onLoadCalculator(activeTier)}
                  className="px-5 py-3 border border-ink/25 text-ink text-xs uppercase tracking-[0.18em] hover:border-brass hover:text-brass transition-colors"
                >
                  Estimate Mortgage
                </button>
                <button
                  type="button"
                  onClick={() => onRequestShowing(`${activeTier.name} (${activeTier.levels})`)}
                  className="px-5 py-3 border border-brass/60 text-brass text-xs uppercase tracking-[0.18em] hover:bg-brass hover:text-travertine transition-colors"
                >
                  Book Showing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

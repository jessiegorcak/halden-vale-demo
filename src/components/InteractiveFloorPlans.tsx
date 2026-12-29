import React, { useEffect, useState } from 'react';
import { FLOOR_PLANS, FloorPlanRoom } from '../data/residences';
import { Compass, Ruler } from 'lucide-react';

interface Props {
  selectedPlanId: string;
  onChangePlan: (planId: string) => void;
  onRequestShowing: (residenceName: string) => void;
}

export const InteractiveFloorPlans: React.FC<Props> = ({
  selectedPlanId,
  onChangePlan,
  onRequestShowing,
}) => {
  const plan = FLOOR_PLANS.find((p) => p.id === selectedPlanId) || FLOOR_PLANS[0];
  const [activeRoom, setActiveRoom] = useState<FloorPlanRoom>(plan.rooms[0]);

  useEffect(() => {
    setActiveRoom(plan.rooms[0]);
  }, [plan.id]);

  return (
    <section id="floorplans" className="bg-limestone text-ink py-20 sm:py-28 border-b hairline-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-brass mb-3">
              03 / Architectural Floor Plans &amp; Spatial Hotspots
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05]">
              Precision Proportions
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2">
            {FLOOR_PLANS.map((p) => {
              const active = p.id === plan.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onChangePlan(p.id)}
                  className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] border transition-all ${
                    active
                      ? 'bg-ink text-travertine border-ink'
                      : 'bg-travertine text-stone border-ink/15 hover:border-brass hover:text-ink'
                  }`}
                >
                  {p.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* CAD Architectural Blueprint with Interactive Hotspots */}
          <div className="lg:col-span-7 bg-obsidian text-travertine p-6 sm:p-8 border border-ink/15 relative">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b hairline-dark">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                  {plan.code} · {plan.levels}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-light mt-0.5">{plan.title}</h3>
              </div>
              <div className="flex items-center gap-5 font-mono text-xs text-travertine/80">
                <span>{plan.interiorSqFt.toLocaleString()} SQ FT INT</span>
                <span className="text-bronze">{plan.terraceSqFt.toLocaleString()} SQ FT EXT</span>
              </div>
            </div>

            {/* Precision Architectural Blueprint Container */}
            <div className="relative aspect-[4/3] w-full bg-[#101216] border border-travertine/10 overflow-hidden">
              <svg
                viewBox="0 0 100 75"
                className="w-full h-full"
                role="img"
                aria-label={`Architectural floor plan for ${plan.title}`}
              >
                {/* Subtle CAD Grid */}
                <defs>
                  <pattern id="cadGrid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(245,242,236,0.04)" strokeWidth="0.15" />
                  </pattern>
                </defs>
                <rect width="100" height="75" fill="url(#cadGrid)" />

                {/* Curved Waterfront Cantilevered Terrace Arc */}
                <path
                  d="M 10 18 Q 50 4 90 18 L 90 22 Q 50 10 10 22 Z"
                  fill="rgba(184,150,90,0.08)"
                  stroke="#B8965A"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 0.8"
                />
                <text x="50" y="13.5" textAnchor="middle" fill="#B8965A" fontSize="2.1" letterSpacing="0.4" fontFamily="JetBrains Mono">
                  CANTILEVERED WATERFRONT LOGGIA / BURRARD INLET EXPOSURE
                </text>

                {/* Exterior Glazed Curtain Wall Shell */}
                <path
                  d="M 10 22 Q 50 10 90 22 L 90 66 L 10 66 Z"
                  fill="rgba(245,242,236,0.025)"
                  stroke="#F5F2EC"
                  strokeWidth="0.65"
                />

                {/* Interior Architectural Partitions */}
                {/* Great Room / Kitchen Divider */}
                <line x1="56" y1="18" x2="56" y2="46" stroke="rgba(245,242,236,0.35)" strokeWidth="0.35" />
                {/* Horizontal Gallery Corridor */}
                <line x1="10" y1="46" x2="90" y2="46" stroke="rgba(245,242,236,0.35)" strokeWidth="0.35" />
                {/* Primary Suite / Secondary Suite Wall */}
                <line x1="48" y1="46" x2="48" y2="66" stroke="rgba(245,242,236,0.35)" strokeWidth="0.35" />
                {/* Private Elevator Core & Foyer */}
                <rect x="74" y="49" width="14" height="15" fill="rgba(184,150,90,0.07)" stroke="rgba(245,242,236,0.45)" strokeWidth="0.35" />
                <text x="81" y="57" textAnchor="middle" fill="rgba(245,242,236,0.6)" fontSize="1.9" fontFamily="JetBrains Mono">
                  PRIVATE LIFT
                </text>

                {/* Architectural Furniture Outlines */}
                {/* Kitchen Island */}
                <rect x="63" y="27" width="17" height="5.5" rx="0.6" fill="none" stroke="rgba(184,150,90,0.65)" strokeWidth="0.3" />
                {/* Great Room Curved Sofa & Hearth */}
                <rect x="26" y="23" width="16" height="2" fill="rgba(184,150,90,0.4)" />
                <path d="M 21 36 Q 34 42 46 35" fill="none" stroke="rgba(245,242,236,0.35)" strokeWidth="0.45" />
                <circle cx="34" cy="33" r="3" fill="none" stroke="rgba(245,242,236,0.28)" strokeWidth="0.3" />
                {/* Primary Bed */}
                <rect x="16" y="52" width="11" height="9" fill="none" stroke="rgba(245,242,236,0.32)" strokeWidth="0.3" />
                {/* Secondary Suite */}
                <rect x="54" y="52" width="9" height="8" fill="none" stroke="rgba(245,242,236,0.28)" strokeWidth="0.3" />

                {/* Subtle Room Labels */}
                <text x="33" y="43" textAnchor="middle" fill="rgba(245,242,236,0.45)" fontSize="2" fontFamily="JetBrains Mono">GREAT ROOM</text>
                <text x="72" y="43" textAnchor="middle" fill="rgba(245,242,236,0.45)" fontSize="2" fontFamily="JetBrains Mono">CULINARY WING</text>
                <text x="28" y="63.5" textAnchor="middle" fill="rgba(245,242,236,0.45)" fontSize="2" fontFamily="JetBrains Mono">PRIMARY SUITE</text>
                <text x="61" y="63.5" textAnchor="middle" fill="rgba(245,242,236,0.45)" fontSize="2" fontFamily="JetBrains Mono">GUEST SUITE</text>

                {/* Compass Rose */}
                <g transform="translate(91, 9)">
                  <circle cx="0" cy="0" r="3.6" fill="none" stroke="rgba(184,150,90,0.5)" strokeWidth="0.25" />
                  <path d="M 0 -3 L 0.9 0 L 0 3 L -0.9 0 Z" fill="#B8965A" />
                  <text x="0" y="-4.5" textAnchor="middle" fill="#B8965A" fontSize="2.1" fontFamily="JetBrains Mono">N</text>
                </g>
              </svg>

              {/* Clickable Room Hotspots */}
              {plan.rooms.map((rm, idx) => {
                const selected = activeRoom.id === rm.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => setActiveRoom(rm)}
                    style={{ left: `${rm.x}%`, top: `${rm.y}%` }}
                    aria-label={`Inspect ${rm.name}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 transition-all focus:outline-none ${
                      selected ? 'z-20 scale-105' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] border transition-colors ${
                        selected
                          ? 'bg-bronze text-obsidian border-travertine font-semibold shadow-[0_0_20px_rgba(184,150,90,0.75)]'
                          : 'bg-obsidian/90 text-bronze border-bronze/70 hover:bg-bronze hover:text-obsidian'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-travertine/60">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-bronze" />
                Exposure: {plan.exposure}
              </span>
              <span>Click numbered pins to inspect finishes &amp; dimensions</span>
            </div>
          </div>

          {/* Selected Room Architectural Preview & Specs */}
          <div className="lg:col-span-5 space-y-5">
            {/* Room Quick Tabs */}
            <div className="grid grid-cols-2 gap-2">
              {plan.rooms.map((rm, idx) => {
                const selected = activeRoom.id === rm.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => setActiveRoom(rm)}
                    className={`text-left px-3.5 py-2.5 border transition-colors ${
                      selected
                        ? 'bg-ink text-travertine border-ink'
                        : 'bg-travertine text-ink border-ink/12 hover:border-brass'
                    }`}
                  >
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-bronze">
                      0{idx + 1} · {rm.dimensions}
                    </span>
                    <span className="block text-xs font-medium mt-0.5 truncate">{rm.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Photoreal Room Card */}
            <div className="bg-travertine border border-ink/12 overflow-hidden">
              <div className="aspect-[16/10] w-full overflow-hidden bg-obsidian">
                <img
                  src={activeRoom.previewImage}
                  alt={activeRoom.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-serif text-2xl sm:text-3xl text-ink">{activeRoom.name}</h4>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-brass">
                    <Ruler className="w-3.5 h-3.5" />
                    {activeRoom.dimensions}
                  </span>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone mt-2">
                  Finish Palette: {activeRoom.finish}
                </p>
                <p className="text-sm text-stone font-light leading-relaxed mt-3">
                  {activeRoom.description}
                </p>

                <div className="mt-6 pt-5 border-t hairline-light flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                      Offering Price
                    </p>
                    <p className="font-serif text-2xl text-ink">{plan.priceLabel} CAD</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestShowing(`${plan.title} (${plan.code})`)}
                    className="px-5 py-2.5 bg-ink text-travertine text-xs uppercase tracking-[0.18em] hover:bg-brass transition-colors"
                  >
                    Request Plan PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

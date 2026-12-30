import { CinematicPolishLayer } from './components/CinematicPolishLayer';
import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { DroneScrollHero, type Atmosphere } from './components/DroneScrollHero';
import { TowerFloorSelector } from './components/TowerFloorSelector';
import { PanoramaTour } from './components/PanoramaTour';
import { InteractiveFloorPlans } from './components/InteractiveFloorPlans';
import { MortgageCalculator } from './components/MortgageCalculator';
import { NeighbourhoodMap } from './components/NeighbourhoodMap';
import { PrivateShowingForm } from './components/PrivateShowingForm';
import { FLOOR_TIERS, FloorTier } from './data/residences';
import { HubReturnPill } from "./components/HubReturnPill";
import { ClutchConciergeDock } from "./components/ClutchConciergeDock";

const VALID_MODES: Atmosphere[] = ['morning', 'midday', 'golden', 'night'];

export function App() {
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('golden');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('crown-41');
  const [calcPrice, setCalcPrice] = useState<number>(FLOOR_TIERS[2].priceCad);
  const [calcSqFt, setCalcSqFt] = useState<number>(FLOOR_TIERS[2].interiorSqFt);
  const [preselectedResidence, setPreselectedResidence] = useState<string>(
    `${FLOOR_TIERS[0].name} (${FLOOR_TIERS[0].levels})`
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('halden-vale:time-of-day:v2') as Atmosphere | null;
      if (saved && VALID_MODES.includes(saved)) setAtmosphere(saved);
    } catch {
      // ignore
    }
  }, []);

  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    document.getElementById('floorplans')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLoadCalculator = (tier: FloorTier) => {
    setCalcPrice(tier.priceCad);
    setCalcSqFt(tier.interiorSqFt);
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRequestShowing = (residenceName: string) => {
    setPreselectedResidence(residenceName);
    document.getElementById('showing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const isDaylight = atmosphere === 'morning' || atmosphere === 'midday';

  return (
    <div className="min-h-screen bg-obsidian text-travertine">
      <CinematicPolishLayer />
      <Navbar isDaylight={isDaylight} />
        <HubReturnPill />
      <main>
        <DroneScrollHero atmosphere={atmosphere} onAtmosphereChange={setAtmosphere} />

        {/* Architectural Manifesto Strip */}
        <section className="bg-obsidian text-travertine py-16 sm:py-20 border-b hairline-dark">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-bronze mb-2">
                Architectural Monograph
              </p>
              <p className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                48 Residences. <span className="italic text-travertine/75">Zero Compromise.</span>
              </p>
            </div>
            <div className="md:col-span-7 grid grid-cols-3 gap-6 border-t md:border-t-0 md:border-l hairline-dark pt-6 md:pt-0 md:pl-10">
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-bronze">42</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-travertine/60 mt-1">
                  Sculpted Storeys
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-bronze">270°</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-travertine/60 mt-1">
                  Min. Water Exposure
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-bronze">2027</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-travertine/60 mt-1">
                  Private Completion
                </p>
              </div>
            </div>
          </div>
        </section>

        <TowerFloorSelector
          onSelectPlan={handleSelectPlan}
          onLoadCalculator={handleLoadCalculator}
          onRequestShowing={handleRequestShowing}
        />

        <PanoramaTour />

        <InteractiveFloorPlans
          selectedPlanId={selectedPlanId}
          onChangePlan={setSelectedPlanId}
          onRequestShowing={handleRequestShowing}
        />

        <MortgageCalculator initialPrice={calcPrice} initialSqFt={calcSqFt} />

        <NeighbourhoodMap />

        <PrivateShowingForm preselectedResidence={preselectedResidence} />
      </main>

      {/* Editorial Footer */}
      <footer className="bg-obsidian text-travertine/70 border-t hairline-dark py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl tracking-[0.14em] text-travertine">
              HALDEN <span className="text-bronze italic">&amp;</span> VALE
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-travertine/50 mt-1">
              1188 West Waterfront Promenade · Coal Harbour, Vancouver, BC
            </p>
          </div>
          <div className="text-xs font-light text-travertine/55 md:text-right space-y-1">
            <p>
              Interactive 3D &amp; Spatial Real Estate Showcase engineered by{' '}
              <a
                href="https://clutchscale.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-bronze underline decoration-bronze/50 underline-offset-4 hover:text-travertine hover:decoration-travertine transition-colors"
              >
                ClutchScale AI
              </a>
            </p>
            <p className="text-[11px] text-travertine/40">
              Fictional luxury development portfolio concept. Renderings &amp; pricing for demonstration purposes.
            </p>
          </div>
        </div>
      </footer>
      <ClutchConciergeDock
        brandSlug="halden"
        brandName="Halden & Vale"
        tagline="Private Residences Concierge"
        accent="#C5A36A"
        theme="dark"
        apiUrl="https://signature-3d-web-production.up.railway.app/api/concierge"
        services={[
          { name: "Private Architectural Residence Tour", price: "By Appointment" },
          { name: "Crown Collection Penthouse Dossier", price: "$6.8M+ CAD" },
          { name: "Sky Residence Floorplan Review", price: "$3.4M+ CAD" },
        ]}
        quickPrompts={[
          "Tell me about the available residences and views",
          "Can I book a private showing?",
          "What makes Halden & Vale unique?",
        ]}
        ctaLabel="Schedule Private Showing"
      />
    </div>
  );
}

export default App;

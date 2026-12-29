import React, { useEffect, useRef, useState } from 'react';
import { Sun, Sunset, Moon, ArrowDown } from 'lucide-react';

type Atmosphere = 'golden' | 'morning' | 'night';

const FRAME_COUNT = 56;

const ATMOSPHERE_META: Record<
  Atmosphere,
  {
    label: string;
    telemetry: string;
    temp: string;
    still: string;
    caption: string;
  }
> = {
  golden: {
    label: 'Golden Hour',
    telemetry: 'SUN 11° WSW · DRONE APPROACH',
    temp: '2,900K',
    still: '/media/hero-golden-start.webp',
    caption: 'Scroll to glide from Burrard Inlet to the cantilevered penthouse crown.',
  },
  morning: {
    label: 'Coastal Morning',
    telemetry: 'SUN 44° ESE · CLEAR ALPINE',
    temp: '5,600K',
    still: '/media/hero-morning.webp',
    caption: 'Crisp Pacific morning light over snow-dusted North Shore peaks.',
  },
  night: {
    label: 'Harbour Night',
    telemetry: 'BLUE HOUR · ARCHITECTURAL GLOW',
    temp: '2,700K',
    still: '/media/hero-night.webp',
    caption: 'Warm travertine interiors reflecting across the calm waters of Coal Harbour.',
  },
};

export const DroneScrollHero: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(FRAME_COUNT).fill(null));
  const lastDrawnFrame = useRef<number>(-1);

  const [atmosphere, setAtmosphere] = useState<Atmosphere>('golden');
  const [progress, setProgress] = useState(0);
  const [framesReady, setFramesReady] = useState(false);

  // Draw helper with object-fit: cover math
  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Find closest loaded frame at or before index
    let img = framesRef.current[index];
    if (!img) {
      for (let i = index; i >= 0; i--) {
        if (framesRef.current[i]) {
          img = framesRef.current[i];
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const scale = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (targetW - drawW) / 2;
    const dy = (targetH - drawH) / 2;

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, dx, dy, drawW, drawH);
    lastDrawnFrame.current = index;
  };

  // Progressive non-blocking frame preload after initial paint
  useEffect(() => {
    let cancelled = false;
    const startLoading = () => {
      // Load key stride frames first (every 4th), then fill in the rest
      const order: number[] = [];
      for (let i = 0; i < FRAME_COUNT; i += 4) order.push(i);
      for (let i = 0; i < FRAME_COUNT; i++) {
        if (i % 4 !== 0) order.push(i);
      }

      let cursor = 0;
      const concurrency = 4;

      const next = () => {
        if (cancelled || cursor >= order.length) return;
        const idx = order[cursor++];
        const img = new Image();
        img.decoding = 'async';
        img.src = `/media/frames/frame_${String(idx + 1).padStart(3, '0')}.webp`;
        img.onload = () => {
          if (cancelled) return;
          framesRef.current[idx] = img;
          if (idx === 0) {
            setFramesReady(true);
            drawFrame(0);
          }
          next();
        };
        img.onerror = () => next();
      };

      for (let c = 0; c < concurrency; c++) next();
    };

    const timer = window.setTimeout(startLoading, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Scroll listener to scrub frames smoothly
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(raw);

      if (atmosphere === 'golden') {
        const frameIdx = Math.min(FRAME_COUNT - 1, Math.round(raw * (FRAME_COUNT - 1)));
        if (frameIdx !== lastDrawnFrame.current) {
          drawFrame(frameIdx);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      lastDrawnFrame.current = -1;
      onScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    update();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [atmosphere]);

  const altitudeFt = Math.round(84 + progress * 372);
  const meta = ATMOSPHERE_META[atmosphere];

  // Editorial title fades out gently as drone glides closer, then reveals crown caption
  const introOpacity = Math.max(0, 1 - progress * 2.4);
  const crownOpacity = Math.min(1, Math.max(0, (progress - 0.58) * 3.0));

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-[240vh] bg-obsidian"
      aria-label="Halden & Vale Residences Aerial Approach"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* High-priority LCP poster image always underneath */}
        <img
          src="/media/hero-golden-start.webp"
          alt="Halden & Vale Residences 42-storey glass and limestone waterfront tower in Coal Harbour, Vancouver at golden hour"
          width={1600}
          height={900}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Scroll-scrubbed Golden Hour Drone Sequence Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
            atmosphere === 'golden' && framesReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Morning & Night Atmospheric Crossfade Layers (exact same camera alignment) */}
        <img
          src="/media/hero-morning.webp"
          alt="Halden & Vale Residences in crisp Pacific Northwest morning light"
          width={1600}
          height={900}
          loading="lazy"
          style={{
            transform: `scale(${1 + progress * 0.08})`,
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${
            atmosphere === 'morning' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
        <img
          src="/media/hero-night.webp"
          alt="Halden & Vale Residences illuminated at twilight blue hour over Coal Harbour"
          width={1600}
          height={900}
          loading="lazy"
          style={{
            transform: `scale(${1 + progress * 0.08})`,
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${
            atmosphere === 'night' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Architectural vignette gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-obsidian/45 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/55 via-transparent to-transparent pointer-events-none" />

        {/* Opening Editorial Headline */}
        <div
          style={{ opacity: introOpacity, transform: `translateY(${-progress * 36}px)` }}
          className="absolute inset-0 flex flex-col justify-end pb-28 sm:pb-32 px-5 sm:px-8 max-w-7xl mx-auto pointer-events-none"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze mb-4">
            1188 West Waterfront Promenade · Coal Harbour, Vancouver
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.75rem] font-light leading-[1.03] text-travertine max-w-3xl">
            Sculpted Glass, <br />
            <span className="italic text-travertine/90">Suspended Above the Inlet.</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-travertine/80 max-w-xl font-light leading-relaxed">
            Forty-eight private waterfront residences crafted in Roman travertine, curved low-iron glass, and acoustic European oak — rising 42 storeys above Burrard Inlet.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4 pointer-events-auto">
            <a
              href="#residences"
              className="px-6 py-3 bg-bronze text-obsidian text-xs uppercase tracking-[0.2em] font-medium hover:bg-travertine transition-colors"
            >
              Explore Floor Tiers
            </a>
            <a
              href="#virtual-tour"
              className="px-6 py-3 border border-travertine/40 text-travertine text-xs uppercase tracking-[0.2em] hover:border-bronze hover:text-bronze transition-colors backdrop-blur-sm"
            >
              Enter 360° Penthouse Tour
            </a>
          </div>
        </div>

        {/* Crown Arrival Callout (appears at end of drone fly-in) */}
        <div
          style={{ opacity: crownOpacity }}
          className="absolute inset-x-0 bottom-28 sm:bottom-32 px-5 sm:px-8 max-w-7xl mx-auto pointer-events-none"
        >
          <div className="max-w-lg bg-obsidian/65 backdrop-blur-md border border-travertine/15 p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-bronze">
              Levels 41 – 42 · The Crown Duplex
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-travertine mt-1.5 font-light">
              Cantilevered Sky Terraces at 456 Feet
            </p>
            <p className="text-xs sm:text-sm text-travertine/75 mt-2 font-light leading-relaxed">
              Every upper residence wraps 270° to 360° around Burrard Inlet, Stanley Park, and the North Shore peaks with zero structural corner columns.
            </p>
          </div>
        </div>

        {/* Bottom HUD: Atmosphere Toggle + Drone Telemetry */}
        <div className="absolute inset-x-0 bottom-0 border-t border-travertine/12 bg-obsidian/70 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
            {/* Day / Golden / Night View Switcher */}
            <div className="flex items-center gap-1.5" role="group" aria-label="Lighting atmosphere">
              {(
                [
                  { id: 'morning', icon: Sun, label: 'Morning' },
                  { id: 'golden', icon: Sunset, label: 'Golden Hour' },
                  { id: 'night', icon: Moon, label: 'Harbour Night' },
                ] as const
              ).map(({ id, icon: Icon, label }) => {
                const active = atmosphere === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAtmosphere(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] transition-all ${
                      active
                        ? 'bg-bronze text-obsidian font-medium'
                        : 'text-travertine/70 hover:text-travertine bg-travertine/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Elevation & Scroll Telemetry */}
            <div className="hidden md:flex items-center gap-6 font-mono text-[10px] tracking-[0.18em] text-travertine/65">
              <span>{meta.telemetry}</span>
              <span className="text-bronze">ALT {altitudeFt} FT</span>
              <div className="w-28 h-[2px] bg-travertine/15 overflow-hidden">
                <div
                  className="h-full bg-bronze transition-all duration-100"
                  style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
                />
              </div>
            </div>

            <div className="hidden sm:flex md:hidden lg:flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-travertine/60">
              <span>Scroll to ascend</span>
              <ArrowDown className="w-3 h-3 text-bronze animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

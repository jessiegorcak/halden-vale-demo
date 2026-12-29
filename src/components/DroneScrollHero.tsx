import React, { useEffect, useRef, useState } from 'react';
import { Sunrise, Sun, Sunset, Moon, ArrowDown } from 'lucide-react';

export type Atmosphere = 'morning' | 'midday' | 'golden' | 'night';

const FRAME_COUNT = 56;
const STORAGE_KEY = 'halden-vale:time-of-day:v2';

const ATMOSPHERE_ORDER: Atmosphere[] = ['golden', 'morning', 'midday', 'night'];

const ATMOSPHERE_META: Record<
  Atmosphere,
  {
    label: string;
    shortLabel: string;
    telemetry: string;
    temp: string;
    still: string;
    alt: string;
    isDaylight: boolean;
  }
> = {
  morning: {
    label: 'Morning',
    shortLabel: 'Morning',
    telemetry: '08:30 AM · SUN 28° ESE · CLEAR ALPINE',
    temp: '5,400K',
    still: '/media/hero-morning.webp',
    alt: 'Halden & Vale Residences in bright sunlit Pacific Northwest morning light over Burrard Inlet',
    isDaylight: true,
  },
  midday: {
    label: 'Midday',
    shortLabel: 'Midday',
    telemetry: '01:00 PM · SUN 64° S · CRISP DAYLIGHT',
    temp: '6,200K',
    still: '/media/hero-midday.webp',
    alt: 'Halden & Vale Residences under vivid high-noon summer blue sky in Coal Harbour',
    isDaylight: true,
  },
  golden: {
    label: 'Golden Hour',
    shortLabel: 'Golden',
    telemetry: '07:15 PM · SUN 11° WSW · DRONE APPROACH',
    temp: '2,900K',
    still: '/media/hero-golden-start.webp',
    alt: 'Halden & Vale Residences 42-storey glass and limestone tower at golden hour',
    isDaylight: false,
  },
  night: {
    label: 'Harbour Night',
    shortLabel: 'Night',
    telemetry: '09:45 PM · BLUE HOUR · ARCHITECTURAL GLOW',
    temp: '2,700K',
    still: '/media/hero-night.webp',
    alt: 'Halden & Vale Residences illuminated at night over Coal Harbour',
    isDaylight: false,
  },
};

const ATMOSPHERE_ICONS: Record<Atmosphere, React.FC<{ className?: string }>> = {
  morning: Sunrise,
  midday: Sun,
  golden: Sunset,
  night: Moon,
};

interface DroneScrollHeroProps {
  atmosphere: Atmosphere;
  onAtmosphereChange: (next: Atmosphere) => void;
}

export const DroneScrollHero: React.FC<DroneScrollHeroProps> = ({
  atmosphere,
  onAtmosphereChange,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(FRAME_COUNT).fill(null));
  const lastDrawnFrame = useRef<number>(-1);
  const lastDrawnActualFrame = useRef<number>(-1);
  const targetFrameRef = useRef<number>(0);
  const loadedCountRef = useRef<number>(0);
  const preloadedRef = useRef<Set<Atmosphere>>(new Set(['golden']));
  const radioRefs = useRef<Record<Atmosphere, HTMLButtonElement | null>>({
    morning: null,
    midday: null,
    golden: null,
    night: null,
  });

  const [progress, setProgress] = useState(0);
  const [framesReady, setFramesReady] = useState(false);

  const preloadVariant = (id: Atmosphere) => {
    if (preloadedRef.current.has(id)) return;
    preloadedRef.current.add(id);
    const img = new Image();
    img.decoding = 'async';
    img.src = ATMOSPHERE_META[id].still;
  };

  // Lazily preload inactive variants after initial paint so LCP is never blocked
  useEffect(() => {
    const run = () => {
      ATMOSPHERE_ORDER.forEach((id) => {
        if (id !== atmosphere) preloadVariant(id);
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 2200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(run, 1400);
    return () => window.clearTimeout(t);
  }, [atmosphere]);

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let actualIdx = index;
    let img = framesRef.current[index];
    if (!img) {
      for (let i = index; i >= 0; i--) {
        if (framesRef.current[i]) {
          img = framesRef.current[i];
          actualIdx = i;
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
    const focalX = rect.width < 640 ? 0.56 : 0.5;
    const dx = (targetW - drawW) * focalX;
    const dy = (targetH - drawH) / 2;

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, dx, dy, drawW, drawH);
    lastDrawnFrame.current = index;
    lastDrawnActualFrame.current = actualIdx;
    canvas.dataset.frame = String(actualIdx);
    canvas.dataset.targetFrame = String(index);
    canvas.dataset.loadedFrames = String(loadedCountRef.current);
  };

  // Progressively preload all 56 drone approach zoom frames immediately on mount
  useEffect(() => {
    let cancelled = false;
    const order: number[] = [];
    for (let i = 0; i < FRAME_COUNT; i += 4) order.push(i);
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (i % 4 !== 0) order.push(i);
    }

    let cursor = 0;
    const concurrency = 6;

    const next = () => {
      if (cancelled || cursor >= order.length) return;
      const idx = order[cursor++];
      const img = new Image();
      img.decoding = 'async';
      img.src = `/media/frames/frame_${String(idx + 1).padStart(3, '0')}.webp`;
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        loadedCountRef.current += 1;
        if (idx === 0) {
          setFramesReady(true);
          drawFrame(targetFrameRef.current);
        } else if (
          idx === targetFrameRef.current ||
          (idx <= targetFrameRef.current && idx > lastDrawnActualFrame.current)
        ) {
          drawFrame(targetFrameRef.current);
        } else if (canvasRef.current) {
          canvasRef.current.dataset.loadedFrames = String(loadedCountRef.current);
        }
        next();
      };
      img.onerror = () => next();
    };

    for (let c = 0; c < concurrency; c++) next();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      const frameIdx = Math.min(FRAME_COUNT - 1, Math.round(raw * (FRAME_COUNT - 1)));
      targetFrameRef.current = frameIdx;
      if (frameIdx !== lastDrawnFrame.current || lastDrawnActualFrame.current !== frameIdx) {
        drawFrame(frameIdx);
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

  const handleSelect = (next: Atmosphere) => {
    onAtmosphereChange(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % ATMOSPHERE_ORDER.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + ATMOSPHERE_ORDER.length) % ATMOSPHERE_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ATMOSPHERE_ORDER.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = ATMOSPHERE_ORDER[nextIdx];
      handleSelect(target);
      radioRefs.current[target]?.focus();
    }
  };

  const altitudeFt = Math.round(84 + progress * 372);
  const meta = ATMOSPHERE_META[atmosphere];
  const isDay = meta.isDaylight;

  const introOpacity = Math.max(0, 1 - progress * 2.4);
  const crownOpacity = Math.min(1, Math.max(0, (progress - 0.58) * 3.0));

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`relative h-[240vh] transition-colors duration-700 ${isDay ? 'bg-[#e8eff5]' : 'bg-obsidian'}`}
      aria-label="Halden & Vale Residences Aerial Approach"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Camera-locked photoreal crossfade layers across all 4 times of day */}
        {ATMOSPHERE_ORDER.map((id) => {
          const item = ATMOSPHERE_META[id];
          const active = atmosphere === id;
          const isInitial = id === 'golden';
          return (
            <img
              key={id}
              src={item.still}
              alt={item.alt}
              width={1600}
              height={900}
              fetchPriority={isInitial ? 'high' : 'auto'}
              loading={isInitial || active ? 'eager' : 'lazy'}
              style={{
                transform: `scale(${1 + progress * 0.08})`,
              }}
              className={`absolute inset-0 w-full h-full object-cover object-[66%_center] sm:object-center transition-opacity duration-700 ease-out ${
                active ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Scroll-scrubbed 56-frame Drone Zoom Sequence Canvas — active in ALL 4 atmospheres */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            opacity: !framesReady
              ? 0
              : atmosphere === 'golden'
                ? 1
                : Math.min(1, Math.max(0, (progress - 0.005) / 0.045)),
            filter:
              atmosphere === 'morning'
                ? 'brightness(1.12) saturate(0.88) contrast(1.03)'
                : atmosphere === 'midday'
                  ? 'brightness(1.18) saturate(0.95) contrast(1.05)'
                  : atmosphere === 'night'
                    ? 'brightness(0.58) contrast(1.16) saturate(0.85)'
                    : 'none',
          }}
          className="absolute inset-0 w-full h-full transition-[filter] duration-700 pointer-events-none"
        />
        {/* Live atmospheric tint overlay layered over the zoom sequence */}
        {framesReady && progress > 0.02 && atmosphere !== 'golden' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: Math.min(1, (progress - 0.02) / 0.08),
              background:
                atmosphere === 'morning'
                  ? 'linear-gradient(180deg, rgba(186,230,253,0.18) 0%, rgba(254,243,199,0.08) 55%, transparent 100%)'
                  : atmosphere === 'midday'
                    ? 'linear-gradient(180deg, rgba(125,211,252,0.2) 0%, rgba(255,255,255,0.06) 55%, transparent 100%)'
                    : 'linear-gradient(180deg, rgba(8,18,44,0.44) 0%, rgba(15,23,42,0.22) 60%, rgba(245,158,11,0.12) 100%)',
              mixBlendMode: atmosphere === 'night' ? 'multiply' : 'screen',
            }}
          />
        )}

        {/* Adaptive atmospheric readability scrims: crisp & airy in daylight, cinematic vignette at dusk/night */}
        {isDay ? (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-700"
            style={{
              background:
                'radial-gradient(ellipse 62% 58% at 18% 82%, rgba(12, 22, 34, 0.52) 0%, rgba(12, 22, 34, 0.18) 55%, transparent 100%)',
            }}
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/10 to-obsidian/35 pointer-events-none transition-opacity duration-700" />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian/50 via-transparent to-transparent pointer-events-none transition-opacity duration-700" />
          </>
        )}

        {/* Opening Editorial Headline */}
        <div
          style={{ opacity: introOpacity, transform: `translateY(${-progress * 36}px)` }}
          className="absolute inset-0 flex flex-col justify-end pb-24 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto pointer-events-none"
        >
          <p
            className={`font-mono text-[11px] uppercase tracking-[0.28em] mb-4 drop-shadow-sm ${
              isDay ? 'text-[#f8e6c1]' : 'text-bronze'
            }`}
          >
            1188 West Waterfront Promenade · Coal Harbour, Vancouver
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.75rem] font-light leading-[1.03] text-white max-w-3xl drop-shadow-[0_2px_18px_rgba(10,18,28,0.45)]">
            Sculpted Glass, <br />
            <span className="italic text-white/95">Suspended Above the Inlet.</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-white/90 max-w-xl font-light leading-relaxed drop-shadow-[0_1px_10px_rgba(10,18,28,0.5)]">
            Forty-eight private waterfront residences crafted in Roman travertine, curved low-iron glass, and acoustic European oak — rising 42 storeys above Burrard Inlet.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4 pointer-events-auto">
            <a
              href="#residences"
              className="px-6 py-3 bg-bronze text-obsidian text-xs uppercase tracking-[0.2em] font-medium hover:bg-white transition-colors shadow-lg"
            >
              Explore Floor Tiers
            </a>
            <a
              href="#virtual-tour"
              className={`px-6 py-3 border text-xs uppercase tracking-[0.2em] transition-colors backdrop-blur-md ${
                isDay
                  ? 'border-white/70 bg-obsidian/35 text-white hover:bg-white hover:text-obsidian'
                  : 'border-travertine/40 text-travertine hover:border-bronze hover:text-bronze'
              }`}
            >
              Enter 360° Penthouse Tour
            </a>
          </div>
        </div>

        {/* Crown Arrival Callout */}
        <div
          style={{ opacity: crownOpacity }}
          className="absolute inset-x-0 bottom-24 sm:bottom-28 px-5 sm:px-8 max-w-7xl mx-auto pointer-events-none"
        >
          <div
            className={`max-w-lg backdrop-blur-md border p-6 transition-colors duration-500 ${
              isDay
                ? 'bg-white/85 border-obsidian/15 text-obsidian shadow-xl'
                : 'bg-obsidian/65 border-travertine/15 text-travertine'
            }`}
          >
            <p className={`font-mono text-[10px] uppercase tracking-[0.25em] ${isDay ? 'text-[#8c6a32]' : 'text-bronze'}`}>
              Levels 41 – 42 · The Crown Duplex
            </p>
            <p className="font-serif text-2xl sm:text-3xl mt-1.5 font-light">
              Cantilevered Sky Terraces at 456 Feet
            </p>
            <p className={`text-xs sm:text-sm mt-2 font-light leading-relaxed ${isDay ? 'text-obsidian/75' : 'text-travertine/75'}`}>
              Every upper residence wraps 270° to 360° around Burrard Inlet, Stanley Park, and the North Shore peaks with zero structural corner columns.
            </p>
          </div>
        </div>

        {/* Bottom HUD: Accessible 4-Way Time-of-Day Switcher + Drone Telemetry */}
        <div
          className={`absolute inset-x-0 bottom-0 border-t backdrop-blur-md transition-colors duration-500 ${
            isDay
              ? 'border-obsidian/10 bg-white/85 text-obsidian'
              : 'border-travertine/12 bg-obsidian/75 text-travertine'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div
              className="grid grid-cols-4 sm:flex items-center gap-1 sm:gap-1.5 w-full sm:w-auto"
              role="radiogroup"
              aria-label="Time of day lighting"
            >
              {ATMOSPHERE_ORDER.map((id, idx) => {
                const Icon = ATMOSPHERE_ICONS[id];
                const active = atmosphere === id;
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      radioRefs.current[id] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => handleSelect(id)}
                    onMouseEnter={() => preloadVariant(id)}
                    onFocus={() => preloadVariant(id)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.15em] transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                      active
                        ? isDay
                          ? 'bg-obsidian text-white font-medium shadow-sm'
                          : 'bg-bronze text-obsidian font-medium'
                        : isDay
                          ? 'text-obsidian/70 hover:text-obsidian bg-obsidian/5 hover:bg-obsidian/10'
                          : 'text-travertine/70 hover:text-travertine bg-travertine/5 hover:bg-travertine/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:hidden">{ATMOSPHERE_META[id].shortLabel}</span><span className="hidden sm:inline">{ATMOSPHERE_META[id].label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className={`hidden md:flex items-center gap-5 font-mono text-[10px] tracking-[0.16em] ${
                isDay ? 'text-obsidian/70' : 'text-travertine/65'
              }`}
            >
              <span>{meta.telemetry}</span>
              <span className={isDay ? 'text-[#8c6a32] font-medium' : 'text-bronze'}>
                ALT {altitudeFt} FT
              </span>
              <div className={`w-24 h-[2px] overflow-hidden ${isDay ? 'bg-obsidian/15' : 'bg-travertine/15'}`}>
                <div
                  className={`h-full transition-all duration-100 ${isDay ? 'bg-obsidian' : 'bg-bronze'}`}
                  style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
                />
              </div>
            </div>

            <div
              className={`hidden sm:flex md:hidden lg:flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] ${
                isDay ? 'text-obsidian/65' : 'text-travertine/60'
              }`}
            >
              <span>Scroll to ascend</span>
              <ArrowDown className={`w-3 h-3 animate-bounce ${isDay ? 'text-obsidian' : 'text-bronze'}`} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

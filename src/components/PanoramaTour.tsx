import React, { useEffect, useRef, useState } from 'react';
import { PANO_ROOMS, PanoHotspot } from '../data/residences';
import { Compass, Eye, Maximize2, MoveHorizontal, Pause, Play, ZoomIn, ZoomOut, X } from 'lucide-react';

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D u_tex;
  uniform float u_yaw;
  uniform float u_pitch;
  uniform float u_fov;
  uniform float u_aspect;
  varying vec2 v_uv;

  const float PI = 3.14159265359;

  void main() {
    vec2 ndc = v_uv * 2.0 - 1.0;
    float tanHalf = tan(u_fov * 0.5);
    vec3 ray = normalize(vec3(ndc.x * u_aspect * tanHalf, ndc.y * tanHalf, 1.0));

    // Pitch rotation around X
    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 r1 = vec3(ray.x, ray.y * cp - ray.z * sp, ray.y * sp + ray.z * cp);

    // Yaw rotation around Y
    float cy = cos(u_yaw);
    float sy = sin(u_yaw);
    vec3 dir = vec3(r1.x * cy + r1.z * sy, r1.y, -r1.x * sy + r1.z * cy);

    float lon = atan(dir.x, dir.z);
    float lat = asin(clamp(dir.y, -1.0, 1.0));

    // Map spherical angles to equirectangular UV
    float u = lon / (2.0 * PI) + 0.5;
    float v = 0.5 - lat / PI;
    gl_FragColor = texture2D(u_tex, vec2(u, v));
  }
`;

function degToRad(d: number) {
  return (d * Math.PI) / 180;
}

function projectHotspot(
  hYawDeg: number,
  hPitchDeg: number,
  camYawDeg: number,
  camPitchDeg: number,
  fovDeg: number,
  aspect: number
): { x: number; y: number; visible: boolean } {
  const hy = degToRad(hYawDeg);
  const hp = degToRad(hPitchDeg);
  // World unit vector of hotspot
  const wx = Math.cos(hp) * Math.sin(hy);
  const wy = Math.sin(hp);
  const wz = Math.cos(hp) * Math.cos(hy);

  // Inverse yaw
  const cy = Math.cos(degToRad(-camYawDeg));
  const sy = Math.sin(degToRad(-camYawDeg));
  const rx = wx * cy + wz * sy;
  const rz = -wx * sy + wz * cy;

  // Inverse pitch
  const cp = Math.cos(degToRad(-camPitchDeg));
  const sp = Math.sin(degToRad(-camPitchDeg));
  const cx = rx;
  const cy2 = wy * cp - rz * sp;
  const cz = wy * sp + rz * cp;

  if (cz <= 0.15) return { x: -100, y: -100, visible: false };

  const tanHalf = Math.tan(degToRad(fovDeg) * 0.5);
  const ndcX = cx / (cz * aspect * tanHalf);
  const ndcY = cy2 / (cz * tanHalf);

  const visible = Math.abs(ndcX) <= 0.94 && Math.abs(ndcY) <= 0.88;
  return {
    x: (ndcX * 0.5 + 0.5) * 100,
    y: (0.5 - ndcY * 0.5) * 100,
    visible,
  };
}

function compassLabel(yawDeg: number) {
  const norm = ((yawDeg % 360) + 360) % 360;
  const dirs = ['N · Burrard Inlet', 'NE · North Shore', 'E · Downtown', 'SE · Harbour', 'S · City Skyline', 'SW · English Bay', 'W · Stanley Park', 'NW · Lions Gate'];
  return dirs[Math.round(norm / 45) % 8];
}

export const PanoramaTour: React.FC = () => {
  const [roomId, setRoomId] = useState<string>(PANO_ROOMS[0].id);
  const [transitioning, setTransitioning] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [activeDetail, setActiveDetail] = useState<PanoHotspot | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const room = PANO_ROOMS.find((r) => r.id === roomId) || PANO_ROOMS[0];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    tex: WebGLTexture;
    uYaw: WebGLUniformLocation | null;
    uPitch: WebGLUniformLocation | null;
    uFov: WebGLUniformLocation | null;
    uAspect: WebGLUniformLocation | null;
  } | null>(null);

  const viewRef = useRef({
    yaw: room.initialYaw,
    pitch: room.initialPitch,
    fov: 74,
    dragging: false,
    lastX: 0,
    lastY: 0,
    velX: 0,
    velY: 0,
  });

  const [hudState, setHudState] = useState({
    yaw: room.initialYaw,
    pitch: room.initialPitch,
    fov: 74,
    aspect: 16 / 9,
  });

  const switchRoom = (nextId: string) => {
    if (nextId === roomId) return;
    setActiveDetail(null);
    setTransitioning(true);
    window.setTimeout(() => {
      const nextRoom = PANO_ROOMS.find((r) => r.id === nextId) || PANO_ROOMS[0];
      viewRef.current.yaw = nextRoom.initialYaw;
      viewRef.current.pitch = nextRoom.initialPitch;
      viewRef.current.fov = 74;
      setRoomId(nextId);
      window.setTimeout(() => setTransitioning(false), 180);
    }, 240);
  };

  // Init WebGL context once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: false });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    if (!tex) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    glStateRef.current = {
      gl,
      program,
      tex,
      uYaw: gl.getUniformLocation(program, 'u_yaw'),
      uPitch: gl.getUniformLocation(program, 'u_pitch'),
      uFov: gl.getUniformLocation(program, 'u_fov'),
      uAspect: gl.getUniformLocation(program, 'u_aspect'),
    };
  }, []);

  // Upload active room texture whenever room changes
  useEffect(() => {
    const state = glStateRef.current;
    if (!state) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = room.image;
    img.onload = () => {
      const { gl, tex } = state;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    };
  }, [room.image]);

  // Animation loop
  useEffect(() => {
    let raf = 0;
    let tick = 0;

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      const v = viewRef.current;

      if (!v.dragging) {
        if (autoOrbit) {
          v.yaw += 0.055;
        }
        v.yaw += v.velX;
        v.pitch += v.velY;
        v.velX *= 0.92;
        v.velY *= 0.92;
      }

      v.pitch = Math.max(-34, Math.min(34, v.pitch));
      v.fov = Math.max(48, Math.min(92, v.fov));

      const canvas = canvasRef.current;
      const state = glStateRef.current;
      if (canvas && state) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          state.gl.viewport(0, 0, w, h);
        }

        const aspect = w / Math.max(1, h);
        const { gl, uYaw, uPitch, uFov, uAspect } = state;
        gl.uniform1f(uYaw, degToRad(v.yaw));
        gl.uniform1f(uPitch, degToRad(v.pitch));
        gl.uniform1f(uFov, degToRad(v.fov));
        gl.uniform1f(uAspect, aspect);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        tick++;
        if (tick % 2 === 0) {
          setHudState({ yaw: v.yaw, pitch: v.pitch, fov: v.fov, aspect });
        }
      }
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [autoOrbit]);

  const onPointerDown = (e: React.PointerEvent) => {
    setAutoOrbit(false);
    viewRef.current.dragging = true;
    viewRef.current.lastX = e.clientX;
    viewRef.current.lastY = e.clientY;
    viewRef.current.velX = 0;
    viewRef.current.velY = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!viewRef.current.dragging) return;
    const dx = e.clientX - viewRef.current.lastX;
    const dy = e.clientY - viewRef.current.lastY;
    viewRef.current.lastX = e.clientX;
    viewRef.current.lastY = e.clientY;
    viewRef.current.yaw -= dx * 0.16;
    viewRef.current.pitch += dy * 0.12;
    viewRef.current.velX = -dx * 0.04;
    viewRef.current.velY = dy * 0.03;
  };

  const onPointerUp = () => {
    viewRef.current.dragging = false;
  };

  const adjustZoom = (delta: number) => {
    viewRef.current.fov = Math.max(48, Math.min(92, viewRef.current.fov + delta));
  };

  return (
    <section id="virtual-tour" className="bg-obsidian text-travertine py-20 sm:py-28 border-b hairline-dark">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-bronze mb-3">
              02 / Immersive 360° Spatial Walkthrough
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05]">
              Step Inside the Crown Penthouse
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-travertine/70 font-light leading-relaxed">
              Drag to look 360° around each photoreal residence space, inspect bespoke Italian stone and walnut finishes, or click architectural portals to walk seamlessly from room to sky terrace.
            </p>
          </div>
        </div>

        {/* Room Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap gap-2">
            {PANO_ROOMS.map((r, idx) => {
              const active = r.id === room.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => switchRoom(r.id)}
                  className={`px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-all ${
                    active
                      ? 'bg-bronze text-obsidian border-bronze font-medium'
                      : 'bg-basalt text-travertine/75 border-travertine/15 hover:border-bronze/60 hover:text-travertine'
                  }`}
                >
                  <span className="font-mono mr-2 opacity-70">0{idx + 1}</span>
                  {r.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-travertine/65">
            <Compass className="w-3.5 h-3.5 text-bronze" />
            <span>{compassLabel(hudState.yaw)}</span>
          </div>
        </div>

        {/* 360 Interactive Viewport */}
        <div
          ref={containerRef}
          className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden border border-travertine/15 bg-basalt select-none"
        >
          {webglFailed ? (
            <img
              src={room.image}
              alt={room.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <canvas
              ref={canvasRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
            />
          )}

          {/* Smooth Crossfade Overlay on Room Transition */}
          <div
            className={`absolute inset-0 bg-obsidian pointer-events-none transition-opacity duration-300 ${
              transitioning ? 'opacity-90' : 'opacity-0'
            }`}
          />

          {/* 3D Projected Hotspots */}
          {!webglFailed &&
            !transitioning &&
            room.hotspots.map((hs) => {
              const pos = projectHotspot(
                hs.yaw,
                hs.pitch,
                hudState.yaw,
                hudState.pitch,
                hudState.fov,
                hudState.aspect
              );
              if (!pos.visible) return null;
              const isPortal = Boolean(hs.targetRoomId);
              return (
                <button
                  key={hs.id}
                  type="button"
                  aria-label={`${hs.label} — ${hs.sublabel}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (hs.targetRoomId) {
                      switchRoom(hs.targetRoomId);
                    } else {
                      setActiveDetail(hs);
                    }
                  }}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-2.5 focus:outline-none"
                >
                  <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-obsidian/80 border border-bronze text-bronze shadow-lg backdrop-blur-md group-hover:bg-bronze group-hover:text-obsidian transition-all">
                    <span className="absolute inset-0 rounded-full border border-bronze/60 animate-ping opacity-40" />
                    {isPortal ? <Maximize2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </span>
                  <span className="hidden sm:block text-left bg-obsidian/80 backdrop-blur-md border border-travertine/15 px-3 py-1.5 group-hover:border-bronze transition-colors">
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-travertine whitespace-nowrap">
                      {hs.label}
                    </span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-bronze">
                      {hs.sublabel}
                    </span>
                  </span>
                </button>
              );
            })}

          {/* Material Callout Modal inside Viewport */}
          {activeDetail && (
            <div className="absolute left-5 bottom-16 z-30 max-w-sm bg-obsidian/92 backdrop-blur-md border border-bronze/60 p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                    {activeDetail.sublabel}
                  </p>
                  <h4 className="font-serif text-xl text-travertine mt-0.5">{activeDetail.label}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDetail(null)}
                  className="text-travertine/60 hover:text-travertine p-1"
                  aria-label="Close detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-travertine/80 font-light leading-relaxed mt-2.5">
                {activeDetail.detail}
              </p>
            </div>
          )}

          {/* Top Left Elevation Tag */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none bg-obsidian/75 backdrop-blur-md border border-travertine/15 px-3.5 py-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              {room.elevation}
            </p>
            <p className="font-serif text-lg text-travertine leading-tight">{room.name}</p>
          </div>

          {/* Bottom Controls Bar */}
          <div className="absolute bottom-4 inset-x-4 z-10 flex items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 bg-obsidian/75 backdrop-blur-md border border-travertine/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-travertine/75">
              <MoveHorizontal className="w-3.5 h-3.5 text-bronze" />
              <span>Drag to Look 360°</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 bg-obsidian/75 backdrop-blur-md border border-travertine/15 p-1">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                className="p-2 text-travertine/80 hover:text-bronze transition-colors"
                aria-label={autoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
                title={autoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
              >
                {autoOrbit ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(-8)}
                className="p-2 text-travertine/80 hover:text-bronze transition-colors"
                aria-label="Zoom in"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(8)}
                className="p-2 text-travertine/80 hover:text-bronze transition-colors"
                aria-label="Zoom out"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Room Architectural Spec Strip */}
        <div className="grid md:grid-cols-12 gap-6 mt-6 pt-6 border-t hairline-dark items-center">
          <p className="md:col-span-6 text-sm text-travertine/75 font-light leading-relaxed">
            {room.description}
          </p>
          <div className="md:col-span-6 grid grid-cols-3 gap-4">
            {room.specs.map((s) => (
              <div key={s.label} className="border-l border-travertine/15 pl-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze">
                  {s.label}
                </p>
                <p className="text-xs sm:text-sm text-travertine mt-1">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from "react";

const BOOT_DURATION_MS = 3100;

const stages = [
  { max: 30, jp: "システム起動中", en: "Initializing Moe Windows 11 Kernel..." },
  { max: 62, jp: "シェーダー展開", en: "Awakening Anime Glass Compositor..." },
  { max: 90, jp: "デスクトップ同期", en: "Syncing DevPor Workspace & Assets..." },
  { max: 101, jp: "準備完了", en: "System Ready — Entering Desktop..." },
];

const petals = [
  { left: "12%", delay: "0s", duration: "5.2s", size: 12 },
  { left: "28%", delay: "0.9s", duration: "6.4s", size: 9 },
  { left: "46%", delay: "0.3s", duration: "5.8s", size: 11 },
  { left: "68%", delay: "1.3s", duration: "6.0s", size: 10 },
  { left: "84%", delay: "0.6s", duration: "5.4s", size: 12 },
  { left: "92%", delay: "1.8s", duration: "6.6s", size: 8 },
];

const orbitDots = [0, 1, 2, 3, 4];

const BootLoader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let rafId = null;
    let exitTimer = null;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / BOOT_DURATION_MS);
      // Smooth anime ease curve: crisp launch, steady middle, snappy finish
      const eased = t < 0.85 ? (t / 0.85) * 0.92 : 0.92 + ((t - 0.85) / 0.15) * 0.08;
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        exitTimer = setTimeout(() => {
          onComplete?.();
        }, 480);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (exitTimer !== null) clearTimeout(exitTimer);
    };
  }, [onComplete]);

  const currentStage =
    stages.find((s) => progress < s.max) || stages[stages.length - 1];

  return (
    <div
      className={`relative w-full h-full bg-[#13131c] text-slate-100 overflow-hidden flex flex-col items-center justify-center p-6 select-none transition-all duration-500 ease-out ${
        exiting ? "opacity-0 scale-105" : "opacity-100 scale-100"
      }`}
    >
      {/* Flowing Crimson Anime Energy Glows & Manga Halftone */}
      <div className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-[#ff4757]/22 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 w-96 h-96 rounded-full bg-[#ff5e6c]/18 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 moe-halftone opacity-25" />

      {/* Subtle Diagonal Anime Speedlines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
      >
        <g stroke="#ff5e6c" strokeWidth="1.2" strokeLinecap="round">
          <line x1="-80" y1="160" x2="360" y2="40" opacity="0.5" />
          <line x1="880" y1="680" x2="1280" y2="540" opacity="0.6" />
          <line x1="820" y1="120" x2="1260" y2="-10" opacity="0.4" />
          <line x1="-40" y1="610" x2="340" y2="500" opacity="0.45" />
        </g>
      </svg>

      {/* Initial Crimson Katana Energy Slash across center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-[#ff4d5a] to-white shadow-[0_0_24px_#ff4d5a] anime-slash z-20"
      />

      {/* Drifting Anime Sakura Petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {petals.map((p, idx) => (
          <span
            key={idx}
            className="moe-petal absolute -top-6 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#ffd1dc] to-[#ff4d5a]/85 opacity-70"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size * 0.65}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      {/* Anime OS HUD Corner Brackets */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.22em] text-[#ff858f]/75">
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 border-t-2 border-l-2 border-[#ff4d5a]" />
        <span>SYS.11 // MOE</span>
      </div>
      <div className="pointer-events-none absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] text-slate-400/80">
        <span>26100.桜</span>
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 border-t-2 border-r-2 border-[#ff4d5a]" />
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-slate-500">
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 border-b-2 border-l-2 border-[#ff4d5a]/70" />
        <span>モエ OS</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 sm:bottom-4 sm:right-4 flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-slate-500">
        <span>DEVPOR</span>
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 border-b-2 border-r-2 border-[#ff4d5a]/70" />
      </div>

      {/* Center Anime Windows 11 Emblem Assembly + Rotating HUD Rings */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-xs sm:max-w-sm px-2">
        <div className="relative w-28 h-28 sm:w-44 sm:h-44 flex items-center justify-center mb-4 sm:mb-6">
          {/* Outer dashed anime HUD ring */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="absolute inset-0 w-full h-full anime-hud-spin opacity-60"
          >
            <circle
              cx="90"
              cy="90"
              r="82"
              fill="none"
              stroke="#ff4d5a"
              strokeWidth="1.2"
              strokeDasharray="16 10 4 10"
            />
          </svg>

          {/* Inner counter-rotating cyan/rose accent arc */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="absolute inset-0 w-full h-full anime-hud-spin-rev opacity-45"
          >
            <circle
              cx="90"
              cy="90"
              r="68"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1"
              strokeDasharray="34 26 8 26"
            />
          </svg>

          {/* Crimson impact shockwave ring when the 4 panes snap together */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute w-20 h-20 rounded-full border-2 border-[#ff5e6c] opacity-0 anime-impact"
          />

          {/* 4-Pane Moe Windows 11 Logo Assembling from 4 Corners */}
          <div className="relative grid grid-cols-2 gap-2 w-20 h-20 sm:w-24 sm:h-24 p-1 drop-shadow-[0_0_24px_rgba(255,77,90,0.55)]">
            <span
              className="rounded-[4px] bg-gradient-to-br from-[#ff5e6c] to-[#e63950] anime-pane-in opacity-0"
              style={{ "--tx": "-44px", "--ty": "-44px", "--rot": "-24deg", animationDelay: "0.08s" }}
            />
            <span
              className="rounded-[4px] bg-white anime-pane-in opacity-0"
              style={{ "--tx": "44px", "--ty": "-44px", "--rot": "24deg", animationDelay: "0.18s" }}
            />
            <span
              className="rounded-[4px] bg-gradient-to-br from-[#ff4d5a] to-[#c81d3d] anime-pane-in opacity-0"
              style={{ "--tx": "-44px", "--ty": "44px", "--rot": "24deg", animationDelay: "0.26s" }}
            />
            <span
              className="rounded-[4px] bg-white/95 anime-pane-in opacity-0"
              style={{ "--tx": "44px", "--ty": "44px", "--rot": "-24deg", animationDelay: "0.34s" }}
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1">
          Windows <span className="text-[#ff4d5a]">11</span>
        </h1>
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.3em] text-[#ff8a95] mb-6">
          MOE ANIME EDITION // 桜
        </p>

        {/* Windows 11 Style Orbiting Dot Loader (Crimson/Sakura Anime Glow) */}
        <div className="relative w-10 h-10 mb-5" aria-label="Loading">
          {orbitDots.map((idx) => (
            <span
              key={idx}
              className="absolute inset-0 anime-win-orbit"
              style={{ animationDelay: `${idx * 0.14}s` }}
            >
              <span
                className={`block mx-auto rounded-full ${
                  idx % 2 === 0
                    ? "w-2 h-2 bg-[#ff4d5a] shadow-[0_0_10px_#ff4d5a]"
                    : "w-1.5 h-1.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                }`}
              />
            </span>
          ))}
        </div>

        {/* Anime Phase Label & Sleek Energy Progress Bar */}
        <div className="w-full max-w-[240px] sm:max-w-80">
          <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
            <span className="text-[#ff858f] font-semibold truncate">
              {currentStage.jp}
            </span>
            <span className="text-white font-bold tabular-nums">
              {progress.toString().padStart(2, "0")}%
            </span>
          </div>

          <div className="relative w-full h-1.5 bg-[#1e1e2b] rounded-full overflow-hidden border border-white/10">
            <div
              className="relative h-full bg-gradient-to-r from-[#ff4757] via-[#ff6b78] to-[#ffd1dc] rounded-full transition-[width] duration-75 overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent anime-sheen" />
            </div>
          </div>

          <p className="text-center font-mono text-[10px] sm:text-[11px] text-slate-400 mt-2 truncate">
            {currentStage.en}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BootLoader;

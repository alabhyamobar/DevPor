import React, { useEffect, useState } from "react";
import { Fingerprint, Sparkles, Wifi, Signal } from "lucide-react";
import { initSoothingAudio } from "../utils/soothingAudio";

const lockPetals = [
  { left: "14%", delay: "0s", duration: "9.5s", size: 8 },
  { left: "44%", delay: "2.4s", duration: "11s", size: 7 },
  { left: "76%", delay: "1.1s", duration: "10.2s", size: 9 },
  { left: "88%", delay: "4.2s", duration: "8.8s", size: 6 },
];

const AndroidBootAndLock = ({ onUnlock, isZooming = false }) => {
  const [phase, setPhase] = useState("boot"); // "boot" | "lock"
  const [progress, setProgress] = useState(0);
  const [now, setNow] = useState(() => new Date());

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Smooth aesthetic Android boot timeline (~1.85s)
  useEffect(() => {
    if (phase !== "boot") return undefined;

    let rafId = null;
    const start = performance.now();
    const duration = 1850;

    const tick = (t) => {
      const elapsed = t - start;
      const ratio = Math.min(1, elapsed / duration);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - ratio, 2.4);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPhase("lock"), 140);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [phase]);

  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const dateLabel = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const handleUnlockTap = () => {
    if (isZooming) return;
    initSoothingAudio();
    onUnlock?.();
  };

  if (phase === "boot") {
    return (
      <div className="relative w-full h-full bg-[#0c0c13] flex flex-col items-center justify-between overflow-hidden select-none px-[7%] pt-[12%] pb-[8%]">
        {/* Subtle ambient obsidian-crimson aura */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78%] aspect-square rounded-full bg-gradient-to-tr from-[#ff4757]/24 via-[#ff6b78]/14 to-[#38bdf8]/12 blur-3xl" />
          <div className="absolute inset-0 moe-halftone opacity-20" />
        </div>

        {/* Top subtle system line */}
        <div className="relative z-10 text-[9px] font-mono tracking-[0.28em] text-[#ff9aa4]/75 uppercase">
          ANDROID 15 // モエ
        </div>

        {/* Center Android Emblem + Anime Orbital Rings */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-[#ff4d5a]/35 anime-hud-spin" />
            <div className="absolute inset-2 rounded-full border border-dashed border-[#ffd1dc]/25 anime-hud-spin-rev" />
            <div className="absolute inset-4 rounded-full bg-gradient-to-br from-[#ff4d5a]/25 to-[#1b1b28]/90 blur-md" />

            {/* Stylized Aesthetic Android Dome SVG */}
            <svg
              viewBox="0 0 64 64"
              className="relative w-14 h-14 drop-shadow-[0_0_16px_rgba(255,77,90,0.65)]"
              fill="none"
            >
              <defs>
                <linearGradient id="androidMoeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff8a95" />
                  <stop offset="50%" stopColor="#ff4d5a" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>
              {/* Antennas */}
              <line
                x1="21"
                y1="22"
                x2="15"
                y2="13"
                stroke="url(#androidMoeGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="43"
                y1="22"
                x2="49"
                y2="13"
                stroke="url(#androidMoeGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Head Dome */}
              <path
                d="M12 42 C12 26 21 19 32 19 C43 19 52 26 52 42 Z"
                fill="url(#androidMoeGrad)"
              />
              {/* Glowing Anime Eyes */}
              <circle cx="24" cy="32" r="2.6" fill="#0d0d14" />
              <circle cx="40" cy="32" r="2.6" fill="#0d0d14" />
              <circle cx="24.8" cy="31.2" r="0.9" fill="#ffe6ea" />
              <circle cx="40.8" cy="31.2" r="0.9" fill="#ffe6ea" />
            </svg>
          </div>

          <h2 className="mt-4 text-lg font-bold tracking-tight text-white">
            Alabhya <span className="text-[#ff5e6c]">OS</span>
          </h2>
          <p className="mt-1 text-[10px] font-mono tracking-[0.22em] text-slate-400 uppercase">
            Initializing Mobile UI
          </p>
        </div>

        {/* Bottom Material You Boot Progress Capsule */}
        <div className="relative z-10 w-full max-w-[180px] flex flex-col items-center gap-2">
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff4757] via-[#ff7584] to-[#ffd1dc] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[9px] font-mono text-slate-500 tracking-widest">
            POWERED BY ANDROID · {progress}%
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-[#13131c] overflow-hidden select-none flex flex-col justify-between transition-opacity duration-300 ${
        isZooming ? "opacity-95" : "opacity-100 anime-fade-in"
      }`}
    >
      {/* Aesthetic Moe Android Dynamic Lock Wallpaper */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 720"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="andLockA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff4d5a" />
              <stop offset="100%" stopColor="#b91638" />
            </linearGradient>
            <linearGradient id="andLockB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ff6b78" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>
          <rect width="360" height="720" fill="#12121b" />
          <path
            d="M120,-30 C165,115 270,110 335,215 C385,290 390,145 390,-30 Z"
            fill="url(#andLockA)"
            opacity="0.82"
          />
          <path
            d="M-30,360 C55,305 110,450 200,505 C285,555 315,435 390,485 L390,750 L-30,750 Z"
            fill="url(#andLockB)"
            opacity="0.72"
          />
        </svg>

        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0f17]/40 via-[#12121c]/20 to-[#0c0c13]/80" />
        <div className="absolute inset-0 moe-halftone opacity-25" />

        {lockPetals.map((p, idx) => (
          <span
            key={idx}
            className="moe-petal absolute -top-4 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#ffd6de] to-[#ff4d5a]/85 opacity-65"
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

      {/* Android Status Bar positioned cleanly inside the left & right ears flanking the phone notch */}
      <div className="relative z-20 flex items-center justify-between px-[6%] pt-[1.1%] h-[4.8%] text-[10px] font-mono font-semibold text-white/95">
        <span className="tracking-tight pl-0.5">
          {hours}:{minutes}
        </span>

        {/* Center space reserved for the physical phone notch */}
        <span className="w-[46%] shrink-0" aria-hidden="true" />

        <div className="flex items-center gap-1 pr-0.5">
          <Signal className="w-2.5 h-2.5 text-white/90" strokeWidth={2.5} />
          <Wifi className="w-2.5 h-2.5 text-[#38bdf8]" strokeWidth={2.5} />
          <div className="w-4 h-2 rounded-[3px] border border-white/80 p-[1px] flex items-center">
            <div className="w-full h-full rounded-[1px] bg-[#ff6b78]" />
          </div>
        </div>
      </div>

      {/* Expressive Android 15 Material You Lock Clock & Date */}
      <div className="relative z-10 flex flex-col items-center text-center px-[7%] pt-[4%]">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#161622]/70 backdrop-blur-md border border-white/12 text-[10px] font-mono text-[#ffd1dc] shadow-md">
          <Sparkles className="w-2.5 h-2.5 text-[#ff5e6c]" />
          <span>{dateLabel}</span>
          <span className="text-white/35">·</span>
          <span className="text-[#ff8a95]">モエ</span>
        </div>

        {/* Stacked Material You Two-Tone Clock */}
        <div className="mt-3 flex flex-col items-center leading-[0.86] font-bold tracking-tighter">
          <span className="text-[clamp(2.8rem,11vw,4.2rem)] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
            {hours}
          </span>
          <span className="text-[clamp(2.8rem,11vw,4.2rem)] bg-gradient-to-b from-[#ffd1dc] via-[#ff7584] to-[#ff4757] bg-clip-text text-transparent drop-shadow-[0_6px_18px_rgba(255,71,87,0.35)]">
            {minutes}
          </span>
        </div>
      </div>

      {/* Android Frosted Lock Screen Notification Card */}
      <div className="relative z-10 px-[6.5%] my-auto">
        <div
          role="button"
          tabIndex={0}
          onClick={handleUnlockTap}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleUnlockTap();
            }
          }}
          className="w-full rounded-[22px] bg-[#161622]/78 backdrop-blur-xl border border-white/14 p-3 shadow-[0_14px_34px_rgba(0,0,0,0.48)] active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#ff5e6c] to-[#d92642] flex items-center justify-center text-white font-bold text-sm shadow-md shadow-[#ff4757]/35 shrink-0">
              A
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white truncate">
                  Alabhya OS 15
                </span>
                <span className="text-[9px] font-mono text-[#ff9aa4] shrink-0">
                  now
                </span>
              </div>
              <p className="text-[10px] text-slate-300 leading-snug mt-0.5 line-clamp-2">
                MERN &amp; GenAI Portfolio ready. Tap fingerprint to unlock phone.
              </p>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[9px] font-mono text-slate-400">
            <span className="text-[#ffd1dc]">4 Native Apps</span>
            <span>6 Wallpapers</span>
            <span className="text-[#38bdf8]">5G Ready</span>
          </div>
        </div>
      </div>

      {/* Bottom Under-Display Fingerprint Biometric Unlock + Android Gesture Pill */}
      <div className="relative z-10 flex flex-col items-center pb-[3.5%] pt-1">
        <div
          role="button"
          tabIndex={0}
          aria-label="Unlock Android Phone"
          onClick={handleUnlockTap}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleUnlockTap();
            }
          }}
          className="group relative flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
        >
          <div className="relative w-14 h-14 flex items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-[#ff5e6c]/65 runner-radar-1"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#ff4d5a]/20 runner-radar-2"
            />
            <div className="relative w-12 h-12 rounded-full bg-[#191926]/85 backdrop-blur-xl border border-[#ff7584]/60 shadow-[0_0_24px_rgba(255,77,90,0.45)] flex items-center justify-center group-hover:border-[#ffd1dc] transition-colors">
              <Fingerprint
                className="w-6 h-6 text-[#ffd6de] group-hover:text-white transition-colors"
                strokeWidth={1.75}
              />
            </div>
          </div>

          <span className="mt-2 px-3 py-0.5 rounded-full bg-[#14141f]/75 border border-white/10 text-[10px] font-mono tracking-wider text-[#ffe2e7]">
            Tap to unlock
          </span>
        </div>

        {/* Android Gesture Navigation Pill */}
        <div className="mt-3.5 w-[34%] h-[3.5px] rounded-full bg-white/65" />
      </div>
    </div>
  );
};

export default AndroidBootAndLock;

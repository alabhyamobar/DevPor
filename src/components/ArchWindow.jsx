import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Terminal, Folder, User, Gamepad2, Sparkles, ArrowRight } from "lucide-react";

const sakuraPetals = [
  { left: "8%", delay: "0s", duration: "11s", size: 12 },
  { left: "22%", delay: "3.1s", duration: "13s", size: 9 },
  { left: "41%", delay: "1.5s", duration: "10.5s", size: 11 },
  { left: "63%", delay: "4.8s", duration: "12s", size: 10 },
  { left: "82%", delay: "2.2s", duration: "11.5s", size: 12 },
];

const ArchWindow = ({ onEnterDesktop, isZooming = false }) => {
  const [time, setTime] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleEnterDesktop = () => {
    if (onEnterDesktop) {
      onEnterDesktop();
    } else {
      navigate("/desktop", { state: { zoomTransition: true } });
    }
  };

  return (
    <div className="relative h-full w-full bg-[#16161f] text-slate-100 overflow-hidden flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      {/* Moe Theme Crimson-Red Flowing Organic Background Waves (exact match to Desktop.jsx) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="moeCrimsonA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff4757" />
            <stop offset="100%" stopColor="#cf1f3d" />
          </linearGradient>
          <linearGradient id="moeCrimsonB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff5e6c" />
            <stop offset="100%" stopColor="#c41939" />
          </linearGradient>
        </defs>
        <path
          d="M640,-80 C760,210 1050,180 1240,340 C1380,455 1450,330 1520,160 L1520,-80 Z"
          fill="url(#moeCrimsonA)"
          opacity="0.95"
        />
        <path
          d="M-80,410 C140,320 270,580 440,670 C610,760 700,520 880,630 C1020,715 990,940 990,960 L-80,960 Z"
          fill="url(#moeCrimsonB)"
          opacity="0.95"
        />
      </svg>

      {/* Subtle Anime Halftone + Vertical Katakana Accent */}
      <div className="pointer-events-none absolute inset-0 moe-halftone opacity-25" />
      <div className="pointer-events-none hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 flex-col items-center gap-2 text-[#ff858f]/35 font-mono text-[11px] tracking-[0.35em] [writing-mode:vertical-rl]">
        <span>モエ・ウィンドウズ // 11</span>
      </div>

      {/* Gentle Drifting Anime Sakura Petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {sakuraPetals.map((p, idx) => (
          <span
            key={idx}
            className="moe-petal absolute -top-6 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#ffd1dc] to-[#ff4d5a]/85 opacity-60"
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

      {/* Lock-Screen UI wrapper that zooms forward and dissolves smoothly into the Desktop */}
      <div
        className={`relative z-10 w-full flex flex-col items-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isZooming
            ? "scale-125 opacity-0 blur-[4px] pointer-events-none"
            : "scale-100 opacity-100 blur-0"
        }`}
      >
        {/* Center Moe Windows 11 "About / Lock" Window */}
        <div className="w-full max-w-md space-y-4">
          <div className="bg-[#1b1b24]/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Titlebar with Moe Traffic-Light Dots */}
            <div className="h-9 px-4 bg-[#22222f]/90 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                <span className="w-2 h-2 rounded-full bg-[#ff4d5a]" />
                <span>About DevPor 11</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#fb7185]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff4757]" />
              </div>
            </div>

            {/* Window Body */}
            <div className="p-4 sm:p-7 relative">
              <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#ff4757]/15 blur-2xl" />

              {/* 4-pane Crimson & White Windows 11 Logo Header */}
              <div className="relative flex items-center justify-center gap-3 sm:gap-4 pb-4 sm:pb-5 mb-4 sm:mb-5 border-b border-white/10">
                <div className="grid grid-cols-2 gap-1 sm:gap-1.5 w-10 h-10 sm:w-12 sm:h-12 shrink-0 drop-shadow-[0_4px_14px_rgba(255,77,90,0.4)]">
                  <span className="rounded-[2px] bg-[#ff4d5a]" />
                  <span className="rounded-[2px] bg-white" />
                  <span className="rounded-[2px] bg-[#ff4d5a]" />
                  <span className="rounded-[2px] bg-white" />
                </div>
                <div className="text-left min-w-0">
                  <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                    Windows <span className="text-[#ff4d5a]">11</span>
                  </h1>
                  <div className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono text-[#ff8a95] bg-[#ff4d5a]/15 border border-[#ff4d5a]/30 px-2 py-0.5 rounded-full mt-1">
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                    <span className="truncate">MOE ANIME // 桜</span>
                  </div>
                </div>
              </div>

              {/* Live Clock & System Info */}
              <div className="relative flex items-center justify-between gap-2 bg-[#14141c]/80 border border-white/8 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 mb-4 sm:mb-5">
                <div>
                  <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {time.toLocaleDateString("en-GB", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </div>
                  <div className="text-lg sm:text-2xl font-mono font-bold text-white tracking-wider">
                    {time.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </div>
                </div>
                <div className="text-right text-[10px] sm:text-[11px] font-mono text-slate-400 leading-snug">
                  <div className="text-slate-200 font-semibold">alabhya@devpor</div>
                  <div className="text-[#38bdf8]">MERN + GenAI</div>
                </div>
              </div>

              {/* Action Row matching Moe screenshot coral-red OK button */}
              <div className="relative flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 truncate">
                  Ready · Tap to enter
                </span>
                <button
                  type="button"
                  onClick={handleEnterDesktop}
                  className="inline-flex! items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-[#ff4d5a] hover:bg-[#ff626e] active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(255,77,90,0.45)] transition-all duration-200 cursor-pointer shrink-0"
                >
                  <span>Enter Desktop</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Mini Moe "Run" Dialog Strip */}
          <div className="hidden sm:flex items-center justify-between gap-3 bg-[#1b1b24]/88 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-2.5 shadow-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-md bg-[#38bdf8]/20 border border-[#38bdf8]/40 flex items-center justify-center text-[#38bdf8] shrink-0">
                <Terminal className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] font-mono text-slate-400 truncate">
                Open: <span className="text-slate-200">devpor-desktop --theme=moe-anime</span>
              </span>
            </div>
            <button
              type="button"
              onClick={handleEnterDesktop}
              className="px-3 py-1 rounded-md bg-[#ff4d5a]/90 hover:bg-[#ff626e] text-white text-[11px] font-mono font-semibold cursor-pointer transition-colors shrink-0"
            >
              Run
            </button>
          </div>
        </div>

        {/* Floating Rounded Pill Moe Dock Preview */}
        <div className="mt-5 px-4 py-2 rounded-full bg-[#181822]/90 backdrop-blur-2xl border border-white/10 shadow-2xl flex items-center gap-3">
          {[
            { Icon: User, bg: "bg-[#ff4d5a]", label: "About" },
            { Icon: Folder, bg: "bg-[#ff6b78]", label: "Projects" },
            { Icon: Terminal, bg: "bg-[#38bdf8]", label: "Terminal" },
            { Icon: Gamepad2, bg: "bg-[#a855f7]", label: "Arcade" },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={handleEnterDesktop}
              title={`Launch ${item.label}`}
              className={`w-8 h-8 rounded-full ${item.bg} text-white flex! items-center justify-center shadow-md hover:scale-115 hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer`}
            >
              <item.Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArchWindow;

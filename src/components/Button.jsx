import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";

// Native frame dimensions (1920x1080) used by Landing.jsx canvas cover projection
const FRAME_W = 1920;
const FRAME_H = 1080;

// Desktop: Bottom-right corner inside the monitor screen (inner bezel at x=1800, bottom at y=1080)
// Anchored by the button's bottom-right corner with balanced 56px padding inside the monitor
// (and cleanly inside the VS Code scrollbar divider at x=1768).
const DESKTOP_ANCHOR = { x: 1744, y: 1024 };

// Mobile: Centered inside the smartphone screen right below the green progress bar
const MOBILE_ANCHOR = { x: 960, y: 770 };

const computePosition = (isMobile) => {
  if (typeof window === "undefined") {
    return { left: 0, top: 0, size: 54 };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.max(vw / FRAME_W, vh / FRAME_H);
  const offsetX = (vw - FRAME_W * scale) / 2;
  const offsetY = (vh - FRAME_H * scale) / 2;

  const anchor = isMobile ? MOBILE_ANCHOR : DESKTOP_ANCHOR;
  const size = Math.round(Math.max(46, Math.min(58, 54 * scale)));

  const half = size / 2;
  const rawX = offsetX + anchor.x * scale;
  const rawY = offsetY + anchor.y * scale;

  // Clamp safely inside viewport for extreme ultrawide/narrow ratios
  const top = isMobile
    ? Math.max(half + 16, Math.min(vh - half - 16, rawY))
    : Math.max(size + 20, Math.min(vh - 20, rawY));
  const left = isMobile
    ? Math.max(half + 16, Math.min(vw - half - 16, rawX))
    : Math.max(size + 20, Math.min(vw - 20, rawX));

  return { left, top, size };
};

const Button = ({ show, onClick, isMobile = false }) => {
  const [pos, setPos] = useState(() => computePosition(isMobile));

  useEffect(() => {
    const update = () => setPos(computePosition(isMobile));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isMobile]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.(e);
    }
  };

  // On desktop, anchor by bottom-right corner so the button sits cleanly inside the monitor's
  // bottom-right corner and expands leftward on hover; on mobile, center inside the phone screen.
  const positionStyle = isMobile
    ? {
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        transform: "translate(-50%, -50%)",
      }
    : {
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        transform: "translate(-100%, -100%)",
      };

  const ringStyle = {
    width: `${pos.size}px`,
    height: `${pos.size}px`,
  };

  return (
    <div style={positionStyle} className="fixed z-[100]">
      <div
        className={`transition-all duration-500 ease-out ${
          show
            ? "opacity-100 scale-100"
            : "opacity-0 scale-75 pointer-events-none"
        }`}
      >
        <div
          role="button"
          tabIndex={show ? 0 : -1}
          aria-label="Click to execute the code"
          onClick={onClick}
          onKeyDown={handleKeyDown}
          className="group relative inline-flex items-center justify-end cursor-pointer select-none focus:outline-none"
        >
          {/* Pulsing indicator rings anchored on the circular play core */}
          <span
            aria-hidden="true"
            style={ringStyle}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-400/80 runner-radar-1 group-hover:opacity-0 group-hover:[animation-play-state:paused] transition-opacity duration-300"
          />
          <span
            aria-hidden="true"
            style={ringStyle}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-emerald-400/30 runner-radar-2 group-hover:opacity-0 group-hover:[animation-play-state:paused] transition-opacity duration-300"
          />

          {/* Circular Code Runner button that expands horizontally into a pill on hover */}
          <div
            style={{ height: `${pos.size}px`, minWidth: `${pos.size}px` }}
            className="relative flex items-center rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 text-slate-950 ring-1 ring-inset ring-emerald-100/70 runner-breathe transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] px-0 group-hover:pl-4 group-hover:pr-1 active:scale-95 overflow-hidden"
          >
            {/* Hover label smoothly expanding horizontally */}
            <span className="max-w-0 opacity-0 group-hover:max-w-[230px] group-hover:opacity-100 group-hover:mr-2.5 overflow-hidden whitespace-nowrap font-mono text-xs sm:text-sm font-semibold tracking-tight text-slate-950 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
              Click to execute the code
            </span>

            {/* Fixed circular icon core */}
            <span
              style={ringStyle}
              className="flex items-center justify-center shrink-0 rounded-full group-hover:scale-90 group-hover:bg-slate-950/15 transition-all duration-300"
            >
              <Play
                className="w-[46%] h-[46%] translate-x-[1.5px] fill-slate-950 text-slate-950 transition-transform duration-300 group-hover:scale-110"
                strokeWidth={2.2}
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Button;

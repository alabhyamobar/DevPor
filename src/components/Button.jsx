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
    return { left: 0, top: 0, size: 56 };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.max(vw / FRAME_W, vh / FRAME_H);
  const offsetX = (vw - FRAME_W * scale) / 2;
  const offsetY = (vh - FRAME_H * scale) / 2;

  const anchor = isMobile ? MOBILE_ANCHOR : DESKTOP_ANCHOR;
  const size = Math.round(Math.max(48, Math.min(60, 56 * scale)));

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

  const craterSize = Math.max(38, pos.size - 8);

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
          {/* Crimson-coral pulsing radar rings matching the website theme */}
          <span
            aria-hidden="true"
            style={ringStyle}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 rounded-full border-2 border-[#ff5e6c]/80 runner-radar-1 group-hover:opacity-0 group-hover:[animation-play-state:paused] transition-opacity duration-300"
          />
          <span
            aria-hidden="true"
            style={ringStyle}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-[#ff4d5a]/28 runner-radar-2 group-hover:opacity-0 group-hover:[animation-play-state:paused] transition-opacity duration-300"
          />

          {/* Raised 3D outer rim pill (expands horizontally on hover to reveal text) */}
          <div
            style={{ height: `${pos.size}px`, minWidth: `${pos.size}px` }}
            className="relative flex items-center justify-end rounded-full crater-shell runner-breathe transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] p-[3px] group-hover:pl-5 active:scale-95 overflow-hidden"
          >
            {/* Hover label smoothly expanding horizontally */}
            <span className="max-w-0 opacity-0 group-hover:max-w-[230px] group-hover:opacity-100 group-hover:mr-3 overflow-hidden whitespace-nowrap font-mono text-xs sm:text-sm font-semibold tracking-tight text-[#ffe6ea] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
              Click to execute the code
            </span>

            {/* Concave 3D Moon-Crater well housing the Code Runner play icon */}
            <span
              style={{ width: `${craterSize}px`, height: `${craterSize}px` }}
              className="relative flex items-center justify-center shrink-0 rounded-full crater-well transition-transform duration-300 group-hover:scale-95"
            >
              {/* Subtle specular crescent glint along bottom-right inner crater wall */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-full border-b border-r border-[#ffd6de]/45 opacity-85"
              />
              <Play
                className="relative z-10 w-[44%] h-[44%] translate-x-[1.5px] fill-[#fff5f6] text-[#fff5f6] drop-shadow-[2px_3px_4px_rgba(12,3,8,0.8)] transition-transform duration-300 group-hover:scale-110"
                strokeWidth={2}
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Button;

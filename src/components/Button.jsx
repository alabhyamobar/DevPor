import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";

// Native frame aspect coordinates (1920x1080 logical space; scales cleanly for 1280x720 mobile too)
const FRAME_W = 1920;
const FRAME_H = 1080;

// Desktop: Bottom-right corner inside the monitor screen (inner bezel at x=1800, bottom at y=1080)
const DESKTOP_ANCHOR = { x: 1708, y: 1024 };

// Mobile: Centered inside the smartphone screen right below the green progress bar
const MOBILE_ANCHOR = { x: 960, y: 768 };

const computePosition = (isMobile) => {
  if (typeof window === "undefined") {
    return { left: 0, top: 0, size: 66 };
  }

  const vw = window.innerWidth;
  const vh = window.visualViewport?.height || window.innerHeight;
  const scale = Math.max(vw / FRAME_W, vh / FRAME_H);
  const offsetX = (vw - FRAME_W * scale) / 2;
  const offsetY = (vh - FRAME_H * scale) / 2;

  const anchor = isMobile ? MOBILE_ANCHOR : DESKTOP_ANCHOR;
  const size = isMobile
    ? Math.round(Math.max(48, Math.min(58, 54 * scale)))
    : Math.round(Math.max(56, Math.min(72, 66 * scale)));

  const half = size / 2;
  const rawX = offsetX + anchor.x * scale;
  const rawY = offsetY + anchor.y * scale;

  const top = isMobile
    ? Math.max(half + 16, Math.min(vh - half - 24, rawY))
    : Math.max(size + 20, Math.min(vh - 20, rawY));
  const left = isMobile
    ? Math.max(120, Math.min(vw - 120, rawX))
    : Math.max(size + 20, Math.min(vw - 20, rawX));

  return { left, top, size };
};

const Button = ({ show, onClick, isMobile = false }) => {
  const [pos, setPos] = useState(() => computePosition(isMobile));

  useEffect(() => {
    const update = () => setPos(computePosition(isMobile));
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [isMobile]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.(e);
    }
  };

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

  const craterSize = Math.max(40, pos.size - 8);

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
          {/* Crimson-coral pulsing radar rings */}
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

          {/* Raised 3D outer rim pill: always expanded on touch mobile so label is clear; expands on hover on desktop */}
          <div
            style={{ height: `${pos.size}px`, minWidth: `${pos.size}px` }}
            className={`relative flex items-center justify-end rounded-full crater-shell runner-breathe transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] p-[3px] active:scale-95 overflow-hidden ${
              isMobile ? "pl-4" : "group-hover:pl-5"
            }`}
          >
            <span
              className={`overflow-hidden whitespace-nowrap font-mono text-xs sm:text-sm font-semibold tracking-tight text-[#ffe6ea] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMobile
                  ? "max-w-[180px] opacity-100 mr-2.5"
                  : "max-w-0 opacity-0 group-hover:max-w-[230px] group-hover:opacity-100 group-hover:mr-3"
              }`}
            >
              {isMobile ? "Tap to execute" : "Click to execute the code"}
            </span>

            {/* Concave 3D Moon-Crater well housing the Code Runner play icon */}
            <span
              style={{ width: `${craterSize}px`, height: `${craterSize}px` }}
              className="relative flex items-center justify-center shrink-0 rounded-full crater-well transition-transform duration-300 group-hover:scale-95"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-full border-b border-r border-[#ffd6de]/55 opacity-90"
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

import React, { useState, useRef } from "react";
import { Minus, Square, Copy, X } from "lucide-react";

const getInitialPosition = (id, defaultSize, fallback) => {
  if (typeof window === "undefined") return fallback;
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;
  return {
    x: Math.max(
      20,
      (screenWidth - defaultSize.w) / 2 +
        (id === "contact" ? 30 : id === "projects" ? -30 : 0),
    ),
    y: Math.max(
      50,
      (screenHeight - defaultSize.h) / 2 +
        (id === "contact" ? 20 : id === "projects" ? -20 : 0),
    ),
  };
};

const DesktopWindow = ({
  id,
  title,
  icon: Icon,
  children,
  isOpen,
  isMinimized,
  isMaximized,
  zIndex,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  defaultPosition = { x: 80, y: 60 },
  defaultSize = { w: 850, h: 560 },
}) => {
  const [position, setPosition] = useState(() =>
    getInitialPosition(id, defaultSize, defaultPosition),
  );
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, posX: 0, posY: 0 });

  const handlePointerDown = (e) => {
    if (e.target.closest("button")) {
      return;
    }
    onFocus(id);
    if (isMaximized) return;

    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isMaximized) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosition({
      x: Math.max(0, Math.min(window.innerWidth - 200, dragRef.current.posX + dx)),
      y: Math.max(38, Math.min(window.innerHeight - 100, dragRef.current.posY + dy)),
    });
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }
  };

  if (!isOpen || isMinimized) return null;

  const windowStyle = isMaximized
    ? {
        top: "36px",
        left: "0px",
        width: "100vw",
        height: "calc(100vh - 36px)",
        zIndex,
        borderRadius: "0px",
      }
    : {
        top: `${position.y}px`,
        left: `${position.x}px`,
        width: `${defaultSize.w}px`,
        height: `${defaultSize.h}px`,
        maxWidth: "96vw",
        maxHeight: "84vh",
        zIndex,
      };

  return (
    <div
      className={`fixed flex flex-col bg-[#1a1a23]/92 backdrop-blur-2xl border rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.72)] overflow-hidden transition-shadow duration-300 ${
        isDragging
          ? "select-none border-[#ff4d5a]/55 shadow-[#ff4d5a]/20"
          : "border-white/12 hover:border-[#ff4d5a]/30"
      }`}
      style={windowStyle}
      onMouseDown={() => onFocus(id)}
    >
      {/* Subtle Moe crimson Mica bleed shining behind the top-left of the glass */}
      <div className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#ff4757]/16 blur-3xl z-0" />

      {/* Moe Windows 11 Titlebar with Signature Traffic-Light Dots */}
      <div
        className="relative z-10 h-11 bg-[#20202c]/95 border-b border-white/8 px-4 flex justify-between items-center cursor-grab active:cursor-grabbing select-none shrink-0"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="flex items-center gap-2.5 text-xs md:text-sm tracking-wide pointer-events-none min-w-0">
          {Icon && (
            <span className="w-6 h-6 rounded-lg bg-[#ff4d5a]/18 border border-[#ff4d5a]/35 flex items-center justify-center text-[#ff5e6c] shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="font-semibold text-slate-100 truncate">{title}</span>
          <span className="hidden sm:inline-block text-[9px] font-mono text-[#ff858f]/85 bg-[#ff4d5a]/12 border border-[#ff4d5a]/25 px-1.5 py-0.5 rounded-full">
            モエ
          </span>
        </div>

        {/* Moe Theme Circular Traffic-Light Controls (Cyan / Rose / Crimson) */}
        <div
          className="flex items-center gap-1"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onMinimize(id);
            }}
            className="group p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer flex! items-center justify-center"
            title="Minimize"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.55)] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Minus className="w-2.5 h-2.5 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onMaximize(id);
            }}
            className="group p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer flex! items-center justify-center"
            title={isMaximized ? "Restore Window" : "Maximize Window"}
          >
            <span className="w-3.5 h-3.5 rounded-full bg-[#fb7185] shadow-[0_0_8px_rgba(251,113,133,0.55)] flex items-center justify-center group-hover:scale-110 transition-transform">
              {isMaximized ? (
                <Copy className="w-2 h-2 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
              ) : (
                <Square className="w-2 h-2 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onClose(id);
            }}
            className="group p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer flex! items-center justify-center"
            title="Close Window"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-[#ff4757] shadow-[0_0_10px_rgba(255,71,87,0.65)] flex items-center justify-center group-hover:scale-110 transition-transform">
              <X className="w-2.5 h-2.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
            </span>
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="relative z-10 flex-1 overflow-auto bg-[#15151e]/92 text-slate-100 font-sans">
        {children}
      </div>
    </div>
  );
};

export default DesktopWindow;

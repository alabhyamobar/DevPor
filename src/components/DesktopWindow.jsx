import React, { useState, useRef, useEffect } from "react";
import { Minus, Square, Copy, X, ChevronLeft } from "lucide-react";
import LiquidGlassBackdrop from "./LiquidGlassBackdrop";

const TOP_BAR_H = 36;
const MIN_WIDTH = 360;
const MIN_HEIGHT = 280;
const SNAP_EDGE_PX = 16;
const SNAP_TOP_PX = 46;

const getInitialBounds = (id, defaultSize, fallbackPos) => {
  if (typeof window === "undefined") {
    return {
      x: fallbackPos.x,
      y: fallbackPos.y,
      w: defaultSize.w,
      h: defaultSize.h,
    };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(defaultSize.w, Math.max(MIN_WIDTH, vw - 40));
  const h = Math.min(defaultSize.h, Math.max(MIN_HEIGHT, vh - TOP_BAR_H - 96));

  const offsetX = id === "contact" ? 32 : id === "projects" ? -32 : 0;
  const offsetY = id === "contact" ? 22 : id === "projects" ? -18 : 0;

  return {
    x: Math.max(16, Math.min(vw - w - 16, Math.round((vw - w) / 2 + offsetX))),
    y: Math.max(
      TOP_BAR_H + 12,
      Math.min(vh - h - 76, Math.round((vh - h) / 2 + offsetY)),
    ),
    w: Math.round(w),
    h: Math.round(h),
  };
};

const RESIZE_HANDLES = [
  { dir: "n", className: "-top-1 left-3 right-3 h-2 cursor-ns-resize" },
  { dir: "s", className: "-bottom-1 left-3 right-3 h-2 cursor-ns-resize" },
  { dir: "e", className: "top-3 bottom-3 -right-1 w-2 cursor-ew-resize" },
  { dir: "w", className: "top-3 bottom-3 -left-1 w-2 cursor-ew-resize" },
  { dir: "nw", className: "-top-1 -left-1 w-3.5 h-3.5 cursor-nwse-resize" },
  { dir: "ne", className: "-top-1 -right-1 w-3.5 h-3.5 cursor-nesw-resize" },
  { dir: "sw", className: "-bottom-1 -left-1 w-3.5 h-3.5 cursor-nesw-resize" },
  { dir: "se", className: "-bottom-1 -right-1 w-4 h-4 cursor-nwse-resize" },
];

const DesktopWindow = ({
  id,
  title,
  icon: Icon,
  children,
  isOpen,
  isMinimized,
  isMaximized,
  isActive = true,
  isMobile = false,
  wallpaper = null,
  zIndex,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  defaultPosition = { x: 80, y: 60 },
  defaultSize = { w: 850, h: 560 },
}) => {
  const [bounds, setBounds] = useState(() =>
    getInitialBounds(id, defaultSize, defaultPosition),
  );
  const [snapMode, setSnapMode] = useState(null); // null | "left" | "right"
  const [snapPreview, setSnapPreview] = useState(null); // null | "top" | "left" | "right"
  const [interaction, setInteraction] = useState(null); // null | "drag" | "resize"

  const preSnapBoundsRef = useRef(null);
  const windowElRef = useRef(null);
  const pointerRef = useRef({ x: 220, y: 120, inside: 0 });
  const dragRef = useRef({
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    dir: null,
  });

  // Keep floating window safely inside viewport when browser window resizes
  useEffect(() => {
    const handleViewportResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (snapMode === "left") {
        setBounds({ x: 0, y: TOP_BAR_H, w: Math.round(vw / 2), h: vh - TOP_BAR_H });
        return;
      }
      if (snapMode === "right") {
        const half = Math.round(vw / 2);
        setBounds({ x: half, y: TOP_BAR_H, w: vw - half, h: vh - TOP_BAR_H });
        return;
      }

      setBounds((prev) => {
        const w = Math.min(prev.w, Math.max(MIN_WIDTH, vw - 24));
        const h = Math.min(prev.h, Math.max(MIN_HEIGHT, vh - TOP_BAR_H - 24));
        const x = Math.max(0, Math.min(vw - 120, prev.x));
        const y = Math.max(TOP_BAR_H, Math.min(vh - 70, prev.y));
        return { x, y, w, h };
      });
    };

    window.addEventListener("resize", handleViewportResize);
    return () => window.removeEventListener("resize", handleViewportResize);
  }, [snapMode]);

  const handleTitlePointerDown = (e) => {
    if (e.target.closest("button") || e.button !== 0) return;
    onFocus(id);

    const vw = window.innerWidth;
    let startBounds = { ...bounds };

    // Dragging a maximized or snapped window smoothly restores it right under the pointer
    if (isMaximized) {
      const ratio = e.clientX / Math.max(1, vw);
      const restored = preSnapBoundsRef.current || bounds;
      const nextX = Math.max(
        0,
        Math.min(vw - restored.w, Math.round(e.clientX - restored.w * ratio)),
      );
      startBounds = {
        x: nextX,
        y: Math.max(TOP_BAR_H, e.clientY - 20),
        w: restored.w,
        h: restored.h,
      };
      setBounds(startBounds);
      setSnapMode(null);
      onMaximize(id);
    } else if (snapMode) {
      const restored = preSnapBoundsRef.current || {
        ...bounds,
        w: Math.min(defaultSize.w, vw - 40),
        h: Math.min(defaultSize.h, window.innerHeight - TOP_BAR_H - 96),
      };
      const ratio = Math.max(
        0.15,
        Math.min(0.85, (e.clientX - bounds.x) / Math.max(1, bounds.w)),
      );
      startBounds = {
        x: Math.max(
          0,
          Math.min(vw - restored.w, Math.round(e.clientX - restored.w * ratio)),
        ),
        y: Math.max(TOP_BAR_H, e.clientY - 20),
        w: restored.w,
        h: restored.h,
      };
      setBounds(startBounds);
      setSnapMode(null);
    }

    setInteraction("drag");
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ...startBounds,
      dir: null,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleTitlePointerMove = (e) => {
    if (interaction !== "drag") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    const nextX = Math.max(
      -dragRef.current.w + 140,
      Math.min(vw - 140, dragRef.current.x + dx),
    );
    const nextY = Math.max(TOP_BAR_H, Math.min(vh - 48, dragRef.current.y + dy));

    setBounds((prev) => ({ ...prev, x: nextX, y: nextY }));

    // Detect Windows 11 edge snap zones
    if (e.clientY <= SNAP_TOP_PX) {
      setSnapPreview("top");
    } else if (e.clientX <= SNAP_EDGE_PX) {
      setSnapPreview("left");
    } else if (e.clientX >= vw - SNAP_EDGE_PX) {
      setSnapPreview("right");
    } else {
      setSnapPreview(null);
    }
  };

  const handleTitlePointerUp = (e) => {
    if (interaction !== "drag") return;
    setInteraction(null);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (snapPreview === "top") {
      preSnapBoundsRef.current = { ...bounds };
      setSnapMode(null);
      if (!isMaximized) onMaximize(id);
    } else if (snapPreview === "left") {
      preSnapBoundsRef.current = { ...bounds };
      setSnapMode("left");
      setBounds({
        x: 0,
        y: TOP_BAR_H,
        w: Math.round(vw / 2),
        h: vh - TOP_BAR_H,
      });
    } else if (snapPreview === "right") {
      preSnapBoundsRef.current = { ...bounds };
      setSnapMode("right");
      const half = Math.round(vw / 2);
      setBounds({
        x: half,
        y: TOP_BAR_H,
        w: vw - half,
        h: vh - TOP_BAR_H,
      });
    }

    setSnapPreview(null);
  };

  const handleResizePointerDown = (dir, e) => {
    if (e.button !== 0 || isMaximized) return;
    e.stopPropagation();
    onFocus(id);
    setSnapMode(null);
    setInteraction("resize");

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ...bounds,
      dir,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleResizePointerMove = (e) => {
    if (interaction !== "resize") return;
    const { startX, startY, x, y, w, h, dir } = dragRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let nextX = x;
    let nextY = y;
    let nextW = w;
    let nextH = h;

    if (dir.includes("e")) {
      nextW = Math.max(MIN_WIDTH, Math.min(vw - x, w + dx));
    }
    if (dir.includes("s")) {
      nextH = Math.max(MIN_HEIGHT, Math.min(vh - y, h + dy));
    }
    if (dir.includes("w")) {
      const maxLeft = x + w - MIN_WIDTH;
      const clampedX = Math.max(0, Math.min(maxLeft, x + dx));
      nextW = x + w - clampedX;
      nextX = clampedX;
    }
    if (dir.includes("n")) {
      const maxTop = y + h - MIN_HEIGHT;
      const clampedY = Math.max(TOP_BAR_H, Math.min(maxTop, y + dy));
      nextH = y + h - clampedY;
      nextY = clampedY;
    }

    setBounds({
      x: Math.round(nextX),
      y: Math.round(nextY),
      w: Math.round(nextW),
      h: Math.round(nextH),
    });
  };

  const handleResizePointerUp = (e) => {
    if (interaction !== "resize") return;
    setInteraction(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  const handleToggleMaximize = () => {
    if (!isMaximized) {
      preSnapBoundsRef.current = { ...bounds };
      setSnapMode(null);
    }
    onMaximize(id);
  };

  const handleWindowMouseMove = (e) => {
    const el = windowElRef.current;
    if (!el || interaction !== null) return;
    const r = el.getBoundingClientRect();
    const px = Math.round(e.clientX - r.left);
    const py = Math.round(e.clientY - r.top);
    pointerRef.current = { x: px, y: py, inside: 1 };
    el.style.setProperty("--lg-x", `${px}px`);
    el.style.setProperty("--lg-y", `${py}px`);
  };

  const handleWindowMouseLeave = () => {
    pointerRef.current = { ...pointerRef.current, inside: 0 };
  };

  if (!isOpen || isMinimized) return null;

  // Native Full-Screen Moe Mobile App Sheet (< 768px) — zero cramped floating boxes or overlapping docks
  if (isMobile) {
    return (
      <div
        style={{ zIndex: zIndex + 40 }}
        className="fixed inset-x-0 bottom-0 top-9 flex flex-col bg-[#15151e]/98 backdrop-blur-2xl border-t border-[#ff4d5a]/35 rounded-t-2xl shadow-2xl overflow-hidden anime-fade-in"
      >
        <div className="h-12 px-3 bg-[#1e1e2b]/98 border-b border-white/10 flex items-center justify-between gap-2 shrink-0 select-none">
          <button
            type="button"
            onClick={() => onMinimize(id)}
            className="flex! items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/6 active:scale-95 text-[#ff8a95] text-xs font-mono font-semibold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Home</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            {Icon && (
              <span className="w-6 h-6 rounded-lg bg-[#ff4d5a]/18 border border-[#ff4d5a]/35 flex items-center justify-center text-[#ff5e6c] shrink-0">
                <Icon className="w-3.5 h-3.5" />
              </span>
            )}
            <span className="font-semibold text-xs text-slate-100 truncate">
              {title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onClose(id)}
            aria-label="Close app"
            className="w-8 h-8 rounded-full bg-[#ff4757]/20 active:bg-[#ff4757] text-[#ff6b78] active:text-white flex! items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#14141d] text-slate-100">
          {children}
        </div>
      </div>
    );
  }

  const isInteracting = interaction !== null;
  const isFullEdge = isMaximized || snapMode !== null;
  const effectiveRadius = isMaximized ? 0 : snapMode ? 8 : 20;
  const effectiveBounds = isMaximized
    ? {
        x: 0,
        y: TOP_BAR_H,
        w: typeof window !== "undefined" ? window.innerWidth : bounds.w,
        h:
          typeof window !== "undefined"
            ? window.innerHeight - TOP_BAR_H
            : bounds.h,
      }
    : bounds;

  const windowStyle = isMaximized
    ? {
        top: `${TOP_BAR_H}px`,
        left: "0px",
        width: "100vw",
        height: `calc(100vh - ${TOP_BAR_H}px)`,
        zIndex,
        borderRadius: "0px",
      }
    : {
        top: `${bounds.y}px`,
        left: `${bounds.x}px`,
        width: `${bounds.w}px`,
        height: `${bounds.h}px`,
        zIndex,
        borderRadius: snapMode ? "6px" : "16px",
      };

  const snapPreviewStyle =
    snapPreview === "top"
      ? {
          top: `${TOP_BAR_H + 6}px`,
          left: "6px",
          width: "calc(100vw - 12px)",
          height: `calc(100vh - ${TOP_BAR_H + 12}px)`,
        }
      : snapPreview === "left"
        ? {
            top: `${TOP_BAR_H + 6}px`,
            left: "6px",
            width: "calc(50vw - 9px)",
            height: `calc(100vh - ${TOP_BAR_H + 12}px)`,
          }
        : snapPreview === "right"
          ? {
              top: `${TOP_BAR_H + 6}px`,
              left: "calc(50vw + 3px)",
              width: "calc(50vw - 9px)",
              height: `calc(100vh - ${TOP_BAR_H + 12}px)`,
            }
          : null;

  return (
    <>
      {/* Windows 11 Moe Crimson-Glass Snap Zone Preview */}
      {snapPreviewStyle && (
        <div
          aria-hidden="true"
          style={{ ...snapPreviewStyle, zIndex: zIndex - 1 }}
          className="fixed pointer-events-none rounded-2xl bg-[#ff4d5a]/14 border-2 border-[#ff5e6c]/60 backdrop-blur-sm shadow-[0_0_32px_rgba(255,77,90,0.25)] transition-all duration-150"
        />
      )}

      <div
        ref={windowElRef}
        className={`fixed flex flex-col overflow-clip ${
          isInteracting
            ? "select-none transition-none"
            : "transition-[top,left,width,height,border-radius,box-shadow,border-color,opacity] duration-200 ease-out"
        } ${
          isActive
            ? "liquid-glass-window opacity-100"
            : "liquid-glass-window-inactive opacity-92"
        }`}
        style={{
          ...windowStyle,
          borderRadius: `${effectiveRadius}px`,
          "--lg-x": "24%",
          "--lg-y": "14%",
        }}
        onMouseDown={() => onFocus(id)}
        onMouseMove={handleWindowMouseMove}
        onMouseLeave={handleWindowMouseLeave}
      >
        {/* Real Three.js GLSL Optical Snell's-Law Liquid Glass Refraction & RGB Chromatic Dispersion */}
        <LiquidGlassBackdrop
          bounds={effectiveBounds}
          borderRadius={effectiveRadius}
          isActive={isActive}
          wallpaper={wallpaper}
          pointerRef={pointerRef}
        />

        {/* Very subtle low-glare pointer sheen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1] transition-opacity duration-300 ${
            isActive ? "opacity-100" : "opacity-30"
          }`}
          style={{
            background:
              "radial-gradient(380px circle at var(--lg-x, 24%) var(--lg-y, 14%), rgba(255, 255, 255, 0.035), rgba(255, 120, 140, 0.015) 35%, transparent 68%)",
          }}
        />
        {/* Subtle top refraction hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1px] z-20 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60"
        />

        {/* Refractive Liquid Glass Titlebar (Drag to Pan, Double-Click to Maximize/Restore) */}
        <div
          className={`relative z-20 h-11 px-4 flex justify-between items-center select-none shrink-0 liquid-glass-titlebar ${
            interaction === "drag" ? "cursor-grabbing" : "cursor-grab"
          }`}
          onPointerDown={handleTitlePointerDown}
          onPointerMove={handleTitlePointerMove}
          onPointerUp={handleTitlePointerUp}
          onDoubleClick={handleToggleMaximize}
        >
          <div className="flex items-center gap-2.5 text-xs md:text-sm tracking-wide pointer-events-none min-w-0">
            {Icon && (
              <span className="w-6 h-6 rounded-lg bg-[#ff4d5a]/18 border border-[#ff4d5a]/35 flex items-center justify-center text-[#ff5e6c] shrink-0">
                <Icon className="w-3.5 h-3.5" />
              </span>
            )}
            <span className="font-semibold text-slate-100 truncate">
              {title}
            </span>
            <span className="hidden sm:inline-block text-[9px] font-mono text-[#ff858f]/85 bg-[#ff4d5a]/12 border border-[#ff4d5a]/25 px-1.5 py-0.5 rounded-full">
              モエ
            </span>
          </div>

          {/* Moe Theme Circular Traffic-Light Controls (Cyan / Rose / Crimson) */}
          <div
            className="flex items-center gap-1"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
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
                <Minus
                  className="w-2.5 h-2.5 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity"
                  strokeWidth={3}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleToggleMaximize();
              }}
              className="group p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer flex! items-center justify-center"
              title={isMaximized ? "Restore Window" : "Maximize Window"}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#fb7185] shadow-[0_0_8px_rgba(251,113,133,0.55)] flex items-center justify-center group-hover:scale-110 transition-transform">
                {isMaximized ? (
                  <Copy
                    className="w-2 h-2 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity"
                    strokeWidth={3}
                  />
                ) : (
                  <Square
                    className="w-2 h-2 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity"
                    strokeWidth={3}
                  />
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
                <X
                  className="w-2.5 h-2.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  strokeWidth={3}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Transparent Refractive Content Well so Three.js refracted glass shines through cleanly */}
        <div
          className={`relative z-10 flex-1 min-h-0 overflow-auto bg-transparent text-slate-100 font-sans ${
            isInteracting ? "pointer-events-none select-none" : ""
          }`}
        >
          {children}
        </div>

        {/* 8-Direction Resize Handles (All 4 Edges + All 4 Corners) */}
        {!isMaximized &&
          RESIZE_HANDLES.map(({ dir, className }) => (
            <div
              key={dir}
              onPointerDown={(e) => handleResizePointerDown(dir, e)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              className={`absolute z-30 touch-none ${className}`}
              aria-hidden="true"
            />
          ))}

        {/* Subtle Visual Bottom-Right Corner Resize Grip Indicator */}
        {!isFullEdge && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 w-3 h-3 opacity-45"
          >
            <svg viewBox="0 0 12 12" className="w-full h-full">
              <line
                x1="11"
                y1="3"
                x2="3"
                y2="11"
                stroke="#ff858f"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="11"
                y1="7"
                x2="7"
                y2="11"
                stroke="#ff858f"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>
    </>
  );
};

export default DesktopWindow;

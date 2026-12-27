import React, { useState, useEffect, useRef } from "react";
import {
  User,
  Folder,
  Terminal,
  Github,
  Linkedin,
  Instagram,
  Image as ImageIcon,
  Gamepad2,
} from "lucide-react";
import TopBar from "../components/TopBar";
import BottomNav from "../components/BottomNav";
import DesktopWindow from "../components/DesktopWindow";
import AboutContent from "../components/AboutContent";
import ProjectsContent from "../components/ProjectsContent";
import TerminalContact from "../components/TerminalContact";
import FlappyBirdGame from "../components/FlappyBirdGame";
import AndroidPhoneOS from "../components/AndroidPhoneOS";
import { initSoothingAudio } from "../utils/soothingAudio";

const wallpapers = [
  { name: "Moe Crimson Anime", type: "moe" },
  { name: "Japanese Fuji Sakura Dark", url: "/images/japanese_fuji.png" },
  { name: "Japanese Light Sunrise", url: "/images/japanese_light.png" },
  { name: "Japanese Torii Night", url: "/images/japanese_torii.png" },
  { name: "Cyberpunk Arch Neon", url: "/images/arch_wallpaper.png" },
  { name: "Classic Dark Arch", url: "/images/archbg.jpg" },
];

const sakuraPetals = [
  { left: "8%", delay: "0s", duration: "11s", size: 12 },
  { left: "22%", delay: "3.1s", duration: "13s", size: 9 },
  { left: "41%", delay: "1.5s", duration: "10.5s", size: 11 },
  { left: "63%", delay: "4.8s", duration: "12s", size: 10 },
  { left: "82%", delay: "2.2s", duration: "11.5s", size: 12 },
  { left: "93%", delay: "5.5s", duration: "9.8s", size: 8 },
];

const desktopIcons = [
  {
    id: "about",
    name: "About Me",
    icon: User,
    tile: "text-[#ff858f]",
    tint: "from-[#ff5e6c]/32 via-[#e63950]/14 to-transparent",
    action: "window",
  },
  {
    id: "projects",
    name: "Projects",
    icon: Folder,
    tile: "text-[#ff9aa4]",
    tint: "from-[#ff4d5a]/30 via-[#be123c]/14 to-transparent",
    action: "window",
  },
  {
    id: "contact",
    name: "contact.sh",
    icon: Terminal,
    tile: "text-[#7dd3fc]",
    tint: "from-[#38bdf8]/28 via-[#0284c7]/12 to-transparent",
    action: "window",
  },
  {
    id: "flappy",
    name: "Flappy Moe",
    icon: Gamepad2,
    tile: "text-[#f9a8d4]",
    tint: "from-[#f472b6]/30 via-[#a855f7]/14 to-transparent",
    action: "window",
  },
  {
    id: "wallpaper",
    name: "Themes",
    icon: ImageIcon,
    tile: "text-[#fda4af]",
    tint: "from-[#fb7185]/26 via-[#ff4d5a]/10 to-transparent",
    action: "wallpaper",
  },
  {
    id: "github",
    name: "GitHub",
    icon: Github,
    tile: "text-slate-100",
    tint: "from-white/14 via-slate-300/6 to-transparent",
    action: "link",
    url: "https://github.com/alabhyamobar",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    tile: "text-[#7dd3fc]",
    tint: "from-[#38bdf8]/26 via-[#0369a1]/12 to-transparent",
    action: "link",
    url: "https://www.linkedin.com/in/alabhya-mobar-8b44b3307/",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    tile: "text-[#f9a8d4]",
    tint: "from-[#ff5e6c]/26 via-[#c026d3]/16 to-transparent",
    action: "link",
    url: "https://www.instagram.com/alabhyamobar/",
  },
];

const ICON_CELL_W = 92;
const ICON_CELL_H = 92;
const ICON_PAD_X = 16;
const ICON_PAD_Y = 16;
const ICON_DOCK_RESERVE = 92;
const ICON_STORAGE_KEY = "devpor_desktop_icons_v1";

const getGridMetrics = () => {
  if (typeof window === "undefined") {
    return { cols: 12, rows: 6, maxX: 1100, maxY: 520 };
  }
  const areaW = window.innerWidth;
  const areaH = Math.max(200, window.innerHeight - 36 - ICON_DOCK_RESERVE);
  const cols = Math.max(1, Math.floor((areaW - ICON_PAD_X * 2) / ICON_CELL_W));
  const rows = Math.max(1, Math.floor((areaH - ICON_PAD_Y) / ICON_CELL_H));
  const maxX = Math.max(ICON_PAD_X, ICON_PAD_X + (cols - 1) * ICON_CELL_W);
  const maxY = Math.max(ICON_PAD_Y, ICON_PAD_Y + (rows - 1) * ICON_CELL_H);
  return { cols, rows, maxX, maxY };
};

const snapToGrid = (x, y, metrics) => {
  const col = Math.max(
    0,
    Math.min(metrics.cols - 1, Math.round((x - ICON_PAD_X) / ICON_CELL_W)),
  );
  const row = Math.max(
    0,
    Math.min(metrics.rows - 1, Math.round((y - ICON_PAD_Y) / ICON_CELL_H)),
  );
  return {
    col,
    row,
    x: ICON_PAD_X + col * ICON_CELL_W,
    y: ICON_PAD_Y + row * ICON_CELL_H,
  };
};

const buildDefaultIconPositions = () => {
  const metrics = getGridMetrics();
  const defaults = {};
  desktopIcons.forEach((item, idx) => {
    const col = Math.floor(idx / metrics.rows);
    const row = idx % metrics.rows;
    defaults[item.id] = {
      x: ICON_PAD_X + Math.min(col, metrics.cols - 1) * ICON_CELL_W,
      y: ICON_PAD_Y + row * ICON_CELL_H,
    };
  });

  if (typeof window === "undefined") return defaults;
  try {
    const saved = JSON.parse(localStorage.getItem(ICON_STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return defaults;

    const merged = {};
    const occupied = new Set();
    desktopIcons.forEach((item) => {
      const candidate = saved[item.id];
      const base =
        candidate &&
        typeof candidate.x === "number" &&
        typeof candidate.y === "number"
          ? snapToGrid(candidate.x, candidate.y, metrics)
          : snapToGrid(defaults[item.id].x, defaults[item.id].y, metrics);

      const key = `${base.col},${base.row}`;
      if (!occupied.has(key)) {
        occupied.add(key);
        merged[item.id] = { x: base.x, y: base.y };
      } else {
        // Find first free cell so restored icons never overlap
        let placed = false;
        for (let c = 0; c < metrics.cols && !placed; c++) {
          for (let r = 0; r < metrics.rows && !placed; r++) {
            const k = `${c},${r}`;
            if (!occupied.has(k)) {
              occupied.add(k);
              merged[item.id] = {
                x: ICON_PAD_X + c * ICON_CELL_W,
                y: ICON_PAD_Y + r * ICON_CELL_H,
              };
              placed = true;
            }
          }
        }
        if (!placed) merged[item.id] = defaults[item.id];
      }
    });
    return merged;
  } catch {
    return defaults;
  }
};

const Desktop = () => {
  const [maxZIndex, setMaxZIndex] = useState(10);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [wallpaperIdx, setWallpaperIdx] = useState(0);
  const [isMobileLayout, setIsMobileLayout] = useState(
    typeof window !== "undefined" ? window.innerWidth < 1024 : false,
  );
  const [iconPositions, setIconPositions] = useState(buildDefaultIconPositions);
  const [draggingIcon, setDraggingIcon] = useState(null); // { id, x, y, snapX, snapY }
  const iconDragRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileLayout(window.innerWidth < 1024);
      const metrics = getGridMetrics();
      setIconPositions((prev) => {
        const next = {};
        const occupied = new Set();
        desktopIcons.forEach((item) => {
          const p = prev[item.id] || { x: ICON_PAD_X, y: ICON_PAD_Y };
          let snapped = snapToGrid(p.x, p.y, metrics);
          if (occupied.has(`${snapped.col},${snapped.row}`)) {
            for (let c = 0; c < metrics.cols; c++) {
              let found = false;
              for (let r = 0; r < metrics.rows; r++) {
                if (!occupied.has(`${c},${r}`)) {
                  snapped = {
                    col: c,
                    row: r,
                    x: ICON_PAD_X + c * ICON_CELL_W,
                    y: ICON_PAD_Y + r * ICON_CELL_H,
                  };
                  found = true;
                  break;
                }
              }
              if (found) break;
            }
          }
          occupied.add(`${snapped.col},${snapped.row}`);
          next[item.id] = { x: snapped.x, y: snapped.y };
        });
        return next;
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [windows, setWindows] = useState([
    {
      id: "about",
      title: "DevPor 11 — About Me",
      icon: User,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 1,
      defaultSize: { w: 900, h: 600 },
    },
    {
      id: "projects",
      title: "Explorer — /home/alabhya/projects",
      icon: Folder,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 2,
      defaultSize: { w: 920, h: 620 },
    },
    {
      id: "contact",
      title: "Terminal — ~/contact.sh",
      icon: Terminal,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 3,
      defaultSize: { w: 800, h: 540 },
    },
    {
      id: "flappy",
      title: "Flappy Moe — Retro Arcade",
      icon: Gamepad2,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 4,
      defaultSize: { w: 500, h: 540 },
    },
  ]);

  const cycleWallpaper = () => {
    setWallpaperIdx((prev) => (prev + 1) % wallpapers.length);
  };

  const handleOpenWindow = (id) => {
    initSoothingAudio();
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);
    setActiveWindowId(id);

    setWindows((prev) =>
      prev.map((win) => {
        if (win.id === id) {
          return {
            ...win,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
          };
        }
        // On mobile phones, keep one full-screen app focused cleanly at a time
        if (isMobileLayout && win.isOpen) {
          return { ...win, isMinimized: true };
        }
        return win;
      }),
    );
  };

  const handleCloseWindow = (id) => {
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, isOpen: false, isMinimized: false } : win,
      ),
    );
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const handleMinimizeWindow = (id) => {
    setWindows((prev) =>
      prev.map((win) => (win.id === id ? { ...win, isMinimized: true } : win)),
    );
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const handleMaximizeWindow = (id) => {
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, isMaximized: !win.isMaximized } : win,
      ),
    );
    handleFocusWindow(id);
  };

  const handleFocusWindow = (id) => {
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);
    setActiveWindowId(id);
    setWindows((prev) =>
      prev.map((win) => (win.id === id ? { ...win, zIndex: nextZ } : win)),
    );
  };

  const activeWinObj = windows.find(
    (w) => w.id === activeWindowId && w.isOpen && !w.isMinimized,
  );
  const currentWallpaper = wallpapers[wallpaperIdx];

  const handleIconTap = (item) => {
    if (item.action === "window") {
      handleOpenWindow(item.id);
    } else if (item.action === "wallpaper") {
      cycleWallpaper();
    } else if (item.url) {
      window.open(item.url, "_blank");
    }
  };

  const handleIconPointerDown = (item, e) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const pos = iconPositions[item.id] || { x: ICON_PAD_X, y: ICON_PAD_Y };
    iconDragRef.current = {
      item,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleIconPointerMove = (e) => {
    const drag = iconDragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;

    const metrics = getGridMetrics();
    const rawX = Math.max(ICON_PAD_X - 8, Math.min(metrics.maxX + 8, drag.originX + dx));
    const rawY = Math.max(ICON_PAD_Y - 8, Math.min(metrics.maxY + 8, drag.originY + dy));
    const snapped = snapToGrid(rawX, rawY, metrics);

    setDraggingIcon({
      id: drag.item.id,
      x: rawX,
      y: rawY,
      snapX: snapped.x,
      snapY: snapped.y,
    });
  };

  const handleIconPointerUp = (e) => {
    const drag = iconDragRef.current;
    if (!drag) return;
    iconDragRef.current = null;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    if (!drag.moved) {
      setDraggingIcon(null);
      handleIconTap(drag.item);
      return;
    }

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    const metrics = getGridMetrics();
    const target = snapToGrid(drag.originX + dx, drag.originY + dy, metrics);

    setIconPositions((prev) => {
      const next = { ...prev };
      // If another icon sits in the target cell, cleanly swap positions
      const occupantId = Object.keys(prev).find(
        (k) =>
          k !== drag.item.id &&
          Math.abs(prev[k].x - target.x) < 4 &&
          Math.abs(prev[k].y - target.y) < 4,
      );
      if (occupantId) {
        next[occupantId] = { x: drag.originX, y: drag.originY };
      }
      next[drag.item.id] = { x: target.x, y: target.y };
      try {
        localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });

    setDraggingIcon(null);
  };

  // Dedicated aesthetic Android Phone OS on mobile/tablet (< 1024px) — zero desktop layout!
  if (isMobileLayout) {
    return (
      <AndroidPhoneOS
        wallpapers={wallpapers}
        wallpaperIdx={wallpaperIdx}
        onCycleWallpaper={cycleWallpaper}
      />
    );
  }

  return (
    <div
      onClick={() => initSoothingAudio()}
      className="h-[100dvh] w-screen overflow-hidden select-none bg-[#16161f] relative"
    >
      {/* Wallpaper Layer: Default Moe Crimson-Obsidian Anime Theme or Image Wallpaper */}
      {currentWallpaper.type === "moe" ? (
        <div className="absolute inset-0 bg-[#16161f] pointer-events-none overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="deskMoeA" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff4757" />
                <stop offset="100%" stopColor="#cf1f3d" />
              </linearGradient>
              <linearGradient id="deskMoeB" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff5e6c" />
                <stop offset="100%" stopColor="#c41939" />
              </linearGradient>
            </defs>
            <path
              d="M640,-80 C760,210 1050,180 1240,340 C1380,455 1450,330 1520,160 L1520,-80 Z"
              fill="url(#deskMoeA)"
              opacity="0.95"
            />
            <path
              d="M-80,410 C140,320 270,580 440,670 C610,760 700,520 880,630 C1020,715 990,940 990,960 L-80,960 Z"
              fill="url(#deskMoeB)"
              opacity="0.95"
            />
          </svg>

          <div className="absolute inset-0 moe-halftone opacity-25" />
          <div className="hidden md:flex absolute right-8 bottom-24 flex-col items-end gap-1 text-white/15 font-mono pointer-events-none">
            <span className="text-4xl font-bold tracking-[0.2em]">モエ</span>
            <span className="text-[11px] tracking-[0.35em] text-[#ff858f]/45">
              DEVPOR 11 // ANIME EDITION
            </span>
          </div>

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
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out opacity-95 flex flex-col pointer-events-none"
          style={{ backgroundImage: `url('${currentWallpaper.url}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/50" />
        </div>
      )}

      <div className="relative h-full w-full flex flex-col z-10">
        <TopBar
          activeWindowTitle={activeWinObj ? activeWinObj.title : null}
          onOpenWindow={handleOpenWindow}
          openWindows={windows}
          wallpaper={currentWallpaper}
        />

        {/* Draggable Desktop Icon Field (grid-snapping, swap-on-drop, persisted) */}
        <div className="flex-1 min-h-0 relative overflow-hidden">
          {/* Subtle Liquid Glass Drop-Target Ghost Slot while dragging */}
          {draggingIcon && (
            <div
              aria-hidden="true"
              style={{
                left: `${draggingIcon.snapX}px`,
                top: `${draggingIcon.snapY}px`,
              }}
              className="pointer-events-none absolute w-20 h-[82px] rounded-2xl border border-dashed border-[#ff858f]/55 bg-white/[0.06] backdrop-blur-md shadow-[0_0_20px_rgba(255,77,90,0.18)] transition-all duration-100"
            />
          )}

          {desktopIcons.map((item) => {
            const Icon = item.icon;
            const isDragging = draggingIcon?.id === item.id;
            const pos = isDragging
              ? { x: draggingIcon.x, y: draggingIcon.y }
              : iconPositions[item.id] || { x: ICON_PAD_X, y: ICON_PAD_Y };

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handleIconPointerDown(item, e)}
                onPointerMove={handleIconPointerMove}
                onPointerUp={handleIconPointerUp}
                onPointerCancel={handleIconPointerUp}
                style={{
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                }}
                className={`group absolute w-20 touch-none flex flex-col items-center gap-1.5 p-1.5 rounded-2xl border text-center select-none ${
                  isDragging
                    ? "z-30 cursor-grabbing scale-106 bg-white/[0.10] border-white/25 backdrop-blur-md shadow-2xl transition-none"
                    : "z-10 cursor-grab border-transparent hover:bg-white/[0.06] hover:backdrop-blur-md hover:border-white/14 transition-[left,top,background-color,border-color,transform] duration-200 ease-out"
                }`}
              >
                <div
                  className={`relative w-12 h-12 rounded-[16px] liquid-glass-icon flex items-center justify-center overflow-hidden transition-transform duration-200 ${
                    isDragging
                      ? "scale-105 ring-1 ring-[#ff858f]/55"
                      : "group-hover:scale-108 group-hover:-translate-y-0.5"
                  } ${item.tile}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.tint}`}
                  />
                  <Icon
                    className="relative z-10 w-5 h-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                    strokeWidth={2}
                  />
                </div>
                <span className="text-slate-100 text-[11px] leading-tight font-medium group-hover:text-[#ffd1dc] drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.9)] truncate w-full pointer-events-none">
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>

        {windows.map((win) => (
          <DesktopWindow
            key={win.id}
            id={win.id}
            title={win.title}
            icon={win.icon}
            isOpen={win.isOpen}
            isMinimized={win.isMinimized}
            isMaximized={win.isMaximized}
            isActive={activeWindowId === win.id}
            isMobile={false}
            wallpaper={currentWallpaper}
            zIndex={win.zIndex}
            defaultSize={win.defaultSize}
            onClose={handleCloseWindow}
            onMinimize={handleMinimizeWindow}
            onMaximize={handleMaximizeWindow}
            onFocus={handleFocusWindow}
          >
            {win.id === "about" && <AboutContent />}
            {win.id === "projects" && <ProjectsContent />}
            {win.id === "contact" && (
              <TerminalContact
                onOpenWindow={handleOpenWindow}
                onCycleWallpaper={cycleWallpaper}
                onCloseWindow={handleCloseWindow}
              />
            )}
            {win.id === "flappy" && <FlappyBirdGame />}
          </DesktopWindow>
        ))}

        <BottomNav
          openWindows={windows}
          onOpenWindow={handleOpenWindow}
          activeWindowId={activeWindowId}
        />
      </div>
    </div>
  );
};

export default Desktop;

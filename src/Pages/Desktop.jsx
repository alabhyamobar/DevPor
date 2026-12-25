import React, { useState, useEffect } from "react";
import {
  User,
  Folder,
  Terminal,
  Github,
  Linkedin,
  Instagram,
  Image as ImageIcon,
  Gamepad2,
  Sparkles,
} from "lucide-react";
import TopBar from "../components/TopBar";
import BottomNav from "../components/BottomNav";
import DesktopWindow from "../components/DesktopWindow";
import AboutContent from "../components/AboutContent";
import ProjectsContent from "../components/ProjectsContent";
import TerminalContact from "../components/TerminalContact";
import FlappyBirdGame from "../components/FlappyBirdGame";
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
    tile: "bg-gradient-to-br from-[#ff5e6c] to-[#e63950] text-white border-[#ff8fa0]/40 shadow-[#ff4757]/30",
    action: "window",
  },
  {
    id: "projects",
    name: "Projects",
    icon: Folder,
    tile: "bg-gradient-to-br from-[#ff525e] to-[#d92642] text-white border-[#ff858f]/40 shadow-[#ff4757]/30",
    action: "window",
  },
  {
    id: "contact",
    name: "contact.sh",
    icon: Terminal,
    tile: "bg-[#1d1d28]/90 text-[#38bdf8] border-[#38bdf8]/40 shadow-black/50",
    action: "window",
  },
  {
    id: "flappy",
    name: "Flappy Moe",
    icon: Gamepad2,
    tile: "bg-gradient-to-br from-[#fb7185] to-[#e11d48] text-white border-[#fda4af]/40 shadow-rose-500/30",
    action: "window",
  },
  {
    id: "wallpaper",
    name: "Themes",
    icon: ImageIcon,
    tile: "bg-[#1d1d28]/90 text-[#ff6b78] border-[#ff4d5a]/40 shadow-black/50",
    action: "wallpaper",
  },
  {
    id: "github",
    name: "GitHub",
    icon: Github,
    tile: "bg-[#1d1d28]/90 text-slate-100 border-white/15 shadow-black/50",
    action: "link",
    url: "https://github.com/alabhyamobar",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    tile: "bg-[#1d1d28]/90 text-[#38bdf8] border-[#38bdf8]/35 shadow-black/50",
    action: "link",
    url: "https://www.linkedin.com/in/alabhya-mobar-8b44b3307/",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    tile: "bg-gradient-to-br from-[#ff5e6c]/90 to-[#c026d3]/85 text-white border-pink-300/35 shadow-pink-500/25",
    action: "link",
    url: "https://www.instagram.com/alabhyamobar/",
  },
];

const Desktop = () => {
  const [maxZIndex, setMaxZIndex] = useState(10);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [wallpaperIdx, setWallpaperIdx] = useState(0);
  const [mobileTime, setMobileTime] = useState(new Date());
  const [isMobileLayout, setIsMobileLayout] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    const handleResize = () => setIsMobileLayout(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isMobileLayout) return undefined;
    const t = setInterval(() => setMobileTime(new Date()), 1000);
    return () => clearInterval(t);
  }, [isMobileLayout]);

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
  const hasVisibleMobileApp =
    isMobileLayout && windows.some((w) => w.isOpen && !w.isMinimized);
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
        />

        {isMobileLayout ? (
          /* Native Aesthetic Moe Mobile OS Home Screen */
          <div className="flex-1 min-h-0 flex flex-col justify-between px-4 pt-5 pb-24 overflow-y-auto">
            {/* Moe Mobile Clock & Identity Hero Glass Widget */}
            <div className="w-full max-w-sm mx-auto bg-[#181822]/78 backdrop-blur-2xl border border-white/12 rounded-3xl p-5 shadow-[0_18px_48px_rgba(0,0,0,0.55)] relative overflow-hidden">
              <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#ff4757]/20 blur-2xl" />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-white leading-none">
                    {mobileTime.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div className="text-xs font-mono text-[#ff9aa4] mt-1.5">
                    {mobileTime.toLocaleDateString("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "short",
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={cycleWallpaper}
                  className="px-3 py-1.5 rounded-full bg-[#ff4d5a]/20 border border-[#ff4d5a]/40 text-[#ffd1dc] text-[10px] font-mono font-semibold flex! items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#ff5e6c]" />
                  <span>Theme</span>
                </button>
              </div>

              <div className="relative mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-200 font-semibold">
                  Alabhya Mobar
                </span>
                <span className="text-[#38bdf8]">DevPor 11 // モエ</span>
              </div>
            </div>

            {/* Symmetrical 4-Column Mobile App Grid (Every icon visible & thumb-friendly) */}
            <div className="w-full max-w-sm mx-auto mt-6 bg-[#161620]/65 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-xl">
              <div className="grid grid-cols-4 gap-y-4 gap-x-2">
                {desktopIcons.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleIconTap(item)}
                      className="group flex! flex-col items-center gap-1.5 p-1 rounded-2xl active:scale-90 transition-transform cursor-pointer"
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-md ${item.tile}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-slate-100 text-[10px] leading-tight font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate w-full text-center">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-1" />
          </div>
        ) : (
          /* Desktop & Tablet Medium Icon Grid (auto-wraps columns safely above dock) */
          <div className="flex-1 min-h-0 px-4 pt-4 pb-24 flex flex-col flex-wrap content-start items-start gap-2.5 overflow-hidden">
            {desktopIcons.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => handleIconTap(item)}
                  className="group w-20 shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-[#1a1a24]/65 hover:backdrop-blur-md border border-transparent hover:border-[#ff4d5a]/30 transition-all duration-200 cursor-pointer text-center"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-md group-hover:scale-108 group-hover:-translate-y-0.5 transition-all duration-200 ${item.tile}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-slate-100 text-[11px] leading-tight font-medium group-hover:text-[#ff858f] drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.9)] truncate w-full">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        )}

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
            isMobile={isMobileLayout}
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

        {/* Hide bottom dock on mobile while a full-screen app sheet is open so nothing gets covered */}
        {!hasVisibleMobileApp && (
          <BottomNav
            openWindows={windows}
            onOpenWindow={handleOpenWindow}
            activeWindowId={activeWindowId}
          />
        )}
      </div>
    </div>
  );
};

export default Desktop;

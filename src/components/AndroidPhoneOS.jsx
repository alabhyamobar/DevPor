import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Folder,
  Terminal,
  Gamepad2,
  Palette,
  Github,
  Linkedin,
  Instagram,
  Wifi,
  Signal,
  Volume2,
  VolumeX,
  Sparkles,
  Search,
  ArrowLeft,
  X,
  ChevronLeft,
  Square,
  SlidersHorizontal,
  Lock,
  Trash2,
  Flower2,
  ChevronDown,
  ExternalLink,
  Code2,
} from "lucide-react";
import AboutContent from "./AboutContent";
import ProjectsContent from "./ProjectsContent";
import TerminalContact from "./TerminalContact";
import FlappyBirdGame from "./FlappyBirdGame";
import {
  initSoothingAudio,
  subscribeAudioState,
  toggleGlobalMute,
} from "../utils/soothingAudio";

const sakuraPetals = [
  { left: "10%", delay: "0s", duration: "10.5s", size: 10 },
  { left: "28%", delay: "2.8s", duration: "12.5s", size: 8 },
  { left: "52%", delay: "1.3s", duration: "11s", size: 9 },
  { left: "74%", delay: "4.1s", duration: "10s", size: 10 },
  { left: "90%", delay: "2.1s", duration: "11.8s", size: 7 },
];

const androidApps = [
  {
    id: "about",
    label: "About",
    headerTitle: "About Alabhya",
    subtitle: "Profile & Skills",
    icon: User,
    tile: "text-[#ff858f] from-[#ff5e6c]/32 via-[#e63950]/14 to-transparent",
    type: "app",
    pinned: true,
    keywords: "about bio skills mern genai stack experience",
  },
  {
    id: "projects",
    label: "Projects",
    headerTitle: "Projects",
    subtitle: "Portfolio & Code",
    icon: Folder,
    tile: "text-[#ff9aa4] from-[#ff4d5a]/30 via-[#be123c]/14 to-transparent",
    type: "app",
    pinned: true,
    keywords: "projects work apps portfolio github demo",
  },
  {
    id: "contact",
    label: "Termux",
    headerTitle: "Termux · contact.sh",
    subtitle: "Interactive Shell",
    icon: Terminal,
    tile: "text-[#7dd3fc] from-[#38bdf8]/28 via-[#0284c7]/12 to-transparent",
    type: "app",
    pinned: true,
    keywords: "terminal termux contact email shell bash cli",
  },
  {
    id: "flappy",
    label: "Flappy Moe",
    headerTitle: "Flappy Moe Arcade",
    subtitle: "Mini Game",
    icon: Gamepad2,
    tile: "text-[#f9a8d4] from-[#f472b6]/30 via-[#a855f7]/14 to-transparent",
    type: "app",
    pinned: true,
    keywords: "game play flappy bird arcade moe fun",
  },
  {
    id: "themes",
    label: "Themes",
    subtitle: "Switch Wallpaper",
    icon: Palette,
    tile: "text-[#fda4af] from-[#fb7185]/26 via-[#ff4d5a]/10 to-transparent",
    type: "theme",
    pinned: false,
    keywords: "themes wallpaper background anime color",
  },
  {
    id: "github",
    label: "GitHub",
    subtitle: "Open Source",
    icon: Github,
    tile: "text-slate-100 from-white/14 via-slate-300/6 to-transparent",
    type: "link",
    url: "https://github.com/alabhyamobar",
    pinned: false,
    keywords: "github git code repos source",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    subtitle: "Network",
    icon: Linkedin,
    tile: "text-[#7dd3fc] from-[#38bdf8]/26 via-[#0369a1]/12 to-transparent",
    type: "link",
    url: "https://www.linkedin.com/in/alabhya-mobar-8b44b3307/",
    pinned: false,
    keywords: "linkedin profile career work social",
  },
  {
    id: "instagram",
    label: "Instagram",
    subtitle: "Social",
    icon: Instagram,
    tile: "text-[#f9a8d4] from-[#ff5e6c]/26 via-[#c026d3]/16 to-transparent",
    type: "link",
    url: "https://www.instagram.com/alabhyamobar/",
    pinned: false,
    keywords: "instagram social photos",
  },
];

const AndroidPhoneOS = ({ wallpapers, wallpaperIdx, onCycleWallpaper }) => {
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [isMuted, setIsMuted] = useState(false);
  const [showPetals, setShowPetals] = useState(true);
  const [activeAppId, setActiveAppId] = useState(null);
  const [recentAppIds, setRecentAppIds] = useState([]);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Lock root viewport scrolling while Android Phone OS is mounted so zero white space or extra scroll can ever appear
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const unsub = subscribeAudioState((muted) => setIsMuted(muted));
    return () => unsub();
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  };

  const handleCycleTheme = () => {
    const nextIdx = (wallpaperIdx + 1) % wallpapers.length;
    onCycleWallpaper();
    showToast(`Theme: ${wallpapers[nextIdx].name}`);
  };

  const handleToggleAudio = (e) => {
    if (e) e.stopPropagation();
    const muted = toggleGlobalMute();
    showToast(muted ? "Ambient audio muted" : "Ambient audio playing");
  };

  const handleOpenApp = (id) => {
    initSoothingAudio();
    setShadeOpen(false);
    setRecentsOpen(false);
    setActiveAppId(id);
    setRecentAppIds((prev) => [id, ...prev.filter((item) => item !== id)]);
  };

  const handleAppAction = (app) => {
    initSoothingAudio();
    if (app.type === "app") {
      handleOpenApp(app.id);
    } else if (app.type === "theme") {
      handleCycleTheme();
    } else if (app.url) {
      window.open(app.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleNavBack = () => {
    if (shadeOpen) {
      setShadeOpen(false);
      return;
    }
    if (recentsOpen) {
      setRecentsOpen(false);
      return;
    }
    if (activeAppId) {
      setActiveAppId(null);
      return;
    }
    if (searchQuery) {
      setSearchQuery("");
    }
  };

  const handleNavHome = () => {
    setShadeOpen(false);
    setRecentsOpen(false);
    setActiveAppId(null);
  };

  const handleNavRecents = () => {
    setShadeOpen(false);
    setRecentsOpen((prev) => !prev);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      handleOpenApp("contact");
      return;
    }
    const match = androidApps.find(
      (app) =>
        app.label.toLowerCase().includes(q) ||
        app.keywords.toLowerCase().includes(q),
    );
    if (match) {
      handleAppAction(match);
      setSearchQuery("");
    } else {
      handleOpenApp("contact");
      setSearchQuery("");
    }
  };

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return androidApps;
    return androidApps.filter(
      (app) =>
        app.label.toLowerCase().includes(q) ||
        app.subtitle.toLowerCase().includes(q) ||
        app.keywords.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const currentWallpaper = wallpapers[wallpaperIdx] || wallpapers[0];
  const activeApp = androidApps.find((a) => a.id === activeAppId) || null;
  const dockApps = androidApps.filter((a) => a.pinned);

  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const dateLine = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <div
      onClick={() => initSoothingAudio()}
      className="fixed inset-0 w-full h-full overflow-hidden overscroll-none select-none bg-[#0b0b12] flex items-center justify-center"
    >
      {/* Ambient backdrop visible only on wider tablet viewports around the centered flagship Android frame */}
      <div className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#ff4757]/18 blur-[120px]" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#38bdf8]/12 blur-[120px]" />
      </div>

      {/* Main Android Phone Shell: edge-to-edge on mobile phones, sleek centered flagship frame on tablets */}
      <div className="relative w-full h-full sm:max-w-[430px] sm:h-[94dvh] sm:max-h-[880px] sm:rounded-[40px] sm:border-[3px] sm:border-white/15 sm:shadow-[0_28px_90px_rgba(0,0,0,0.85)] overflow-hidden bg-[#12121b] flex flex-col">
        {/* Wallpaper Background Layer */}
        {currentWallpaper.type === "moe" ? (
          <div className="pointer-events-none absolute inset-0 bg-[#12121b] overflow-hidden">
            <svg
              aria-hidden="true"
              viewBox="0 0 420 880"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full"
            >
              <defs>
                <linearGradient id="andHomeA" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff4d5a" />
                  <stop offset="100%" stopColor="#b81436" />
                </linearGradient>
                <linearGradient id="andHomeB" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ff6b78" />
                  <stop offset="100%" stopColor="#881337" />
                </linearGradient>
              </defs>
              <path
                d="M150,-40 C200,150 320,145 395,275 C445,360 450,180 450,-40 Z"
                fill="url(#andHomeA)"
                opacity="0.86"
              />
              <path
                d="M-40,460 C70,395 140,565 250,625 C345,675 375,535 460,595 L460,920 L-40,920 Z"
                fill="url(#andHomeB)"
                opacity="0.78"
              />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d15]/35 via-transparent to-[#0b0b12]/72" />
            <div className="absolute inset-0 moe-halftone opacity-22" />
          </div>
        ) : (
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center transition-all duration-700"
            style={{ backgroundImage: `url('${currentWallpaper.url}')` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/75" />
          </div>
        )}

        {/* Drifting Sakura Petals */}
        {showPetals && !activeApp && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
            {sakuraPetals.map((p, idx) => (
              <span
                key={idx}
                className="moe-petal absolute -top-5 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#ffd6de] to-[#ff4d5a]/85 opacity-60"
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
        )}

        {/* Persistent Android Status Bar (tap to pull down Quick Settings) */}
        <header
          role="button"
          tabIndex={0}
          aria-label="Toggle Android Quick Settings"
          onClick={() => {
            setRecentsOpen(false);
            setShadeOpen((prev) => !prev);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShadeOpen((prev) => !prev);
            }
          }}
          className="relative z-40 shrink-0 h-9 px-4 flex items-center justify-between text-xs font-mono font-semibold text-white bg-gradient-to-b from-black/55 to-transparent cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="tracking-tight">
              {hours}:{minutes}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff5e6c] animate-pulse" />
          </div>

          {/* Sleek Android Center Punch-Hole Camera + Quick Settings indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 border border-white/10 shadow-inner">
            <span className="w-2.5 h-2.5 rounded-full bg-[#11131c] ring-1 ring-white/15 flex items-center justify-center">
              <span className="w-1 h-1 rounded-full bg-[#38bdf8]/65" />
            </span>
            <ChevronDown
              className={`w-3 h-3 text-[#ff9aa4] transition-transform duration-200 ${
                shadeOpen ? "rotate-180" : ""
              }`}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#ffd1dc] font-bold">5G</span>
            <Signal className="w-3.5 h-3.5 text-white/90" />
            <Wifi className="w-3.5 h-3.5 text-[#38bdf8]" />
            <div className="flex items-center gap-1">
              <div className="w-5 h-2.5 rounded-[4px] border border-white/80 p-[1.5px] flex items-center">
                <div className="w-full h-full rounded-[1.5px] bg-gradient-to-r from-[#ff4d5a] to-[#ff8fa0]" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Viewport: Home Screen OR Full-Screen Android App */}
        <main className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
          {activeApp ? (
            /* Native Full-Screen Android App Container */
            <div className="flex-1 min-h-0 flex flex-col bg-[#13131c]/98 android-sheet-in">
              {/* Native Android App Bar */}
              <div className="shrink-0 h-13 px-3.5 bg-[#191925]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveAppId(null)}
                    aria-label="Back to Home"
                    className="w-9 h-9 rounded-full bg-white/6 hover:bg-[#ff4d5a]/20 border border-white/10 text-slate-100 flex! items-center justify-center active:scale-90 transition-all shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div
                    className={`relative w-7 h-7 rounded-xl liquid-glass-icon overflow-hidden flex items-center justify-center shrink-0 ${activeApp.tile}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeApp.tile}`}
                    />
                    <activeApp.icon className="relative z-10 w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-sm font-semibold text-white truncate leading-tight">
                      {activeApp.headerTitle || activeApp.label}
                    </h1>
                    <p className="text-[10px] font-mono text-[#ff9aa4] truncate">
                      {activeApp.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveAppId(null)}
                  aria-label="Close app"
                  className="w-8 h-8 rounded-full bg-white/6 hover:bg-[#ff4757]/25 text-slate-300 hover:text-white flex! items-center justify-center active:scale-90 transition-all shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Android App Content */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
                {activeApp.id === "about" && <AboutContent />}
                {activeApp.id === "projects" && <ProjectsContent />}
                {activeApp.id === "contact" && (
                  <TerminalContact
                    onOpenWindow={handleOpenApp}
                    onCycleWallpaper={handleCycleTheme}
                    onCloseWindow={() => setActiveAppId(null)}
                  />
                )}
                {activeApp.id === "flappy" && <FlappyBirdGame />}
              </div>
            </div>
          ) : (
            /* Aesthetic Android 15 Material You + Moe Anime Home Screen (fits viewport cleanly with zero scroll needed) */
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 px-3.5 pt-1 pb-2 overflow-y-auto no-scrollbar overscroll-contain">
              {/* Top Section: Material You At-a-Glance Clock Widget + Search Pill + Bento Row */}
              <div className="space-y-2 shrink-0">
                {/* At-a-Glance Material You Hero Widget */}
                <div className="relative rounded-[24px] bg-[#171723]/76 backdrop-blur-2xl border border-white/12 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] overflow-hidden">
                  <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#ff4d5a]/22 blur-2xl" />
                  <div className="relative flex items-center justify-between gap-2.5">
                    <div>
                      <div className="flex items-baseline gap-1 font-bold tracking-tight leading-none">
                        <span className="text-[2.1rem] text-white">
                          {hours}
                        </span>
                        <span className="text-[1.8rem] text-[#ff5e6c] animate-pulse">
                          :
                        </span>
                        <span className="text-[2.1rem] bg-gradient-to-r from-[#ffd1dc] to-[#ff6b78] bg-clip-text text-transparent">
                          {minutes}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-mono text-slate-300">
                        {dateLine}
                      </p>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/6 border border-white/10 text-[9.5px] font-mono text-[#ffd1dc]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>MERN · GenAI · WebGL</span>
                      </div>
                    </div>

                    {/* Right Material You Action Pill Stack */}
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        onClick={handleCycleTheme}
                        className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#ff4d5a]/28 to-[#ff7584]/22 border border-[#ff7584]/45 text-[#ffe2e7] text-[10px] font-mono font-semibold flex! items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-[#ff7584]" />
                        <span>Theme</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShadeOpen(true)}
                        className="px-2.5 py-1 rounded-full bg-white/6 border border-white/10 text-slate-300 text-[10px] font-mono flex! items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3 h-3 text-[#38bdf8]" />
                        <span>Quick</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Iconic Android Material You Search / Command Capsule */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#171723]/82 backdrop-blur-xl border border-white/12 shadow-lg focus-within:border-[#ff5e6c]/60 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#ff5e6c] to-[#e11d48] flex items-center justify-center text-white shrink-0 shadow-sm">
                    <Search className="w-3 h-3" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search apps or run contact.sh..."
                    className="flex-1 min-w-0 bg-transparent text-[11.5px] text-slate-100 placeholder:text-slate-400 focus:outline-none font-mono"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-slate-400 hover:text-white flex! items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenApp("contact")}
                      title="Open Termux"
                      className="px-2 py-0.5 rounded-full bg-[#38bdf8]/15 border border-[#38bdf8]/35 text-[#38bdf8] text-[10px] font-mono flex! items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>sh</span>
                    </button>
                  )}
                </form>

                {/* Bento Aesthetic Dual Mini-Widgets Row */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Profile Mini Widget */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenApp("about")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleOpenApp("about");
                      }
                    }}
                    className="rounded-[20px] bg-[#181825]/76 backdrop-blur-xl border border-white/12 p-2.5 flex flex-col justify-between gap-1.5 active:scale-[0.97] transition-transform cursor-pointer shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#ff5e6c] to-[#be123c] flex items-center justify-center text-white font-bold text-xs shadow-md shadow-[#ff4757]/30">
                        <Code2 className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#ff4d5a]/18 text-[#ff9aa4]">
                        モエ OS
                      </span>
                    </div>
                    <div>
                      <p className="text-[11.5px] font-bold text-white leading-tight truncate">
                        Alabhya Mobar
                      </p>
                      <p className="text-[9.5px] font-mono text-slate-400 truncate mt-0.5">
                        Full-Stack · AI
                      </p>
                    </div>
                  </div>

                  {/* Ambient Audio + Quick Arcade Widget */}
                  <div className="rounded-[20px] bg-[#181825]/76 backdrop-blur-xl border border-white/12 p-2.5 flex flex-col justify-between gap-1.5 shadow-md">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handleToggleAudio}
                        aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                        className={`w-7 h-7 rounded-xl border flex! items-center justify-center active:scale-90 transition-all cursor-pointer ${
                          isMuted
                            ? "bg-white/6 border-white/12 text-slate-400"
                            : "bg-[#38bdf8]/18 border-[#38bdf8]/45 text-[#38bdf8]"
                        }`}
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Mini Audio Visualizer Bars */}
                      <div className="flex items-end gap-[3px] h-3.5 pr-0.5">
                        {[0, 0.25, 0.5, 0.15].map((delay, i) => (
                          <span
                            key={i}
                            className={`w-[3px] rounded-full ${
                              isMuted
                                ? "h-1.5 bg-slate-600"
                                : "h-3.5 bg-gradient-to-t from-[#ff4d5a] to-[#ffd1dc] android-eq-bar"
                            }`}
                            style={
                              isMuted ? undefined : { animationDelay: `${delay}s` }
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenApp("flappy")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenApp("flappy");
                        }
                      }}
                      className="cursor-pointer active:opacity-80"
                    >
                      <p className="text-[11.5px] font-bold text-white leading-tight truncate">
                        {isMuted ? "Audio Muted" : "Lo-Fi Synth"}
                      </p>
                      <p className="text-[9.5px] font-mono text-[#ff9aa4] truncate mt-0.5">
                        Tap · Play Flappy →
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Android 4-Column Material You Squircle App Grid */}
              <div className="my-auto rounded-[24px] bg-[#141420]/66 backdrop-blur-xl border border-white/10 px-3 py-2.5 shadow-xl">
                {filteredApps.length === 0 ? (
                  <div className="py-4 text-center font-mono text-xs text-slate-400">
                    No matching app. Press Enter to open Termux.
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-y-2.5 gap-x-2">
                    {filteredApps.map((app) => {
                      const Icon = app.icon;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => handleAppAction(app)}
                          className="group flex! flex-col items-center gap-1 active:scale-90 transition-transform cursor-pointer"
                        >
                          <div
                            className={`relative w-[46px] h-[46px] rounded-[16px] liquid-glass-icon overflow-hidden flex items-center justify-center ${app.tile}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${app.tile}`}
                            />
                            <Icon
                              className="relative z-10 w-[20px] h-[20px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                              strokeWidth={2}
                            />
                            {app.type === "link" && (
                              <ExternalLink className="relative z-10 w-2.5 h-2.5 absolute top-1 right-1 opacity-70" />
                            )}
                          </div>
                          <span className="text-[10px] font-medium text-slate-100 leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate w-full text-center">
                            {app.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Floating Frosted Glass Android Dock */}
              <div className="shrink-0 rounded-[22px] bg-[#161623]/84 backdrop-blur-2xl border border-white/14 px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.55)]">
                <div className="grid grid-cols-4 gap-2">
                  {dockApps.map((app) => {
                    const Icon = app.icon;
                    const isRecent = recentAppIds.includes(app.id);
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => handleOpenApp(app.id)}
                        aria-label={app.label}
                        className="flex! flex-col items-center justify-center gap-1 active:scale-90 transition-transform cursor-pointer"
                      >
                        <div
                          className={`relative w-10 h-10 rounded-[14px] liquid-glass-icon overflow-hidden flex items-center justify-center ${app.tile}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${app.tile}`}
                          />
                          <Icon
                            className="relative z-10 w-[18px] h-[18px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]"
                            strokeWidth={2}
                          />
                        </div>
                        <span
                          className={`h-1 rounded-full transition-all ${
                            isRecent
                              ? "w-4 bg-[#ff5e6c]"
                              : "w-1 bg-white/20"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Android Toast Notification Pill */}
        {toast && (
          <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#181826]/95 border border-[#ff5e6c]/45 text-[#ffe6ea] font-mono text-[11px] shadow-2xl whitespace-nowrap android-sheet-in">
            {toast}
          </div>
        )}

        {/* Android 15 Pull-Down Quick Settings Shade */}
        {shadeOpen && (
          <div
            onClick={() => setShadeOpen(false)}
            className="absolute inset-0 z-50 bg-black/55 backdrop-blur-md flex flex-col pt-11 px-4 pb-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-[30px] bg-[#161622]/96 border border-white/14 p-4 shadow-2xl android-shade-in space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">
                    Alabhya OS 15{" "}
                    <span className="text-[#ff5e6c] font-mono">モエ</span>
                  </p>
                  <p className="text-[10px] font-mono text-slate-400">
                    {dateLine}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShadeOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/8 text-slate-200 flex! items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Material You 2x2 Quick Setting Pill Tiles */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className={`p-3 rounded-[22px] border text-left flex! items-center gap-2.5 active:scale-95 transition-all cursor-pointer ${
                    !isMuted
                      ? "bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] border-[#ff9aa4]/50 text-white"
                      : "bg-white/6 border-white/10 text-slate-300"
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">Sound</div>
                    <div className="text-[10px] opacity-80 truncate">
                      {isMuted ? "Muted" : "Ambient On"}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleCycleTheme}
                  className="p-3 rounded-[22px] bg-[#221c2c] border border-[#ff5e6c]/40 text-white text-left flex! items-center gap-2.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Palette className="w-4 h-4 text-[#ff7584] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      Wallpaper
                    </div>
                    <div className="text-[10px] text-[#ffd1dc] truncate">
                      {currentWallpaper.name}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPetals((prev) => {
                      const next = !prev;
                      showToast(
                        next ? "Sakura petals enabled" : "Sakura petals hidden",
                      );
                      return next;
                    });
                  }}
                  className={`p-3 rounded-[22px] border text-left flex! items-center gap-2.5 active:scale-95 transition-all cursor-pointer ${
                    showPetals
                      ? "bg-[#25192a] border-[#ff7584]/45 text-[#ffe2e7]"
                      : "bg-white/6 border-white/10 text-slate-300"
                  }`}
                >
                  <Flower2 className="w-4 h-4 text-[#ff8a95] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      Sakura FX
                    </div>
                    <div className="text-[10px] opacity-80 truncate">
                      {showPetals ? "Active" : "Off"}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="p-3 rounded-[22px] bg-white/6 border border-white/10 text-slate-200 text-left flex! items-center gap-2.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      Lock Phone
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      Back to Hero
                    </div>
                  </div>
                </button>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Android 15 · Moe Skin</span>
                <span className="text-[#ff9aa4]">
                  {recentAppIds.length} recent app
                  {recentAppIds.length === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Android Recents / App Switcher Overlay */}
        {recentsOpen && (
          <div
            onClick={() => setRecentsOpen(false)}
            className="absolute inset-0 z-40 bg-[#0c0c14]/86 backdrop-blur-xl flex flex-col justify-between pt-14 pb-16 px-4 android-sheet-in"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider text-[#ffd1dc] uppercase">
                Recent Apps
              </span>
              {recentAppIds.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRecentAppIds([]);
                    setActiveAppId(null);
                    setRecentsOpen(false);
                    showToast("Cleared recent apps");
                  }}
                  className="px-3 py-1 rounded-full bg-white/8 border border-white/12 text-[11px] font-mono text-slate-200 flex! items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3 text-[#ff5e6c]" />
                  <span>Clear all</span>
                </button>
              )}
            </div>

            {recentAppIds.length === 0 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="my-auto text-center space-y-3"
              >
                <p className="text-sm font-semibold text-slate-200">
                  No recent apps open
                </p>
                <p className="text-xs font-mono text-slate-400">
                  Launch an app from your Android home screen
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {dockApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handleOpenApp(app.id)}
                      className="px-3 py-1.5 rounded-full bg-[#1a1a28] border border-[#ff5e6c]/35 text-xs font-mono text-[#ffd1dc] cursor-pointer"
                    >
                      {app.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div
                onClick={(e) => e.stopPropagation()}
                className="my-auto flex gap-3 overflow-x-auto no-scrollbar py-2"
              >
                {recentAppIds.map((id) => {
                  const app = androidApps.find((a) => a.id === id);
                  if (!app) return null;
                  const Icon = app.icon;
                  return (
                    <div
                      key={id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenApp(id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenApp(id);
                        }
                      }}
                      className="w-44 shrink-0 rounded-[26px] bg-[#181825] border border-white/14 p-4 flex flex-col justify-between gap-6 shadow-2xl cursor-pointer active:scale-95 transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`relative w-10 h-10 rounded-2xl liquid-glass-icon overflow-hidden flex items-center justify-center ${app.tile}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${app.tile}`}
                          />
                          <Icon className="relative z-10 w-5 h-5" />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRecentAppIds((prev) =>
                              prev.filter((item) => item !== id),
                            );
                            if (activeAppId === id) setActiveAppId(null);
                          }}
                          className="w-7 h-7 rounded-full bg-white/8 text-slate-300 flex! items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {app.label}
                        </p>
                        <p className="text-[10px] font-mono text-[#ff9aa4] mt-0.5">
                          {app.subtitle}
                        </p>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#ff8a95]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="h-1" />
          </div>
        )}

        {/* Authentic Android Bottom Navigation Bar (Back · Home · Recents) */}
        <nav
          aria-label="Android System Navigation"
          className="relative z-40 shrink-0 h-11 px-10 bg-[#0f0f17]/92 backdrop-blur-xl border-t border-white/8 flex items-center justify-between"
        >
          <button
            type="button"
            onClick={handleNavBack}
            aria-label="Back"
            className="w-11 h-9 rounded-full hover:bg-white/8 text-slate-300 hover:text-white flex! items-center justify-center active:scale-90 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={handleNavHome}
            aria-label="Home"
            className="w-16 h-9 rounded-full hover:bg-white/8 text-white flex! items-center justify-center active:scale-90 transition-all cursor-pointer"
          >
            <span className="w-11 h-1.5 rounded-full bg-gradient-to-r from-white/80 via-[#ffd1dc] to-white/80 shadow-[0_0_10px_rgba(255,133,143,0.45)]" />
          </button>

          <button
            type="button"
            onClick={handleNavRecents}
            aria-label="Recent Apps"
            className={`w-11 h-9 rounded-full hover:bg-white/8 flex! items-center justify-center active:scale-90 transition-all cursor-pointer ${
              recentsOpen ? "text-[#ff5e6c]" : "text-slate-300 hover:text-white"
            }`}
          >
            <Square className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </nav>
      </div>
    </div>
  );
};

export default AndroidPhoneOS;

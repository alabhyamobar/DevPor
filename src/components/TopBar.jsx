import React, { useState, useEffect, useRef } from "react";
import { FiWifi } from "react-icons/fi";
import { FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import { IoBatteryFull } from "react-icons/io5";
import {
  Terminal,
  User,
  Folder,
  Github,
  Linkedin,
  Instagram,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toggleGlobalMute, subscribeAudioState } from "../utils/soothingAudio";
import LiquidGlassBackdrop from "./LiquidGlassBackdrop";

const TopBar = ({ activeWindowTitle, onOpenWindow, wallpaper = null }) => {
  const [time, setTime] = useState(new Date());
  const [download, setDownload] = useState("1.2");
  const [upload, setUpload] = useState("0.4");
  const [isMuted, setIsMuted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [barBounds, setBarBounds] = useState(() => ({
    x: 0,
    y: 0,
    w: typeof window !== "undefined" ? window.innerWidth : 1440,
    h: 36,
  }));
  const barRef = useRef(null);
  const pointerRef = useRef({ x: 300, y: 18, inside: 0 });
  const menuRef = useRef(null);

  useEffect(() => {
    const syncBar = () => {
      const r = barRef.current?.getBoundingClientRect();
      setBarBounds({
        x: r ? Math.round(r.left) : 0,
        y: r ? Math.round(r.top) : 0,
        w: r ? Math.round(r.width) : window.innerWidth,
        h: r ? Math.round(r.height) : 36,
      });
    };
    syncBar();
    window.addEventListener("resize", syncBar);
    return () => window.removeEventListener("resize", syncBar);
  }, []);

  useEffect(() => {
    const unsub = subscribeAudioState((muted) => setIsMuted(muted));
    return () => unsub();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      setDownload((Math.random() * 2 + 0.5).toFixed(1));
      setUpload((Math.random() * 1 + 0.1).toFixed(1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBarMouseMove = (e) => {
    const r = barRef.current?.getBoundingClientRect();
    if (!r) return;
    pointerRef.current = {
      x: Math.round(e.clientX - r.left),
      y: Math.round(e.clientY - r.top),
      inside: 1,
    };
  };

  const handleBarMouseLeave = () => {
    pointerRef.current = { ...pointerRef.current, inside: 0 };
  };

  return (
    <div
      ref={barRef}
      onMouseMove={handleBarMouseMove}
      onMouseLeave={handleBarMouseLeave}
      className="w-full h-9 px-3 flex justify-between items-center text-xs text-slate-200 select-none z-[100] relative border-b border-white/12 shadow-[0_8px_26px_rgba(0,0,0,0.45),inset_0_-1px_0_rgba(56,189,248,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]"
    >
      {/* Real Three.js GLSL Refractive Liquid Glass Backdrop clipped cleanly to bar bounds */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <LiquidGlassBackdrop
          bounds={barBounds}
          borderRadius={0}
          isActive
          wallpaper={wallpaper}
          pointerRef={pointerRef}
        />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/22 to-transparent opacity-55" />
      </div>

      {/* Start / Moe Windows 11 Menu */}
      <div className="relative z-10 flex items-center gap-3" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex! items-center gap-2 hover:bg-white/10 px-2.5 py-1 rounded-lg transition-all cursor-pointer border border-transparent hover:border-white/20"
          title="DevPor 11 Start Menu"
        >
          <span className="grid grid-cols-2 gap-[2px] w-4 h-4 shrink-0">
            <span className="rounded-[1px] bg-[#ff4d5a]" />
            <span className="rounded-[1px] bg-white" />
            <span className="rounded-[1px] bg-[#ff4d5a]" />
            <span className="rounded-[1px] bg-white" />
          </span>
          <span className="font-bold font-mono tracking-wider text-white">
            WIN <span className="text-[#ff4d5a]">11</span>
          </span>
          <span className="hidden sm:inline-block text-[9px] font-mono text-[#ff858f] bg-[#ff4d5a]/18 px-1.5 py-0.2 rounded-full border border-[#ff5e6c]/30">
            モエ
          </span>
        </button>

        {menuOpen && (
          <div className="absolute top-10 left-0 w-64 liquid-glass-window rounded-2xl p-2 z-[200] anime-fade-in">
            <div className="px-3 py-2 border-b border-white/10 font-mono text-[11px] text-[#ff858f] font-semibold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#ff4d5a]" /> Moe Start Menu
              </span>
              <span className="text-[9px] text-slate-400">v11</span>
            </div>

            <div className="py-1.5 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onOpenWindow("about");
                  setMenuOpen(false);
                }}
                className="w-full flex! items-center gap-2.5 px-3 py-2 hover:bg-[#ff4d5a]/20 text-slate-200 hover:text-white rounded-xl transition-all text-xs font-medium cursor-pointer"
              >
                <User className="w-4 h-4 text-[#ff5e6c]" /> About Me
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenWindow("projects");
                  setMenuOpen(false);
                }}
                className="w-full flex! items-center gap-2.5 px-3 py-2 hover:bg-[#ff4d5a]/20 text-slate-200 hover:text-white rounded-xl transition-all text-xs font-medium cursor-pointer"
              >
                <Folder className="w-4 h-4 text-[#ff5e6c]" /> Projects Explorer
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenWindow("contact");
                  setMenuOpen(false);
                }}
                className="w-full flex! items-center gap-2.5 px-3 py-2 hover:bg-[#ff4d5a]/20 text-slate-200 hover:text-white rounded-xl transition-all text-xs font-medium cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-[#38bdf8]" /> Terminal (contact.sh)
              </button>
            </div>

            <div className="my-1 border-t border-white/10" />

            <div className="py-1 space-y-1">
              <a
                href="https://github.com/alabhyamobar"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl transition-all text-xs"
              >
                <Github className="w-3.5 h-3.5 text-slate-200" /> GitHub Profile
              </a>
              <a
                href="https://www.linkedin.com/in/alabhya-mobar-8b44b3307/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl transition-all text-xs"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#38bdf8]" /> LinkedIn Profile
              </a>
              <a
                href="https://www.instagram.com/alabhyamobar/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl transition-all text-xs"
              >
                <Instagram className="w-3.5 h-3.5 text-[#fb7185]" /> Instagram
              </a>
            </div>

            <div className="my-1 border-t border-white/10" />

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full flex! items-center gap-2.5 px-3 py-2 hover:bg-[#ff4757]/25 text-[#ff6b78] rounded-xl transition-all text-xs font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reboot System
            </button>
          </div>
        )}

        {activeWindowTitle && (
          <div className="hidden md:flex items-center gap-2 border-l border-white/10 pl-3 font-mono text-xs text-slate-300 truncate max-w-xs">
            <span className="w-2 h-2 rounded-full bg-[#ff4d5a] animate-pulse" />
            <span className="truncate">{activeWindowTitle}</span>
          </div>
        )}
      </div>

      {/* Center Liquid Glass Clock Pill */}
      <div className="relative z-10 font-mono text-xs text-white font-semibold tracking-wider liquid-glass-pill px-3.5 py-0.5 rounded-full">
        {time.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </div>

      {/* System Tray */}
      <div className="relative z-10 flex items-center gap-3 font-mono text-[11px] text-slate-200">
        <span className="hidden sm:inline text-[#ff858f]">↓ {download} KB/s</span>
        <span className="hidden sm:inline text-[#38bdf8]">↑ {upload} KB/s</span>
        <span className="text-slate-600">|</span>

        <button
          type="button"
          onClick={toggleGlobalMute}
          className="hover:text-[#ff5e6c] transition-colors cursor-pointer flex! items-center gap-1"
          title={isMuted ? "Unmute Ambient Sound" : "Mute Ambient Sound"}
        >
          {isMuted ? (
            <FaVolumeMute className="text-[#ff4757] text-sm" />
          ) : (
            <FaVolumeUp className="text-[#38bdf8] text-sm animate-pulse" />
          )}
        </button>

        <span className="flex items-center gap-1">
          <FiWifi className="text-[#38bdf8]" />
          <span>5G</span>
        </span>

        <span className="flex items-center gap-1">
          <IoBatteryFull className="text-[#ff5e6c]" />
          <span>100%</span>
        </span>
      </div>
    </div>
  );
};

export default TopBar;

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

const TopBar = ({ activeWindowTitle, onOpenWindow }) => {
  const [time, setTime] = useState(new Date());
  const [download, setDownload] = useState("1.2");
  const [upload, setUpload] = useState("0.4");
  const [isMuted, setIsMuted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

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

  return (
    <div className="w-full h-9 bg-[#14141d]/88 backdrop-blur-xl border-b border-white/10 px-3 flex justify-between items-center text-xs text-slate-200 select-none z-[100] relative shadow-lg">
      {/* Start / Moe Windows 11 Menu */}
      <div className="flex items-center gap-3" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex! items-center gap-2 hover:bg-[#ff4d5a]/15 px-2.5 py-1 rounded-lg transition-all cursor-pointer border border-transparent hover:border-[#ff4d5a]/35"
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
          <span className="hidden sm:inline-block text-[9px] font-mono text-[#ff858f] bg-[#ff4d5a]/15 px-1.5 py-0.2 rounded-full">
            モエ
          </span>
        </button>

        {menuOpen && (
          <div className="absolute top-10 left-3 w-64 bg-[#1a1a24]/95 border border-[#ff4d5a]/30 rounded-2xl shadow-2xl p-2 z-[200] backdrop-blur-2xl">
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

      {/* Center Clock Pill */}
      <div className="font-mono text-xs text-slate-200 font-semibold tracking-wider bg-[#1e1e2a]/85 border border-white/10 px-3 py-0.5 rounded-full">
        {time.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-3 font-mono text-[11px] text-slate-300">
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

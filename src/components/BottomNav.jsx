import React from "react";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";
import { User, Folder, Terminal, Gamepad2 } from "lucide-react";

const BottomNav = ({ openWindows, onOpenWindow, activeWindowId }) => {
  const isAppOpen = (id) => openWindows.some((w) => w.id === id && w.isOpen);
  const isAppMinimized = (id) =>
    openWindows.some((w) => w.id === id && w.isOpen && w.isMinimized);

  const appItems = [
    {
      id: "about",
      title: "About Me",
      Icon: User,
      badge: "bg-gradient-to-br from-[#ff5e6c] to-[#e63950] text-white",
    },
    {
      id: "projects",
      title: "Projects Explorer",
      Icon: Folder,
      badge: "bg-gradient-to-br from-[#ff4d5a] to-[#c81d3d] text-white",
    },
    {
      id: "contact",
      title: "Terminal (contact.sh)",
      Icon: Terminal,
      badge: "bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white",
    },
    {
      id: "flappy",
      title: "Flappy Moe Arcade",
      Icon: Gamepad2,
      badge: "bg-gradient-to-br from-[#a855f7] to-[#7e22ce] text-white",
    },
  ];

  return (
    <div className="absolute h-14 max-w-[calc(100vw-24px)] px-3 sm:px-4 py-2 backdrop-blur-2xl bg-[#181822]/92 border border-white/12 z-[90] bottom-4 left-1/2 -translate-x-1/2 rounded-full flex justify-center items-center gap-2 sm:gap-3.5 shadow-[0_16px_42px_rgba(0,0,0,0.7)]">
      {/* App Launcher Icons (Moe Rounded Pill Dock) */}
      <div className="flex items-center gap-2.5 md:gap-3 pr-3 border-r border-white/12">
        {appItems.map((item) => {
          const { id, title, badge } = item;
          const active = activeWindowId === id && !isAppMinimized(id);
          const open = isAppOpen(id);
          const minimized = isAppMinimized(id);

          return (
            <button
              key={id}
              type="button"
              onClick={() => onOpenWindow(id)}
              title={title}
              className={`relative group w-10 h-10 rounded-full flex! items-center justify-center transition-all duration-300 hover:scale-120 hover:-translate-y-1.5 cursor-pointer ${badge} ${
                active
                  ? "ring-2 ring-white/80 shadow-[0_0_16px_rgba(255,77,90,0.55)]"
                  : "opacity-90 hover:opacity-100 shadow-md"
              }`}
            >
              <item.Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
              {open && (
                <span
                  className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full transition-all duration-300 ${
                    minimized
                      ? "w-1.5 h-1.5 bg-slate-400"
                      : "w-3.5 h-1 bg-[#ff4d5a] shadow-[0_0_8px_#ff4d5a]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Social Links */}
      <div className="flex items-center gap-2 md:gap-2.5">
        <a
          href="https://github.com/alabhyamobar"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full bg-[#242432] hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 hover:text-white hover:scale-115 hover:-translate-y-1 transition-all duration-200"
          title="GitHub Profile"
        >
          <FaGithub className="text-lg" />
        </a>

        <a
          href="https://www.linkedin.com/in/alabhya-mobar-8b44b3307/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full bg-[#242432] hover:bg-[#38bdf8]/25 border border-white/10 flex items-center justify-center text-[#38bdf8] hover:scale-115 hover:-translate-y-1 transition-all duration-200"
          title="LinkedIn Profile"
        >
          <FaLinkedin className="text-lg" />
        </a>

        <a
          href="https://www.instagram.com/alabhyamobar/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full bg-[#242432] hover:bg-[#ff4d5a]/25 border border-white/10 flex items-center justify-center text-[#fb7185] hover:scale-115 hover:-translate-y-1 transition-all duration-200"
          title="Instagram Profile"
        >
          <FaInstagram className="text-lg" />
        </a>
      </div>
    </div>
  );
};

export default BottomNav;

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
      iconColor: "text-[#ff858f]",
      tint: "from-[#ff5e6c]/35 via-[#e63950]/16 to-transparent",
    },
    {
      id: "projects",
      title: "Projects Explorer",
      Icon: Folder,
      iconColor: "text-[#ff9aa4]",
      tint: "from-[#ff4d5a]/32 via-[#c81d3d]/16 to-transparent",
    },
    {
      id: "contact",
      title: "Terminal (contact.sh)",
      Icon: Terminal,
      iconColor: "text-[#7dd3fc]",
      tint: "from-[#38bdf8]/32 via-[#0284c7]/14 to-transparent",
    },
    {
      id: "flappy",
      title: "Flappy Moe Arcade",
      Icon: Gamepad2,
      iconColor: "text-[#f9a8d4]",
      tint: "from-[#a855f7]/32 via-[#f472b6]/16 to-transparent",
    },
  ];

  return (
    <div className="absolute h-14 max-w-[calc(100vw-24px)] px-3 sm:px-4 py-2 liquid-glass-window z-[90] bottom-4 left-1/2 -translate-x-1/2 rounded-full flex justify-center items-center gap-2 sm:gap-3.5">
      {/* App Launcher Icons (Liquid Glass Capsules) */}
      <div className="flex items-center gap-2.5 md:gap-3 pr-3 border-r border-white/12">
        {appItems.map((item) => {
          const { id, title, iconColor, tint } = item;
          const active = activeWindowId === id && !isAppMinimized(id);
          const open = isAppOpen(id);
          const minimized = isAppMinimized(id);

          return (
            <button
              key={id}
              type="button"
              onClick={() => onOpenWindow(id)}
              title={title}
              className={`relative group w-10 h-10 rounded-full liquid-glass-icon overflow-visible flex! items-center justify-center transition-all duration-300 hover:scale-115 hover:-translate-y-1.5 cursor-pointer ${iconColor} ${
                active
                  ? "ring-1 ring-white/55 shadow-[0_0_16px_rgba(255,77,90,0.45)]"
                  : "opacity-92 hover:opacity-100"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br ${tint}`}
              />
              <item.Icon className="relative z-10 w-[18px] h-[18px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.5)] transition-transform duration-200 group-hover:scale-105" />
              {open && (
                <span
                  className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full transition-all duration-300 ${
                    minimized
                      ? "w-1.5 h-1.5 bg-slate-400"
                      : "w-3.5 h-1 bg-[#ff5e6c] shadow-[0_0_8px_#ff4d5a]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Social Links (Liquid Glass Capsules) */}
      <div className="flex items-center gap-2 md:gap-2.5">
        <a
          href="https://github.com/alabhyamobar"
          target="_blank"
          rel="noopener noreferrer"
          className="relative w-9 h-9 rounded-full liquid-glass-icon flex items-center justify-center text-slate-100 hover:text-white hover:scale-115 hover:-translate-y-1 transition-all duration-200 overflow-hidden"
          title="GitHub Profile"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/14 via-transparent to-transparent"
          />
          <FaGithub className="relative z-10 text-[17px]" />
        </a>

        <a
          href="https://www.linkedin.com/in/alabhya-mobar-8b44b3307/"
          target="_blank"
          rel="noopener noreferrer"
          className="relative w-9 h-9 rounded-full liquid-glass-icon flex items-center justify-center text-[#7dd3fc] hover:scale-115 hover:-translate-y-1 transition-all duration-200 overflow-hidden"
          title="LinkedIn Profile"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#38bdf8]/28 via-transparent to-transparent"
          />
          <FaLinkedin className="relative z-10 text-[17px]" />
        </a>

        <a
          href="https://www.instagram.com/alabhyamobar/"
          target="_blank"
          rel="noopener noreferrer"
          className="relative w-9 h-9 rounded-full liquid-glass-icon flex items-center justify-center text-[#f9a8d4] hover:scale-115 hover:-translate-y-1 transition-all duration-200 overflow-hidden"
          title="Instagram Profile"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#ff5e6c]/26 via-[#c026d3]/16 to-transparent"
          />
          <FaInstagram className="relative z-10 text-[17px]" />
        </a>
      </div>
    </div>
  );
};

export default BottomNav;

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Send, RefreshCw, CornerDownLeft } from "lucide-react";

const moeAscii = `
  ██████  ██████   OS: DevPor 11 (Moe Anime Edition // 桜)
  ██████  ██████   Host: Alabhya Workstation v2.5
                   Shell: moe-zsh 5.9
  ██████  ██████   WM: Moe Crimson Mica Compositor
  ██████  ██████   Developer: Alabhya Mobar
                   Theme: Obsidian × Coral Crimson (モエ)
`;

const TerminalContact = ({ onOpenWindow, onCycleWallpaper }) => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [activeStep, setActiveStep] = useState(0);
  const [history, setHistory] = useState([
    { type: "sys", text: "DevPor 11 (Moe Anime Edition) Terminal // モエ" },
    {
      type: "sys",
      text: "Type 'help' for CLI commands or follow the prompt below to send a message.",
    },
    { type: "sys", text: "--------------------------------------------------------" },
    { type: "prompt", text: "./contact.sh --init" },
  ]);
  const [cmdInput, setCmdInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollContainerRef = useRef(null);
  const stepInputRef = useRef(null);

  // Scroll strictly within the terminal container itself (never call scrollIntoView, which scrolls ancestor windows!)
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [history, activeStep, isSubmitting]);

  // Focus active step input without triggering ancestor scroll jumps
  useEffect(() => {
    if (activeStep < 3 && !isSubmitting) {
      stepInputRef.current?.focus({ preventScroll: true });
    }
  }, [activeStep, isSubmitting]);

  const submitMessage = () => {
    setIsSubmitting(true);
    setHistory((prev) => [
      ...prev,
      { type: "input", label: "[?] Enter your Message:", value: formData.message },
      { type: "sys", text: "[*] Packaging transmission to Alabhya Mobar..." },
    ]);

    setTimeout(() => {
      setHistory((prev) => [
        ...prev,
        { type: "sys", text: "[OK] Establishing secure TLS socket..." },
        { type: "sys", text: "[OK] Encrypting message payload..." },
      ]);
    }, 600);

    setTimeout(() => {
      setHistory((prev) => [
        ...prev,
        {
          type: "success",
          text: "✔ [SUCCESS 200] Message sent successfully to Alabhya Mobar!",
        },
        {
          type: "sys",
          text: "Thank you for reaching out! I will reply to your email shortly.",
        },
        {
          type: "sys",
          text: "Type 'reset' or click below to send another message.",
        },
      ]);
      setIsSubmitting(false);
      setActiveStep(3);
    }, 1500);
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (activeStep === 0) {
      if (!formData.name.trim()) return;
      setHistory((prev) => [
        ...prev,
        { type: "input", label: "[?] Enter your Name:", value: formData.name },
        { type: "sys", text: "[OK] Name captured." },
      ]);
      setActiveStep(1);
    } else if (activeStep === 1) {
      if (!formData.email.trim()) return;
      setHistory((prev) => [
        ...prev,
        { type: "input", label: "[?] Enter your Email:", value: formData.email },
        { type: "sys", text: "[OK] Email captured." },
      ]);
      setActiveStep(2);
    } else if (activeStep === 2) {
      if (!formData.message.trim()) return;
      submitMessage();
    }
  };

  const handleCustomCommand = (e) => {
    if (e.key === "Enter" && cmdInput.trim()) {
      const rawCmd = cmdInput.trim();
      const cmd = rawCmd.toLowerCase();
      const newHistory = [
        ...history,
        { type: "cmd", text: `alabhya@devpor11 ~ $ ${rawCmd}` },
      ];

      if (cmd === "help") {
        newHistory.push(
          { type: "sys", text: "Available DevPor 11 CLI Commands:" },
          { type: "sys", text: "  ls / dir                 - List desktop apps & links" },
          { type: "sys", text: "  about / open about       - Launch About Me window" },
          { type: "sys", text: "  projects / open projects - Launch Projects Explorer" },
          { type: "sys", text: "  flappy / game            - Launch Flappy Moe Arcade" },
          { type: "sys", text: "  wallpaper / chbg         - Cycle Moe & Anime wallpapers" },
          { type: "sys", text: "  neofetch / fastfetch     - Display DevPor 11 specs" },
          { type: "sys", text: "  matrix                   - Run crimson binary pulse" },
          { type: "sys", text: "  github / linkedin / instagram - Open social links" },
          { type: "sys", text: "  cat info / info          - Show direct email & socials" },
          { type: "sys", text: "  whoami                   - Display developer summary" },
          { type: "sys", text: "  contact / reset          - Restart contact prompt" },
          { type: "sys", text: "  clear                    - Clear terminal output" },
          { type: "sys", text: "  reboot                   - Restart desktop session" },
        );
      } else if (cmd === "ls" || cmd === "dir" || cmd === "ls -la") {
        newHistory.push(
          { type: "sys", text: "drwxr-xr-x 2 alabhya moe 4096 Dec 26 02:00 ." },
          { type: "sys", text: "-rwxr-xr-x 1 alabhya moe  128 About Me.app" },
          { type: "sys", text: "-rwxr-xr-x 1 alabhya moe  256 Projects.app" },
          { type: "sys", text: "-rwxr-xr-x 1 alabhya moe  512 contact.sh*" },
          { type: "sys", text: "-rwxr-xr-x 1 alabhya moe 1024 Flappy Moe.game*" },
          { type: "sys", text: "-rwxr-xr-x 1 alabhya moe  128 Themes.app" },
          { type: "sys", text: "-rw-r--r-- 1 alabhya moe   64 GitHub.link" },
          { type: "sys", text: "-rw-r--r-- 1 alabhya moe   64 LinkedIn.link" },
          { type: "sys", text: "-rw-r--r-- 1 alabhya moe   64 Instagram.link" },
        );
      } else if (cmd === "about" || cmd === "open about") {
        if (onOpenWindow) onOpenWindow("about");
        newHistory.push({ type: "success", text: "[+] Opened About Me Window." });
      } else if (cmd === "projects" || cmd === "open projects") {
        if (onOpenWindow) onOpenWindow("projects");
        newHistory.push({
          type: "success",
          text: "[+] Opened Projects Explorer Window.",
        });
      } else if (cmd === "flappy" || cmd === "game" || cmd === "open flappy") {
        if (onOpenWindow) onOpenWindow("flappy");
        newHistory.push({ type: "success", text: "[+] Launched Flappy Moe Arcade." });
      } else if (cmd === "wallpaper" || cmd === "chbg" || cmd === "wallpaper next") {
        if (onCycleWallpaper) onCycleWallpaper();
        newHistory.push({ type: "success", text: "[+] Switched Desktop Theme." });
      } else if (cmd === "neofetch" || cmd === "fastfetch") {
        newHistory.push({ type: "ascii", text: moeAscii });
      } else if (cmd === "matrix") {
        newHistory.push(
          {
            type: "sys",
            text: "01000001 01001100 01000001 01000010 01001000 01011001 01000001",
          },
          { type: "sys", text: "01001101 01001111 01000010 01000001 01010010" },
          {
            type: "success",
            text: "Wake up... DevPor 11 Moe Anime OS is online. 桜",
          },
        );
      } else if (cmd === "github") {
        window.open("https://github.com/alabhyamobar", "_blank");
        newHistory.push({
          type: "success",
          text: "[+] Opened GitHub profile in new tab.",
        });
      } else if (cmd === "linkedin") {
        window.open(
          "https://www.linkedin.com/in/alabhya-mobar-8b44b3307/",
          "_blank",
        );
        newHistory.push({
          type: "success",
          text: "[+] Opened LinkedIn profile in new tab.",
        });
      } else if (cmd === "instagram") {
        window.open("https://www.instagram.com/alabhyamobar/", "_blank");
        newHistory.push({
          type: "success",
          text: "[+] Opened Instagram profile in new tab.",
        });
      } else if (cmd === "cat info" || cmd === "cat contact.txt" || cmd === "info") {
        newHistory.push(
          { type: "sys", text: "--------------------------------------------------------" },
          { type: "sys", text: "Email     : alabhyamobar@gmail.com" },
          { type: "sys", text: "GitHub    : https://github.com/alabhyamobar" },
          {
            type: "sys",
            text: "LinkedIn  : https://www.linkedin.com/in/alabhya-mobar-8b44b3307/",
          },
          { type: "sys", text: "Instagram : https://www.instagram.com/alabhyamobar/" },
          { type: "sys", text: "--------------------------------------------------------" },
        );
      } else if (cmd === "whoami") {
        newHistory.push({
          type: "sys",
          text: "Alabhya Mobar — Full Stack MERN & GenAI Creative Engineer.",
        });
      } else if (cmd === "clear") {
        setHistory([]);
        setCmdInput("");
        return;
      } else if (cmd === "reboot" || cmd === "reload") {
        window.location.reload();
        return;
      } else if (cmd === "reset" || cmd === "contact") {
        setFormData({ name: "", email: "", message: "" });
        setActiveStep(0);
        newHistory.push({ type: "sys", text: "[+] Contact session restarted." });
      } else {
        newHistory.push({
          type: "err",
          text: `moe-sh: command not found: '${rawCmd}'. Type 'help' to view all commands.`,
        });
      }

      setHistory(newHistory);
      setCmdInput("");
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", message: "" });
    setActiveStep(0);
    setHistory([
      { type: "sys", text: "DevPor 11 (Moe Anime Edition) Terminal // モエ" },
      { type: "sys", text: "--------------------------------------------------------" },
      { type: "prompt", text: "./contact.sh --init" },
    ]);
  };

  return (
    <div
      ref={scrollContainerRef}
      className="h-full min-h-0 w-full bg-transparent text-slate-200 font-mono p-4 md:p-6 flex flex-col justify-between overflow-y-auto select-text relative"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 w-60 h-60 rounded-full bg-[#ff4757]/10 blur-3xl" />

      <div className="relative z-10 space-y-2 mb-4 text-xs md:text-sm">
        <div className="text-[#ff858f] font-bold mb-3 tracking-wider flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#ff4d5a]" />
            <span>alabhya@devpor11: ~/contact.sh</span>
          </div>
          <span className="text-[10px] text-[#38bdf8] bg-[#38bdf8]/12 border border-[#38bdf8]/30 px-2 py-0.5 rounded-full">
            MOE-SHELL
          </span>
        </div>

        {history.map((item, index) => {
          if (item.type === "prompt") {
            return (
              <div
                key={index}
                className="font-semibold flex items-center gap-1.5"
              >
                <span className="text-[#ff5e6c]">alabhya@devpor11</span>
                <span className="text-slate-500">:</span>
                <span className="text-[#38bdf8]">~</span>
                <span className="text-slate-200">$ {item.text}</span>
              </div>
            );
          }
          if (item.type === "cmd") {
            return (
              <div key={index} className="text-slate-100">
                {item.text}
              </div>
            );
          }
          if (item.type === "ascii") {
            return (
              <pre
                key={index}
                className="text-[#ff6b78] text-xs leading-relaxed whitespace-pre overflow-x-auto my-2"
              >
                {item.text}
              </pre>
            );
          }
          if (item.type === "input") {
            return (
              <div key={index} className="flex gap-2">
                <span className="text-[#ff8a95] font-semibold">
                  {item.label}
                </span>
                <span className="text-white">{item.value}</span>
              </div>
            );
          }
          if (item.type === "success") {
            return (
              <div
                key={index}
                className="text-[#ffd1dc] font-bold bg-[#ff4d5a]/15 p-2.5 rounded-xl border border-[#ff4d5a]/35 my-1"
              >
                {item.text}
              </div>
            );
          }
          if (item.type === "err") {
            return (
              <div key={index} className="text-[#ff5e6c] font-semibold">
                {item.text}
              </div>
            );
          }
          return (
            <div key={index} className="text-slate-300/90">
              {item.text}
            </div>
          );
        })}
      </div>

      <div className="relative z-10 mt-4 border-t border-white/10 pt-4">
        {activeStep < 3 && !isSubmitting && (
          <form onSubmit={handleNextStep} className="space-y-3">
            {activeStep === 0 && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[#ff8a95] text-xs md:text-sm font-semibold flex items-center gap-1.5">
                  <span className="text-[#38bdf8]">[?]</span> Enter your Name:
                </label>
                <div className="flex items-center gap-2 liquid-glass-card focus-within:border-[#ff5e6c]/70 px-3 py-2 rounded-xl transition-all">
                  <span className="text-[#ff5e6c] font-bold shrink-0">&gt;</span>
                  <input
                    ref={stepInputRef}
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g. Alex Rivera"
                    className="w-full min-w-0 bg-transparent text-white focus:outline-none text-xs md:text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="text-white hover:bg-[#ff626e] text-xs font-semibold px-3 py-1 rounded-lg bg-[#ff4d5a] flex! items-center gap-1 cursor-pointer transition-colors shrink-0"
                  >
                    Next <CornerDownLeft className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[#ff8a95] text-xs md:text-sm font-semibold flex items-center gap-1.5">
                  <span className="text-[#38bdf8]">[?]</span> Enter your Email:
                </label>
                <div className="flex items-center gap-2 liquid-glass-card focus-within:border-[#ff5e6c]/70 px-3 py-2 rounded-xl transition-all">
                  <span className="text-[#ff5e6c] font-bold shrink-0">&gt;</span>
                  <input
                    ref={stepInputRef}
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="e.g. alex@studio.dev"
                    className="w-full min-w-0 bg-transparent text-white focus:outline-none text-xs md:text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="text-white hover:bg-[#ff626e] text-xs font-semibold px-3 py-1 rounded-lg bg-[#ff4d5a] flex! items-center gap-1 cursor-pointer transition-colors shrink-0"
                  >
                    Next <CornerDownLeft className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[#ff8a95] text-xs md:text-sm font-semibold flex items-center gap-1.5">
                  <span className="text-[#38bdf8]">[?]</span> Enter your Message:
                </label>
                <div className="flex flex-col gap-2 liquid-glass-card focus-within:border-[#ff5e6c]/70 p-3 rounded-xl transition-all">
                  <textarea
                    ref={stepInputRef}
                    rows={3}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Type your project inquiry or hello..."
                    className="w-full bg-transparent text-white focus:outline-none text-xs md:text-sm font-mono resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#ff4d5a] hover:bg-[#ff626e] text-white font-bold text-xs rounded-lg flex! items-center gap-2 shadow-lg shadow-[#ff4d5a]/30 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Transmit Message
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        )}

        {isSubmitting && (
          <div className="flex items-center gap-3 text-[#ff858f] animate-pulse text-xs md:text-sm my-2">
            <RefreshCw className="w-4 h-4 animate-spin text-[#ff4d5a]" />
            <span>Transmitting packet over TLS... Please wait.</span>
          </div>
        )}

        {activeStep === 3 && (
          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-[#1c1c27] hover:bg-[#ff4d5a] text-[#ff858f] hover:text-white text-xs font-semibold rounded-xl flex! items-center gap-2 border border-[#ff4d5a]/35 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Send Another Message
            </button>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-xs md:text-sm">
          <span className="text-[#ff5e6c] font-bold whitespace-nowrap shrink-0">
            moe &gt;
          </span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            onKeyDown={handleCustomCommand}
            placeholder="Type 'help', 'about', 'projects', 'flappy', 'ls', or 'wallpaper'..."
            className="w-full min-w-0 bg-transparent text-slate-200 placeholder-slate-400 focus:outline-none font-mono"
          />
        </div>
      </div>
    </div>
  );
};

export default TerminalContact;

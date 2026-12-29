import React, { useEffect, useState } from "react";
import {
  Files,
  Search,
  GitBranch,
  BugPlay,
  Blocks,
  Settings,
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileJson,
  Sparkles,
  Play,
  SplitSquareHorizontal,
  MoreHorizontal,
  X,
  Terminal,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const IDE_FILES = [
  {
    id: "boot",
    name: "bootPortfolio.js",
    folder: "src",
    lang: "JavaScript",
    badge: "JS",
    badgeColor: "text-amber-300",
    lines: [
      [
        { t: "import", c: "kw" },
        { t: " { ", c: "pl" },
        { t: "createLiquidGlassOS", c: "fn" },
        { t: " } ", c: "pl" },
        { t: "from", c: "kw" },
        { t: ' "./kernel/compositor"', c: "str" },
        { t: ";", c: "pl" },
      ],
      [
        { t: "import", c: "kw" },
        { t: " { ", c: "pl" },
        { t: "loadTheme", c: "fn" },
        { t: " } ", c: "pl" },
        { t: "from", c: "kw" },
        { t: ' "./oxytocin.config"', c: "str" },
        { t: ";", c: "pl" },
      ],
      [
        { t: "import", c: "kw" },
        { t: " { ", c: "pl" },
        { t: "mountDesktop", c: "fn" },
        { t: " } ", c: "pl" },
        { t: "from", c: "kw" },
        { t: ' "./windows/Desktop"', c: "str" },
        { t: ";", c: "pl" },
      ],
      [],
      [
        { t: "const", c: "kw" },
        { t: " developer ", c: "var" },
        { t: "= {", c: "pl" },
      ],
      [
        { t: "  name: ", c: "prop" },
        { t: '"Alabhya Mobar"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  role: ", c: "prop" },
        { t: '"Full-Stack MERN & GenAI Engineer"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  signature: ", c: "prop" },
        { t: '"oxytocin ❤"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  stack: ", c: "prop" },
        { t: "[", c: "pl" },
        { t: '"React 19"', c: "str" },
        { t: ", ", c: "pl" },
        { t: '"Node.js"', c: "str" },
        { t: ", ", c: "pl" },
        { t: '"MongoDB"', c: "str" },
        { t: ", ", c: "pl" },
        { t: '"Gemini AI"', c: "str" },
        { t: ", ", c: "pl" },
        { t: '"Three.js"', c: "str" },
        { t: "],", c: "pl" },
      ],
      [{ t: "};", c: "pl" }],
      [],
      [
        { t: "export async function", c: "kw" },
        { t: " executePortfolio", c: "fn" },
        { t: "() {", c: "pl" },
      ],
      [
        { t: "  const", c: "kw" },
        { t: " compositor ", c: "var" },
        { t: "= ", c: "pl" },
        { t: "createLiquidGlassOS", c: "fn" },
        { t: "({", c: "pl" },
      ],
      [
        { t: "    refraction: ", c: "prop" },
        { t: '"threejs-snell-rgb"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "    theme: ", c: "prop" },
        { t: "loadTheme", c: "fn" },
        { t: "(", c: "pl" },
        { t: '"moe-crimson-obsidian"', c: "str" },
        { t: "),", c: "pl" },
      ],
      [
        { t: "    soundtrack: ", c: "prop" },
        { t: '"Snowman - Sia.mp3"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [{ t: "  });", c: "pl" }],
      [],
      [
        { t: "  if", c: "kw" },
        { t: " (compositor.", c: "pl" },
        { t: "isReady", c: "fn" },
        { t: "()) {", c: "pl" },
      ],
      [
        { t: "    await", c: "kw" },
        { t: " compositor.", c: "pl" },
        { t: "openPortal", c: "fn" },
        { t: "(", c: "pl" },
        { t: '"DEVPOR_11"', c: "str" },
        { t: ");", c: "pl" },
      ],
      [
        { t: "    return", c: "kw" },
        { t: " ", c: "pl" },
        { t: "mountDesktop", c: "fn" },
        { t: "(developer);", c: "pl" },
      ],
      [{ t: "  }", c: "pl" }],
      [{ t: "}", c: "pl" }],
      [],
      [
        {
          t: "// Ready: click the Code Runner button in the top-right bar to boot DevPor OS",
          c: "cmt",
        },
      ],
      [
        { t: "executePortfolio", c: "fn" },
        { t: "();", c: "pl" },
      ],
    ],
  },
  {
    id: "config",
    name: "oxytocin.config.js",
    folder: "src",
    lang: "JavaScript",
    badge: "JS",
    badgeColor: "text-amber-300",
    lines: [
      [
        { t: "export const", c: "kw" },
        { t: " OXYTOCIN_THEME ", c: "var" },
        { t: "= {", c: "pl" },
      ],
      [
        { t: "  watermark: ", c: "prop" },
        { t: '"オキシトシン"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  surface: ", c: "prop" },
        { t: '"refractive-liquid-glass"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  accentCrimson: ", c: "prop" },
        { t: '"#ff4d5a"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  accentCyan: ", c: "prop" },
        { t: '"#38bdf8"', c: "str" },
        { t: ",", c: "pl" },
      ],
      [
        { t: "  iorDispersion: ", c: "prop" },
        { t: "[1.44, 1.50, 1.56]", c: "num" },
        { t: ",", c: "pl" },
      ],
      [{ t: "};", c: "pl" }],
    ],
  },
  {
    id: "shader",
    name: "liquidGlass.glsl",
    folder: "src/kernel",
    lang: "GLSL",
    badge: "GL",
    badgeColor: "text-sky-300",
    lines: [
      [{ t: "// Snell's Law RGB Chromatic Refraction", c: "cmt" }],
      [
        { t: "vec3", c: "kw" },
        { t: " refrR ", c: "var" },
        { t: "= ", c: "pl" },
        { t: "refract", c: "fn" },
        { t: "(-V, N, ", c: "pl" },
        { t: "1.0 / 1.44", c: "num" },
        { t: ");", c: "pl" },
      ],
      [
        { t: "vec3", c: "kw" },
        { t: " refrG ", c: "var" },
        { t: "= ", c: "pl" },
        { t: "refract", c: "fn" },
        { t: "(-V, N, ", c: "pl" },
        { t: "1.0 / 1.50", c: "num" },
        { t: ");", c: "pl" },
      ],
      [
        { t: "vec3", c: "kw" },
        { t: " refrB ", c: "var" },
        { t: "= ", c: "pl" },
        { t: "refract", c: "fn" },
        { t: "(-V, N, ", c: "pl" },
        { t: "1.0 / 1.56", c: "num" },
        { t: ");", c: "pl" },
      ],
      [
        { t: "gl_FragColor", c: "var" },
        { t: " = ", c: "pl" },
        { t: "vec4", c: "fn" },
        { t: "(glassColor, ", c: "pl" },
        { t: "0.93", c: "num" },
        { t: ");", c: "pl" },
      ],
    ],
  },
];

const TOKEN_COLORS = {
  kw: "text-[#63b3ed]",
  fn: "text-[#76e4c4]",
  str: "text-[#ff9c7a]",
  var: "text-[#e2ecf7]",
  prop: "text-[#90cdf4]",
  num: "text-[#f6ad55]",
  cmt: "text-[#5f768c] italic",
  pl: "text-[#cbd8e6]",
};

const PortalIDE = ({ show, onRun }) => {
  const [activeFileId, setActiveFileId] = useState("boot");
  const [isExecuting, setIsExecuting] = useState(false);

  const activeFile =
    IDE_FILES.find((f) => f.id === activeFileId) || IDE_FILES[0];

  const triggerRun = () => {
    if (isExecuting) return;
    setIsExecuting(true);
    setTimeout(() => {
      onRun?.();
    }, 380);
  };

  useEffect(() => {
    if (!show) return undefined;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        triggerRun();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      className={`fixed inset-0 z-[45] transition-opacity duration-500 ease-out ${show
        ? "opacity-100 pointer-events-auto"
        : "opacity-0 pointer-events-none"
        }`}
    >
      {/* Crisp VS Code IDE matched to the exact dark teal-slate palette & proportions of frame_0144.webp */}
      <div className="w-full h-full bg-[#151f28] text-[#d6e2ee] flex flex-col select-none font-sans overflow-hidden">
        {/* Top IDE Menu Bar */}
        <div className="h-9 shrink-0 bg-[#19242e] border-b border-white/[0.07] px-3 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[#38bdf8] font-semibold">
              <FileCode2 className="w-4 h-4" />
            </div>
            <div className="hidden md:flex items-center gap-3.5 text-[12px] text-slate-300/90">
              <span className="hover:text-white cursor-default">File</span>
              <span className="hover:text-white cursor-default">Edit</span>
              <span className="hover:text-white cursor-default">Selection</span>
              <span className="hover:text-white cursor-default">View</span>
              <span className="hover:text-white cursor-default">Run</span>
              <span className="hover:text-white cursor-default">Terminal</span>
            </div>
          </div>

          <div className="font-mono text-[11px] text-slate-300/85 bg-[#121a22] border border-white/[0.08] px-4 py-0.5 rounded-md truncate max-w-[40vw]">
            {activeFile.name} — devpor-os — Visual Studio Code
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-[#ff9aa4]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">IDE Ready</span>
          </div>
        </div>

        {/* Main IDE Workspace */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Far-Left Activity Bar */}
          <aside className="w-12 shrink-0 bg-[#18222c] border-r border-white/[0.06] py-3 flex flex-col items-center justify-between">
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-12 flex justify-center">
                <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#ff5e6c]" />
                <Files className="w-5 h-5 text-white" strokeWidth={1.8} />
                <span className="absolute -top-1 right-2 w-4 h-4 rounded-full bg-[#38bdf8] text-[#0b1219] text-[9px] font-bold flex items-center justify-center">
                  3
                </span>
              </div>
              <Search className="w-5 h-5 text-slate-500" strokeWidth={1.7} />
              <GitBranch className="w-5 h-5 text-slate-500" strokeWidth={1.7} />
              <BugPlay className="w-5 h-5 text-slate-500" strokeWidth={1.7} />
              <Blocks className="w-5 h-5 text-slate-500" strokeWidth={1.7} />
            </div>
            <Settings className="w-5 h-5 text-slate-500" strokeWidth={1.7} />
          </aside>

          {/* Left Explorer Sidebar */}
          <aside className="hidden md:flex w-60 shrink-0 bg-[#17202a] border-r border-white/[0.06] flex-col justify-between overflow-hidden">
            <div className="p-2.5 space-y-2">
              <div className="px-2 py-1 flex items-center justify-between text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <span>Explorer</span>
                <MoreHorizontal className="w-4 h-4" />
              </div>

              <div className="space-y-0.5 text-[12.5px] font-mono">
                <div className="flex items-center gap-1.5 px-1.5 py-1 text-slate-200 font-semibold">
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  <span className="tracking-wide text-[11px]">DEVPOR-OS</span>
                </div>

                <div className="pl-3 space-y-0.5">
                  <div className="flex items-center gap-1.5 px-2 py-1 text-slate-300">
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[#7dd3fc]">src</span>
                  </div>

                  <div className="pl-4 space-y-0.5">
                    {IDE_FILES.map((file) => {
                      const isActive = file.id === activeFileId;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => setActiveFileId(file.id)}
                          className={`w-full px-2.5 py-1.5 rounded-md flex! items-center justify-between gap-2 text-left transition-colors cursor-pointer ${isActive
                            ? "bg-[#243444] text-white border-l-2 border-[#ff5e6c]"
                            : "text-slate-300/85 hover:bg-white/[0.05] hover:text-white"
                            }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-[10px] font-bold shrink-0 ${file.badgeColor}`}
                            >
                              {file.badge}
                            </span>
                            <span className="truncate text-[12px]">
                              {file.name}
                            </span>
                          </span>
                          {file.id === "boot" && (
                            <span className="text-[9px] text-emerald-400 font-bold shrink-0">
                              M
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5 px-2 py-1 text-slate-400/80">
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>components</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1 text-slate-400/80">
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>public</span>
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1 text-slate-400/80">
                    <FileJson className="w-3.5 h-3.5 text-amber-300/75" />
                    <span>package.json</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Outline Section (matches original frame!) */}
            <div className="border-t border-white/[0.06] px-3 py-2 space-y-1.5 text-[11px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5 font-semibold tracking-wider text-slate-300">
                <ChevronRight className="w-3.5 h-3.5" />
                <span>OUTLINE</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold tracking-wider text-slate-400">
                <ChevronRight className="w-3.5 h-3.5" />
                <span>TIMELINE</span>
              </div>
            </div>
          </aside>

          {/* Center Editor + Embedded Code Runner Header */}
          <main className="flex-1 min-w-0 flex flex-col bg-[#141d26]">
            {/* Editor Tab Bar with EMBEDDED IDE Code Runner Button */}
            <div className="h-11 shrink-0 bg-[#18222c] border-b border-white/[0.07] flex items-center justify-between pr-3">
              {/* Open File Tabs */}
              <div className="flex items-center h-full overflow-x-auto no-scrollbar">
                {IDE_FILES.map((file) => {
                  const isActive = file.id === activeFileId;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setActiveFileId(file.id)}
                      className={`h-full px-4 flex! items-center gap-2 text-xs font-mono border-r border-white/[0.06] transition-colors cursor-pointer shrink-0 ${isActive
                        ? "bg-[#141d26] text-white border-t-2 border-t-[#ff5e6c]"
                        : "bg-[#19232d] text-slate-400 hover:text-slate-200"
                        }`}
                    >
                      <span className={`text-[10px] font-bold ${file.badgeColor}`}>
                        {file.badge}
                      </span>
                      <span>{file.name}</span>
                      <X className="w-3 h-3 opacity-50" />
                    </button>
                  );
                })}
              </div>

              {/* EMBEDDED IDE CODE RUNNER BUTTON (Native VS Code top-right toolbar position + clear click indication!) */}
              <div className="flex items-center gap-2.5 pl-3 shrink-0">
                <button
                  type="button"
                  onClick={triggerRun}
                  aria-label="Click to execute the code"
                  className="group relative flex! items-center gap-2 pl-3 pr-2 py-1 rounded-full crater-shell runner-breathe cursor-pointer active:scale-95 transition-all duration-300"
                >
                  {/* Subtle radar pulse around the circular play well so the user immediately spots it */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-[2px] rounded-full border border-[#ff5e6c]/60 animate-pulse"
                  />
                  <span className="font-mono text-[11px] sm:text-xs font-semibold text-[#ffe6ea] tracking-tight whitespace-nowrap">
                    {isExecuting ? "Executing..." : "Run Code"}
                  </span>
                  <span className="w-6 h-6 rounded-full crater-well flex items-center justify-center shrink-0">
                    <Play
                      className="w-3 h-3 translate-x-[1px] fill-[#fff5f6] text-[#fff5f6]"
                      strokeWidth={2.2}
                    />
                  </span>
                </button>

                <SplitSquareHorizontal className="hidden sm:block w-4 h-4 text-slate-400" />
                <MoreHorizontal className="hidden sm:block w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Breadcrumb Bar */}
            <div className="h-7 shrink-0 px-5 border-b border-white/[0.04] bg-[#141d26] flex items-center justify-between text-[11px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <span>devpor-os</span>
                <ChevronRight className="w-3 h-3" />
                <span>{activeFile.folder}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-200">{activeFile.name}</span>
              </div>
              <span className="hidden sm:inline text-[#ff9aa4]/85">
                Ctrl + Enter to execute
              </span>
            </div>

            {/* Code Editor Body + Right Minimap */}
            <div className="flex-1 min-h-0 flex overflow-hidden">
              {/* Crisp Syntax-Highlighted Code Canvas */}
              <div className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 py-4 font-mono text-[13px] sm:text-[14.5px] leading-[1.72]">
                {activeFile.lines.map((tokens, idx) => {
                  const lineNo = idx + 1;
                  const isHighlightLine =
                    activeFile.id === "boot" && lineNo === 21;
                  const isCodeLensLine =
                    activeFile.id === "boot" && lineNo === 12;

                  return (
                    <React.Fragment key={lineNo}>
                      {/* Native VS Code Inline CodeLens Action right above executePortfolio() */}
                      {isCodeLensLine && (
                        <div className="flex items-center pl-12 pb-0.5 text-[11px] font-mono">
                          <button
                            type="button"
                            onClick={triggerRun}
                            className="inline-flex! items-center gap-1.5 text-[#ff8a95] hover:text-[#ffd1dc] hover:underline cursor-pointer transition-colors"
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>Run Portfolio (Click to execute the code)</span>
                          </button>
                        </div>
                      )}

                      <div
                        className={`flex items-center rounded px-2 -mx-2 ${isHighlightLine
                          ? "bg-[#223244]/75 border-l-2 border-[#38bdf8]"
                          : "hover:bg-white/[0.025]"
                          }`}
                      >
                        <span className="w-9 shrink-0 text-right pr-4 text-slate-500/80 text-xs select-none">
                          {lineNo}
                        </span>
                        <span className="whitespace-pre">
                          {tokens.length === 0 ? (
                            "\u00A0"
                          ) : (
                            tokens.map((tok, tIdx) => (
                              <span
                                key={tIdx}
                                className={TOKEN_COLORS[tok.c] || "text-slate-200"}
                              >
                                {tok.t}
                              </span>
                            ))
                          )}
                          {isHighlightLine && (
                            <span className="inline-block w-[2px] h-[1.05em] bg-[#ff5e6c] align-middle ml-1 animate-pulse" />
                          )}
                        </span>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Authentic Right-Side VS Code Minimap */}
              <div className="hidden lg:flex w-24 shrink-0 border-l border-white/[0.05] bg-[#131b24] p-3 flex-col gap-1.5 opacity-65 pointer-events-none">
                {activeFile.lines.map((tokens, idx) => {
                  const len = tokens.reduce((acc, tok) => acc + tok.t.length, 0);
                  const wPct = Math.min(92, Math.max(10, len * 1.45));
                  return (
                    <div
                      key={idx}
                      style={{ width: `${len === 0 ? 0 : wPct}%` }}
                      className={`h-[3px] rounded-full ${idx === 20
                        ? "bg-[#ff5e6c]"
                        : idx % 3 === 0
                          ? "bg-[#63b3ed]/70"
                          : "bg-slate-400/40"
                        }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Integrated Bottom Output Bar (shows clear Run CTA & live execution feedback) */}
            <div className="shrink-0 border-t border-white/[0.07] bg-[#121a22] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-mono">
                <Terminal className="w-3.5 h-3.5 text-[#38bdf8]" />
                {isExecuting ? (
                  <span className="text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#ff6b78] animate-spin" />
                    <span>
                      $ node bootPortfolio.js — Launching DevPor 11 Liquid Glass OS...
                    </span>
                  </span>
                ) : (
                  <span className="text-slate-300">
                    <span className="text-[#ff7584]">alabhya@devpor11</span>
                    <span className="text-slate-500">:</span>
                    <span className="text-[#7dd3fc]">~/src</span>
                    <span className="text-slate-400">
                      {" "}
                      $ ready — click{" "}
                      <strong className="text-[#ffd1dc]">Run Code</strong> to
                      execute
                    </span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={triggerRun}
                className="px-3.5 py-1 rounded-full bg-[#ff4d5a]/20 hover:bg-[#ff4d5a] border border-[#ff5e6c]/50 text-[#ffd1dc] hover:text-white text-[11px] font-mono font-semibold flex! items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Execute Code</span>
              </button>
            </div>
          </main>
        </div>

        {/* Authentic VS Code Bottom Status Bar */}
        <footer className="h-6 shrink-0 bg-[#17212b] border-t border-white/[0.07] px-3 flex items-center justify-between text-[11px] font-mono text-slate-300">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 -ml-3 bg-[#ff4d5a] text-white font-semibold flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              <span>main</span>
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>0</span>
              <AlertCircle className="w-3 h-3 ml-1" />
              <span>0</span>
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="hidden sm:inline">Ln 21, Col 34</span>
            <span className="hidden sm:inline">UTF-8</span>
            <span className="text-[#7dd3fc]">{activeFile.lang}</span>
            <span className="text-[#ff9aa4]">DevPor 11 // オキシトシン</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PortalIDE;

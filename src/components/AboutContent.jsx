import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Layers,
  Bot,
  Database,
  Server,
  ArrowRight,
  Cpu,
  Orbit,
  Code2,
  Workflow,
  Box,
  Compass,
  Zap,
  Globe,
  CheckCircle2,
} from "lucide-react";

const CLUSTERS = {
  all: { label: "All Orbit", accent: "#ff5e6c" },
  mern: { label: "MERN Core", accent: "#ff5e6c" },
  genai: { label: "GenAI & Neural", accent: "#38bdf8" },
  motion: { label: "3D & Motion", accent: "#f472b6" },
};

const SKILL_NODES = [
  {
    id: "react",
    label: "React 19",
    short: "React 19",
    cluster: "mern",
    tier: "ARCHITECT",
    icon: Code2,
    x: 155,
    y: 112,
    summary:
      "Component systems, concurrent UI architecture, custom hooks, and responsive liquid-glass design systems.",
    tools: ["React 19", "Next.js", "Vite", "State Architecture"],
    links: ["node", "tailwind", "threejs"],
  },
  {
    id: "node",
    label: "Node & Express",
    short: "Node.js",
    cluster: "mern",
    tier: "ARCHITECT",
    icon: Server,
    x: 102,
    y: 220,
    summary:
      "High-throughput REST APIs, WebSocket real-time streams, JWT/OAuth middleware, and clean microservice pipelines.",
    tools: ["Node.js", "Express.js", "Socket.io", "JWT Auth"],
    links: ["react", "mongodb", "agents"],
  },
  {
    id: "mongodb",
    label: "MongoDB",
    short: "MongoDB",
    cluster: "mern",
    tier: "PRODUCTION",
    icon: Database,
    x: 175,
    y: 318,
    summary:
      "Flexible document modeling, aggregation pipelines, Atlas vector search indexing, and cloud scaling.",
    tools: ["MongoDB Atlas", "Mongoose", "Aggregations", "Vector Index"],
    links: ["node", "rag"],
  },
  {
    id: "tailwind",
    label: "Tailwind & UI",
    short: "Tailwind UI",
    cluster: "mern",
    tier: "ARCHITECT",
    icon: Sparkles,
    x: 280,
    y: 66,
    summary:
      "Refractive glassmorphism, adaptive desktop-to-mobile OS layouts, typography rhythm, and accessible micro-interactions.",
    tools: ["Tailwind v4", "Design Systems", "CSS Optics", "Responsive UX"],
    links: ["react", "gsap"],
  },
  {
    id: "llms",
    label: "Gemini & OpenAI",
    short: "LLMs",
    cluster: "genai",
    tier: "PRODUCTION",
    icon: Bot,
    x: 405,
    y: 112,
    summary:
      "Structured function calling, prompt engineering, multimodal streaming responses, and low-latency AI product features.",
    tools: ["Gemini API", "OpenAI SDK", "Tool Calling", "Prompt Eng"],
    links: ["rag", "agents", "node"],
  },
  {
    id: "rag",
    label: "RAG & Vectors",
    short: "RAG",
    cluster: "genai",
    tier: "SPECIALIST",
    icon: Compass,
    x: 458,
    y: 220,
    summary:
      "Semantic embeddings, hybrid chunk retrieval, context grounding, and citation-backed knowledge engines.",
    tools: ["Embeddings", "Vector DBs", "Context Injection", "Retrieval"],
    links: ["llms", "mongodb", "agents"],
  },
  {
    id: "agents",
    label: "AI Agents",
    short: "AI Agents",
    cluster: "genai",
    tier: "SPECIALIST",
    icon: Workflow,
    x: 385,
    y: 318,
    summary:
      "Multi-step autonomous tool orchestration, LangChain workflows, and human-in-the-loop subagent pipelines.",
    tools: ["LangChain", "Tool Loops", "Orchestration", "Eval Pipelines"],
    links: ["llms", "rag", "node"],
  },
  {
    id: "threejs",
    label: "Three.js & WebGL",
    short: "WebGL 3D",
    cluster: "motion",
    tier: "SPECIALIST",
    icon: Box,
    x: 222,
    y: 205,
    summary:
      "Real-time 3D canvases, GLSL shaders, interactive spatial geometry, and GPU-friendly rendering loops.",
    tools: ["Three.js", "R3F", "GLSL Shaders", "Canvas 2D"],
    links: ["react", "gsap"],
  },
  {
    id: "gsap",
    label: "GSAP & Physics",
    short: "GSAP",
    cluster: "motion",
    tier: "PRODUCTION",
    icon: Zap,
    x: 338,
    y: 205,
    summary:
      "Spring-damper elastic scroll engines, choreographed SVG timelines, and silky 60fps view transitions.",
    tools: ["GSAP 3", "ScrollTrigger", "Spring Physics", "SVG Paths"],
    links: ["tailwind", "threejs"],
  },
];

const CENTER_X = 280;
const CENTER_Y = 200;

const specialties = [
  {
    title: "Full-Stack MERN",
    subtitle: "MongoDB · Express · React 19 · Node",
    desc: "End-to-end web products engineered for low latency, clean API contracts, and real-time sync.",
    icon: Database,
    accent: "text-[#ff6b78] bg-[#ff4d5a]/16 border-[#ff5e6c]/35",
  },
  {
    title: "GenAI & Agentic RAG",
    subtitle: "Gemini · OpenAI · Vectors · Agents",
    desc: "Grounded LLM workflows, semantic search pipelines, and autonomous tool-calling assistants.",
    icon: Bot,
    accent: "text-[#38bdf8] bg-[#38bdf8]/16 border-[#38bdf8]/35",
  },
  {
    title: "Interactive 3D & Motion",
    subtitle: "Three.js · GSAP · WebAudio · Canvas",
    desc: "Fluid spring-physics scrolling, WebGL scenes, and tactile OS-level browser experiences.",
    icon: Cpu,
    accent: "text-[#f472b6] bg-[#f472b6]/16 border-[#f472b6]/35",
  },
];

const getClusterStyles = (cluster) => {
  if (cluster === "genai") {
    return {
      stroke: "#38bdf8",
      badge: "bg-[#38bdf8]/16 text-[#7dd3fc] border-[#38bdf8]/40",
      nodeActive:
        "bg-[#38bdf8]/28 border-[#7dd3fc] text-white shadow-[0_0_24px_rgba(56,189,248,0.55)]",
      nodeIdle:
        "bg-[#141a2b]/75 border-[#38bdf8]/35 text-[#bae6fd] hover:border-[#7dd3fc]",
      dot: "bg-[#38bdf8]",
    };
  }
  if (cluster === "motion") {
    return {
      stroke: "#f472b6",
      badge: "bg-[#f472b6]/16 text-[#f9a8d4] border-[#f472b6]/40",
      nodeActive:
        "bg-[#f472b6]/28 border-[#f9a8d4] text-white shadow-[0_0_24px_rgba(244,114,182,0.55)]",
      nodeIdle:
        "bg-[#241628]/75 border-[#f472b6]/35 text-[#fbcfe8] hover:border-[#f9a8d4]",
      dot: "bg-[#f472b6]",
    };
  }
  return {
    stroke: "#ff5e6c",
    badge: "bg-[#ff4d5a]/16 text-[#ff9aa4] border-[#ff5e6c]/40",
    nodeActive:
      "bg-[#ff4d5a]/30 border-[#ff9aa4] text-white shadow-[0_0_24px_rgba(255,77,90,0.55)]",
    nodeIdle:
      "bg-[#261620]/75 border-[#ff5e6c]/35 text-[#ffd1dc] hover:border-[#ff9aa4]",
    dot: "bg-[#ff5e6c]",
  };
};

const AboutContent = () => {
  const [activeImg, setActiveImg] = useState(0);
  const [activeCluster, setActiveCluster] = useState("all");
  const [selectedId, setSelectedId] = useState("react");
  const [hoveredId, setHoveredId] = useState(null);

  const toggleImage = () => setActiveImg((prev) => (prev === 0 ? 1 : 0));

  const focusId = hoveredId || selectedId;
  const activeNode =
    SKILL_NODES.find((n) => n.id === focusId) || SKILL_NODES[0];
  const activeStyles = getClusterStyles(activeNode.cluster);

  const uniqueEdges = useMemo(() => {
    const seen = new Set();
    const edges = [];
    for (const node of SKILL_NODES) {
      for (const targetId of node.links) {
        const key = [node.id, targetId].sort().join("--");
        if (seen.has(key)) continue;
        seen.add(key);
        const target = SKILL_NODES.find((n) => n.id === targetId);
        if (target) {
          edges.push({ key, a: node, b: target });
        }
      }
    }
    return edges;
  }, []);

  const handleClusterSelect = (clusterKey) => {
    setActiveCluster(clusterKey);
    if (clusterKey !== "all") {
      const firstInCluster = SKILL_NODES.find((n) => n.cluster === clusterKey);
      if (firstInCluster) setSelectedId(firstInCluster.id);
    }
  };

  return (
    <div className="min-h-full w-full bg-transparent text-slate-100 p-4 sm:p-6 md:p-7 font-sans relative selection:bg-[#ff4d5a]/35 selection:text-white space-y-5">
      {/* Section 1: Asymmetric Liquid Glass Bento Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hero Identity Bento Tile */}
        <div className="lg:col-span-7 liquid-glass-card rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-14 -right-14 w-48 h-48 rounded-full bg-[#ff4d5a]/18 blur-3xl" />

          <div className="relative space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="liquid-glass-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono text-[#ffd1dc]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Open to Collaborate</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#ff4d5a]/15 border border-[#ff5e6c]/30 text-[10px] font-mono text-[#ff9aa4]">
                MERN × GENAI // モエ
              </span>
            </div>

            <div>
              <p className="text-xs font-mono tracking-[0.22em] text-slate-400 uppercase mb-1">
                Full-Stack &amp; AI Engineer
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-[2.6rem] font-extrabold tracking-tight leading-[1.05] text-white">
                Alabhya{" "}
                <span className="bg-gradient-to-r from-[#ff5e6c] via-[#ff8fa0] to-[#ffd1dc] bg-clip-text text-transparent">
                  Mobar
                </span>
              </h1>
            </div>

            <p className="text-slate-200/90 text-sm sm:text-[15px] leading-relaxed">
              I design and engineer resilient{" "}
              <strong className="text-[#ff8a95] font-semibold">
                MERN Stack
              </strong>{" "}
              platforms infused with{" "}
              <strong className="text-[#7dd3fc] font-semibold">
                Generative AI &amp; LLM agents
              </strong>
              —turning complex APIs, vector pipelines, and 3D WebGL into
              fluid, tactile interfaces.
            </p>
          </div>

          {/* Bottom Bento Telemetry Strip */}
          <div className="relative pt-4 border-t border-white/12 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-black/25 border border-white/10 px-3 py-2.5">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                Core Stack
              </div>
              <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
                MERN + AI
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/10 px-3 py-2.5">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                Craft
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#ff9aa4] mt-0.5">
                60fps UI/3D
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/10 px-3 py-2.5">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                Focus
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#7dd3fc] mt-0.5 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Scalable</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Liquid Glass Avatar Bento Tile */}
        <div
          role="button"
          tabIndex={0}
          onClick={toggleImage}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleImage();
            }
          }}
          className="lg:col-span-5 liquid-glass-card rounded-[24px] p-2.5 flex flex-col cursor-pointer group relative overflow-hidden min-h-[260px]"
        >
          <div className="relative flex-1 rounded-[18px] overflow-hidden bg-[#12121d]">
            <img
              src={activeImg === 0 ? "/images/about.png" : "/images/about2.png"}
              alt="Alabhya Mobar"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16]/90 via-transparent to-black/20" />

            {/* Top Glass Persona Indicator */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
              <span className="liquid-glass-pill px-2.5 py-1 rounded-full text-[10px] font-mono text-white/90">
                {activeImg === 0 ? "Persona 01" : "Persona 02"}
              </span>
              <span className="liquid-glass-pill px-2.5 py-1 rounded-full text-[10px] font-mono text-[#ffd1dc] flex items-center gap-1">
                <Layers className="w-3 h-3 text-[#ff5e6c]" />
                <span>Tap to Flip</span>
              </span>
            </div>

            {/* Bottom Frosted Caption */}
            <div className="absolute bottom-3 left-3 right-3 liquid-glass-pill rounded-2xl px-3.5 py-2 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  Alabhya Workstation
                </p>
                <p className="text-[10px] font-mono text-[#ff9aa4] truncate">
                  DevPor OS // Liquid Edition
                </p>
              </div>
              <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#ff6b78] text-white flex items-center justify-center shrink-0 shadow-md group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 3-Column Liquid Glass Bento Specialties */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {specialties.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="liquid-glass-card rounded-[22px] p-4 flex flex-col gap-2.5 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white leading-tight truncate">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-300/90 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Section 3: Interactive Skill Constellation (Replaces static percentage bars) */}
      <div className="liquid-glass-card rounded-[26px] p-4 sm:p-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#38bdf8]/10 blur-3xl" />

        {/* Header + Cluster Filter Pills */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <Orbit className="w-5 h-5 text-[#ff5e6c]" />
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Skill Constellation
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Hover or tap any orbiting node to inspect architecture &amp; linked
              capabilities
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Object.entries(CLUSTERS).map(([key, meta]) => {
              const isSelected = activeCluster === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleClusterSelect(key)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono transition-all cursor-pointer flex! items-center gap-1.5 ${
                    isSelected
                      ? "bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] text-white font-semibold shadow-[0_0_18px_rgba(255,77,90,0.4)] border border-[#ff9aa4]/60"
                      : "liquid-glass-pill text-slate-300 hover:text-white"
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: isSelected ? "#fff" : meta.accent }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Constellation Stage + Live Skill Inspector */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Orbital Star-Map */}
          <div className="lg:col-span-7 rounded-[22px] bg-[#0d0d17]/65 border border-white/10 p-3 flex flex-col justify-between relative overflow-hidden">
            <div className="relative w-full aspect-[14/10] min-h-[250px] max-h-[340px] mx-auto">
              <svg
                viewBox="0 0 560 400"
                className="w-full h-full select-none"
                role="img"
                aria-label="Interactive Skill Constellation Graph"
              >
                <defs>
                  <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ff5e6c" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#0d0d17" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Soft orbital rings */}
                <circle
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  r="86"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  r="148"
                  fill="none"
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="3 7"
                />
                <circle
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  r="192"
                  fill="none"
                  stroke="rgba(255,94,108,0.08)"
                />

                {/* Center core aura */}
                <circle cx={CENTER_X} cy={CENTER_Y} r="72" fill="url(#coreGlow)" />

                {/* Spokes from center nexus to every skill */}
                {SKILL_NODES.map((node) => {
                  const isFocused = node.id === focusId;
                  const matchesCluster =
                    activeCluster === "all" || node.cluster === activeCluster;
                  const strokeColor = getClusterStyles(node.cluster).stroke;
                  return (
                    <line
                      key={`core-${node.id}`}
                      x1={CENTER_X}
                      y1={CENTER_Y}
                      x2={node.x}
                      y2={node.y}
                      stroke={strokeColor}
                      strokeWidth={isFocused ? 2 : 1}
                      strokeOpacity={
                        isFocused ? 0.85 : matchesCluster ? 0.16 : 0.05
                      }
                      className="transition-all duration-300"
                    />
                  );
                })}

                {/* Inter-skill constellation beams */}
                {uniqueEdges.map(({ key, a, b }) => {
                  const isConnected = a.id === focusId || b.id === focusId;
                  const matchesCluster =
                    activeCluster === "all" ||
                    a.cluster === activeCluster ||
                    b.cluster === activeCluster;
                  return (
                    <line
                      key={key}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isConnected ? activeStyles.stroke : "#ffffff"}
                      strokeWidth={isConnected ? 2.2 : 1}
                      strokeOpacity={
                        isConnected ? 0.9 : matchesCluster ? 0.14 : 0.04
                      }
                      strokeDasharray={isConnected ? undefined : "4 4"}
                      className="transition-all duration-300"
                    />
                  );
                })}

                {/* Central Core Nexus */}
                <g>
                  <circle
                    cx={CENTER_X}
                    cy={CENTER_Y}
                    r="26"
                    fill="rgba(20, 18, 32, 0.9)"
                    stroke="rgba(255, 133, 143, 0.65)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={CENTER_X}
                    y={CENTER_Y - 2}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    CORE
                  </text>
                  <text
                    x={CENTER_X}
                    y={CENTER_Y + 11}
                    textAnchor="middle"
                    fill="#ff9aa4"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    モエ
                  </text>
                </g>
              </svg>

              {/* Interactive Glass Skill Nodes positioned cleanly over SVG coordinates */}
              {SKILL_NODES.map((node) => {
                const Icon = node.icon;
                const styles = getClusterStyles(node.cluster);
                const isFocused = node.id === focusId;
                const isLinked = activeNode.links.includes(node.id);
                const inCluster =
                  activeCluster === "all" || node.cluster === activeCluster;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      left: `${(node.x / 560) * 100}%`,
                      top: `${(node.y / 400) * 100}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-full border backdrop-blur-xl transition-all duration-250 cursor-pointer flex! items-center gap-1.5 whitespace-nowrap ${
                      isFocused
                        ? `${styles.nodeActive} scale-110 z-30`
                        : isLinked
                          ? `${styles.nodeIdle} scale-105 z-20 ring-1 ring-white/30`
                          : inCluster
                            ? `${styles.nodeIdle} z-10 opacity-90 hover:scale-105`
                            : `${styles.nodeIdle} z-10 opacity-30 hover:opacity-80`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[10.5px] sm:text-[11px] font-mono font-semibold">
                      {node.short}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-2 mt-1 border-t border-white/8 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 px-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#ff5e6c]" /> MERN
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#38bdf8]" /> GenAI
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#f472b6]" /> 3D &amp; Motion
                </span>
              </div>
              <span className="text-slate-500">9 Active Nodes</span>
            </div>
          </div>

          {/* Live Liquid Glass Skill Inspector Panel */}
          <div className="lg:col-span-5 rounded-[22px] bg-black/28 border border-white/14 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-inner">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${activeStyles.badge}`}
                  >
                    <activeNode.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full border mb-1 ${activeStyles.badge}`}
                    >
                      {CLUSTERS[activeNode.cluster].label}
                    </span>
                    <h3 className="text-lg font-bold text-white leading-tight truncate">
                      {activeNode.label}
                    </h3>
                  </div>
                </div>

                <span className="liquid-glass-pill px-2.5 py-1 rounded-full text-[9.5px] font-mono font-semibold text-white/90 shrink-0">
                  {activeNode.tier}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
                {activeNode.summary}
              </p>

              {/* Tools & Capabilities */}
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                  Tools &amp; Workflows
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeNode.tools.map((tool) => (
                    <span
                      key={tool}
                      className="liquid-glass-pill px-2.5 py-1 rounded-xl text-[11px] font-mono text-slate-100 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3 h-3 text-[#ff6b78]" />
                      <span>{tool}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Connected Orbit Jump Chips */}
            <div className="pt-3.5 border-t border-white/10">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                Connected in Constellation
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeNode.links.map((linkId) => {
                  const target = SKILL_NODES.find((n) => n.id === linkId);
                  if (!target) return null;
                  const tStyles = getClusterStyles(target.cluster);
                  return (
                    <button
                      key={linkId}
                      type="button"
                      onClick={() => {
                        setActiveCluster("all");
                        setSelectedId(linkId);
                      }}
                      className="px-2.5 py-1 rounded-full bg-white/6 hover:bg-white/14 border border-white/12 text-[11px] font-mono text-slate-200 hover:text-white transition-all cursor-pointer flex! items-center gap-1.5 active:scale-95"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${tStyles.dot}`} />
                      <span>{target.label}</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutContent;

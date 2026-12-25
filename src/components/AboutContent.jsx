import React, { useState, useRef } from "react";
import {
  Sparkles,
  Terminal,
  Layers,
  Bot,
  Database,
  Server,
  ArrowRight,
  Layers3,
} from "lucide-react";
import ThreeSkillCanvas from "./ThreeSkillCanvas";
import ThreeSkillIcon from "./ThreeSkillIcon";

const skillCategories = {
  mern: {
    title: "MERN Stack Engineering",
    icon: Server,
    color: "from-[#ff4757] via-[#ff6b78] to-[#fb7185]",
    skills: [
      {
        name: "React 19 & Next.js",
        level: "95%",
        tag: "FRONTEND",
        desc: "Server components, hooks, state architecture, WebGL",
      },
      {
        name: "Node.js & Express.js",
        level: "92%",
        tag: "BACKEND",
        desc: "RESTful APIs, middleware, authentication, async streams",
      },
      {
        name: "MongoDB & Mongoose",
        level: "90%",
        tag: "DATABASE",
        desc: "Schema design, aggregation pipelines, Atlas cloud DB",
      },
      {
        name: "TailwindCSS & Modern UI",
        level: "95%",
        tag: "STYLING",
        desc: "Glassmorphism, responsive design system, animations",
      },
    ],
  },
  genai: {
    title: "GenAI & LLM Architecture",
    icon: Bot,
    color: "from-[#ff5e6c] via-[#f472b6] to-[#38bdf8]",
    skills: [
      {
        name: "LLM Integration (Gemini & OpenAI)",
        level: "92%",
        tag: "GENAI",
        desc: "Prompt engineering, function calling, agentic workflows",
      },
      {
        name: "RAG & Vector Embeddings",
        level: "88%",
        tag: "EMBEDDINGS",
        desc: "Context injection, semantic search, document retrieval",
      },
      {
        name: "AI Agents & LangChain",
        level: "85%",
        tag: "AGENTS",
        desc: "Autonomous task execution, tool use, subagent orchestration",
      },
      {
        name: "Neural Fine-tuning",
        level: "82%",
        tag: "NEURAL",
        desc: "Custom knowledge retrieval and model alignment",
      },
    ],
  },
};

const moeSpecs = [
  { label: "OS", value: "DevPor 11 (Moe Anime Edition // 桜)" },
  { label: "Host", value: "Alabhya Workstation v2.5" },
  { label: "Stack", value: "MERN Stack + GenAI + WebGL 3D" },
  { label: "Shell", value: "moe-zsh 5.9 // Crimson Mica Compositor" },
  { label: "Theme", value: "Moe Obsidian × Coral Crimson (モエ)" },
];

const Skill3DCard = ({ skill, categoryColor }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotX = (-y / rect.height) * 22;
    const rotY = (x / rect.width) * 22;
    setTilt({ x: rotX, y: rotY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative group transition-all duration-300 ease-out"
      style={{ perspective: "1000px" }}
    >
      <div
        className={`relative p-5 rounded-2xl border bg-[#1b1b26]/92 backdrop-blur-xl transition-all duration-200 ${
          isHovered
            ? "border-[#ff4d5a]/70 shadow-2xl shadow-[#ff4d5a]/20"
            : "border-white/10 shadow-lg shadow-black/40"
        }`}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(${isHovered ? "22px" : "0px"})`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/0 via-[#ff4d5a]/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ transform: "translateZ(10px)" }}
        />

        <div
          className="flex justify-between items-center mb-3"
          style={{ transform: "translateZ(25px)" }}
        >
          <div className="flex items-center gap-3">
            <ThreeSkillIcon tag={skill.tag} isHovered={isHovered} />

            <div>
              <span className="text-white font-bold text-sm block group-hover:text-[#ff858f] transition-colors">
                {skill.name}
              </span>
              <span className="text-[10px] font-mono text-[#ff6b78]/90 font-semibold">
                {skill.tag} 3D MESH
              </span>
            </div>
          </div>

          <span className="text-xs font-mono text-[#ff858f] font-bold bg-[#ff4d5a]/15 px-2.5 py-1 rounded-full border border-[#ff4d5a]/35 shadow-sm">
            {skill.level}
          </span>
        </div>

        <p
          className="text-slate-400 text-xs leading-relaxed mb-4"
          style={{ transform: "translateZ(15px)" }}
        >
          {skill.desc}
        </p>

        <div className="space-y-1" style={{ transform: "translateZ(20px)" }}>
          <div className="w-full bg-[#12121a] h-2.5 rounded-full overflow-hidden p-0.5 border border-white/10 shadow-inner">
            <div
              className={`h-full bg-gradient-to-r ${categoryColor} rounded-full transition-all duration-1000 group-hover:brightness-115`}
              style={{ width: skill.level }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const AboutContent = () => {
  const [activeTab, setActiveTab] = useState("mern");
  const [activeImg, setActiveImg] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const toggleImage = () => {
    setActiveImg((prev) => (prev === 0 ? 1 : 0));
  };

  const currentCategory = skillCategories[activeTab];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative h-full w-full bg-[#14141d] text-slate-200 p-6 md:p-8 overflow-y-auto font-sans select-none"
    >
      {/* Subtle anime halftone + crimson cursor spotlight */}
      <div className="pointer-events-none fixed inset-0 moe-halftone opacity-20" />
      <div
        className="pointer-events-none absolute w-96 h-96 rounded-full bg-[#ff4d5a]/12 blur-3xl transition-opacity duration-300 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}
      />

      {/* Moe Windows 11 System Spec Card */}
      <div className="relative group bg-[#1c1c27]/92 border border-white/10 hover:border-[#ff4d5a]/45 rounded-2xl p-4 md:p-6 mb-8 shadow-xl transition-all duration-300 overflow-hidden">
        <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#ff4757]/12 blur-2xl" />

        <div className="flex items-center justify-between text-[#ff858f] font-mono text-xs mb-4 pb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#ff4d5a]" />
            <span>fastfetch --theme=moe-anime --stack mern,genai</span>
          </div>
          <span className="text-[10px] text-[#38bdf8] bg-[#38bdf8]/12 px-2.5 py-0.5 rounded-full border border-[#38bdf8]/30 font-bold">
            3D WEBGL: ONLINE
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* 4-Pane Moe Windows 11 Emblem */}
          <div className="grid grid-cols-2 gap-1.5 w-16 h-16 shrink-0 p-1.5 rounded-xl bg-[#14141d] border border-white/10 shadow-lg">
            <span className="rounded-[2px] bg-[#ff4d5a]" />
            <span className="rounded-[2px] bg-white" />
            <span className="rounded-[2px] bg-[#ff4d5a]" />
            <span className="rounded-[2px] bg-white" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 font-mono text-xs flex-1">
            {moeSpecs.map((item) => (
              <div key={item.label} className="flex items-baseline gap-2">
                <span className="text-[#ff5e6c] font-bold shrink-0">
                  {item.label}:
                </span>
                <span className="text-slate-300 truncate">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Bio & Avatar Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#ff4d5a]/15 border border-[#ff4d5a]/35 text-[#ff8a95] rounded-full text-xs font-mono mb-3 shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-[#ff4d5a]" />
              <span>Full-Stack MERN &amp; GenAI Engineer // モエ</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-none mb-3">
              HI! I&apos;M{" "}
              <span className="bg-gradient-to-r from-[#ff4d5a] via-[#ff758f] to-[#ff9ec4] bg-clip-text text-transparent">
                ALABHYA MOBAR
              </span>
            </h1>

            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-normal">
              I architect high-performance{" "}
              <strong className="text-[#ff6b78] font-semibold">MERN Stack</strong>{" "}
              applications integrated with cutting-edge{" "}
              <strong className="text-[#38bdf8] font-semibold">
                Generative AI &amp; LLM workflows
              </strong>
              . I turn complex full-stack logic and neural APIs into ultra-fluid,
              interactive 3D web experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="group p-4 bg-[#1c1c27]/90 border border-white/10 hover:border-[#ff4d5a]/55 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#ff4d5a]/15">
              <div className="w-10 h-10 rounded-xl bg-[#ff4d5a]/15 border border-[#ff4d5a]/35 flex items-center justify-center text-[#ff5e6c] mb-3 group-hover:scale-110 transition-transform">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-white font-bold text-sm mb-1 group-hover:text-[#ff858f] transition-colors">
                MERN Stack Engineering
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                MongoDB, Express, React 19, Node.js — building scalable APIs,
                state architectures, and robust cloud databases.
              </p>
            </div>

            <div className="group p-4 bg-[#1c1c27]/90 border border-white/10 hover:border-[#38bdf8]/55 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#38bdf8]/15">
              <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/35 flex items-center justify-center text-[#38bdf8] mb-3 group-hover:scale-110 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-white font-bold text-sm mb-1 group-hover:text-[#38bdf8] transition-colors">
                GenAI &amp; LLM Architecture
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Prompt engineering, RAG context retrieval, AI agents, OpenAI &amp;
                Gemini APIs, and autonomous subagent pipelines.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Avatar Card */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div
            onClick={toggleImage}
            className="relative w-full max-w-sm h-84 rounded-2xl overflow-hidden border border-[#ff4d5a]/40 hover:border-[#ff5e6c] shadow-2xl group cursor-pointer bg-[#1a1a24] transition-all duration-500 hover:shadow-[#ff4d5a]/25"
          >
            <img
              src={activeImg === 0 ? "/images/about.png" : "/images/about2.png"}
              alt="Alabhya Mobar"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14141d] via-transparent to-transparent opacity-85" />

            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
              <span className="text-xs font-mono text-[#ff8a95] bg-[#14141d]/90 px-3 py-1 rounded-full border border-[#ff4d5a]/40 backdrop-blur-md">
                Avatar: {activeImg === 0 ? "Default" : "Revealed"}
              </span>
              <span className="text-xs font-mono text-white bg-[#ff4d5a]/85 px-2.5 py-1 rounded-full flex items-center gap-1">
                Swap <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleImage}
            className="mt-4 px-6 py-2.5 bg-gradient-to-r from-[#ff4757] to-[#ff5e6c] hover:brightness-110 text-white font-semibold text-xs md:text-sm rounded-xl shadow-[0_6px_20px_rgba(255,77,90,0.4)] transition-all flex! items-center gap-2 cursor-pointer active:scale-95"
          >
            <Layers className="w-4 h-4" /> Switch Avatar View
          </button>
        </div>
      </div>

      {/* Skills & 3D WebGL Section */}
      <div className="relative z-10 bg-[#1c1c27]/90 border border-white/10 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-white text-xl font-bold flex items-center gap-2">
              <Layers3 className="w-5 h-5 text-[#ff4d5a]" /> Technical Skills &amp; 3D
              Geometries
            </h2>
            <p className="text-slate-400 text-xs font-mono mt-0.5">
              Real-time WebGL 3D skill icons + interactive parallax cards
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.keys(skillCategories).map((key) => {
              const cat = skillCategories[key];
              const TabIcon = cat.icon;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono flex! items-center gap-2 transition-all cursor-pointer border ${
                    activeTab === key
                      ? "bg-[#ff4d5a] text-white border-[#ff6b78] font-bold shadow-lg shadow-[#ff4d5a]/30 scale-[1.03]"
                      : "bg-[#14141d] text-slate-300 border-white/10 hover:border-[#ff4d5a]/40 hover:text-white"
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{cat.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 h-64 bg-[#14141d]/95 border border-[#ff4d5a]/25 rounded-2xl p-4 flex flex-col justify-between relative shadow-xl overflow-hidden group">
            <div className="text-[11px] font-mono text-[#ff858f] font-semibold z-10 flex items-center justify-between">
              <span>WebGL 3D Core</span>
              <span className="text-[10px] text-[#38bdf8] border border-[#38bdf8]/35 px-2 py-0.5 rounded-full bg-[#38bdf8]/12">
                {activeTab.toUpperCase()} MESH
              </span>
            </div>

            <ThreeSkillCanvas category={activeTab} />

            <div className="text-[10px] text-slate-400 font-mono text-center z-10">
              Hover cards to spin 3D WebGL Skill Icons
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentCategory.skills.map((skill) => (
              <Skill3DCard
                key={skill.name}
                skill={skill}
                categoryColor={currentCategory.color}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutContent;

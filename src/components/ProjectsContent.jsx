import React, { useEffect, useState } from "react";
import {
  ExternalLink,
  Github,
  Star,
  Sparkles,
  Search,
  Terminal,
  Copy,
  Check,
  X,
  Cpu,
  Layers,
  ArrowUpRight,
  GitFork,
  CheckCircle2,
  FolderGit2,
} from "lucide-react";

const projectList = [
  {
    id: "devpor-os",
    title: "DevPor 11 Moe OS",
    category: "Web Applications",
    version: "v2.5.0",
    status: "PRODUCTION",
    image: "/images/devpor_os_preview.png",
    description:
      "An interactive Liquid Glass Moe OS & anime-inspired desktop portfolio with custom window management, interactive terminal, and elastic scroll hero.",
    longDescription:
      "DevPor is a full-featured web operating system built right into the browser. It features an 8-way resizable liquid-glass window manager, edge snapping, dedicated Android mobile OS, interactive Bash shell, soothing WebAudio synth, wallpaper customizer, and Flappy Moe arcade.",
    architecture: [
      "React 19 Window Management & Android OS Engine",
      "TailwindCSS v4 Refractive Liquid Glass System",
      "GSAP Elastic Spring-Damper & Timeline Animations",
      "HTML5 Web Audio & Off-Main-Thread ImageBitmap Canvas",
    ],
    features: [
      "Draggable, 8-way resizable & edge-snapping liquid-glass windows",
      "Dedicated aesthetic Android 15 OS layout on mobile viewports",
      "Interactive Bash shell terminal with live command execution",
      "Dynamic 6-theme wallpaper switcher & Flappy Moe mini-game",
    ],
    command:
      "git clone https://github.com/alabhyamobar/devpor.git && cd devpor && npm install && npm run dev",
    tags: ["React 19", "TailwindCSS", "GSAP", "Vite", "JavaScript"],
    github: "https://github.com/alabhyamobar/devpor",
    demo: "https://alabhyamobar.github.io/devpor",
    featured: true,
    stars: 142,
    forks: 38,
  },
  {
    id: "3d-canvas-app",
    title: "Interactive 3D Web Experience",
    category: "3D Experiences",
    version: "v1.8.2",
    status: "ACTIVE",
    image: "/images/webgl_3d_preview.png",
    description:
      "High-performance WebGL & Three.js canvas featuring custom GLSL shaders, particle simulations, dynamic lighting, and interactive camera controls.",
    longDescription:
      "An immersive 3D web application exploring interactive GLSL fragment shaders, particle physics simulation, real-time audio reactivity, and 60 FPS WebGL rendering built on React Three Fiber.",
    architecture: [
      "Three.js & React Three Fiber (R3F)",
      "Custom GLSL Shader Pipelines",
      "Drei Controls & Post-Processing",
      "Web Audio API Analyzer",
    ],
    features: [
      "100,000+ interactive particle simulation running smoothly at 60fps",
      "Custom GLSL shader material with dynamic noise displacement",
      "Interactive lighting, bloom post-processing, and camera parallax",
      "Audio-reactive visual displacement mode",
    ],
    command:
      "git clone https://github.com/alabhyamobar/3d-canvas.git && cd 3d-canvas && npm i && npm run dev",
    tags: ["Three.js", "GLSL", "React Three Fiber", "WebGL", "Vite"],
    github: "https://github.com/alabhyamobar",
    demo: "#",
    featured: true,
    stars: 98,
    forks: 21,
  },
  {
    id: "fullstack-platform",
    title: "Modern Web Platform & API",
    category: "Full-Stack",
    version: "v3.1.0",
    status: "STABLE",
    image: "/images/fullstack_app_preview.png",
    description:
      "Scalable MERN platform featuring RBAC authentication, real-time WebSocket data streaming, RESTful APIs, and dark analytics dashboards.",
    longDescription:
      "A robust scalable web platform with automated user management, microservices backend architecture, WebSockets real-time sync, JWT auth, and interactive dark mode dashboard data visualizations.",
    architecture: [
      "Node.js & Express RESTful API backend",
      "MongoDB Atlas with Mongoose Schemas",
      "React Frontend with State Management",
      "JWT Auth & Socket.io Real-time Streams",
    ],
    features: [
      "Role-Based Access Control (RBAC) & OAuth2 authentication",
      "Real-time analytics engine with WebSocket streaming",
      "Optimized MongoDB indexing and pagination queries",
      "Automated CI/CD workflow with Docker containerization",
    ],
    command:
      "git clone https://github.com/alabhyamobar/fullstack-platform.git && npm run setup",
    tags: ["Node.js", "Express", "MongoDB", "React", "TailwindCSS"],
    github: "https://github.com/alabhyamobar",
    demo: "#",
    featured: false,
    stars: 64,
    forks: 15,
  },
  {
    id: "terminal-tools",
    title: "Developer CLI & Utility Suite",
    category: "Web Applications",
    version: "v1.2.0",
    status: "MAINTAINED",
    image: "/images/cli_utility_preview.png",
    description:
      "Developer utility scripts, custom POSIX shell tooling, and automated multi-environment deployment pipelines for modern web workflows.",
    longDescription:
      "A productivity toolkit for full-stack developers providing automated git hooks, Linux configuration scripts, system diagnostic tools, and custom terminal UI interfaces.",
    architecture: [
      "Bash Shell Scripting & POSIX Automation",
      "Python System Profiling Modules",
      "Node.js CLI Framework (Commander / Inquirer)",
      "Docker & Shell Deployment Pipelines",
    ],
    features: [
      "Automated dotfiles installer & environment bootstrap",
      "System resource diagnostic utility with rich CLI graphs",
      "Git branch clean-up & interactive commit wizard",
      "One-command multi-environment cloud deployment",
    ],
    command:
      "curl -sSL https://raw.githubusercontent.com/alabhyamobar/terminal-tools/main/install.sh | bash",
    tags: ["Bash", "Python", "Node.js", "Git", "Docker"],
    github: "https://github.com/alabhyamobar",
    demo: "#",
    featured: false,
    stars: 45,
    forks: 9,
  },
];

const categories = ["All", "Web Applications", "3D Experiences", "Full-Stack"];

const getTagBadgeColor = (tag) => {
  switch (tag.toLowerCase()) {
    case "react 19":
    case "react":
      return "bg-[#38bdf8]/16 text-[#7dd3fc] border-[#38bdf8]/35";
    case "three.js":
    case "react three fiber":
    case "webgl":
    case "glsl":
      return "bg-purple-500/16 text-purple-200 border-purple-400/35";
    case "tailwindcss":
      return "bg-sky-500/16 text-sky-200 border-sky-400/35";
    case "node.js":
    case "express":
      return "bg-emerald-500/16 text-emerald-200 border-emerald-400/35";
    case "mongodb":
      return "bg-green-500/16 text-green-200 border-green-400/35";
    case "python":
    case "bash":
      return "bg-amber-500/16 text-amber-200 border-amber-400/35";
    case "gsap":
    case "vite":
      return "bg-[#ff4d5a]/18 text-[#ff9aa4] border-[#ff5e6c]/35";
    default:
      return "bg-white/8 text-slate-200 border-white/14";
  }
};

const getBentoColSpan = (idx, total) => {
  if (total === 1) return "md:col-span-12";
  if (total === 2) return idx === 0 ? "md:col-span-7" : "md:col-span-5";
  if (total === 3) {
    if (idx === 0) return "md:col-span-7";
    if (idx === 1) return "md:col-span-5";
    return "md:col-span-12";
  }
  return idx % 3 === 0 ? "md:col-span-7" : "md:col-span-5";
};

const ProjectsContent = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [starredMap, setStarredMap] = useState({});

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const toggleStar = (id, e) => {
    e?.stopPropagation();
    setStarredMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text, id, e) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredProjects = projectList.filter((project) => {
    const matchesCategory =
      activeCategory === "All" || project.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q === "" ||
      project.title.toLowerCase().includes(q) ||
      project.description.toLowerCase().includes(q) ||
      project.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  const spotlightProject = filteredProjects[0] || null;
  const galleryProjects = filteredProjects.slice(1);

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent text-slate-100 font-sans selection:bg-[#ff4d5a]/35 selection:text-white">
      {/* Scrollable Projects Canvas */}
      <div className="h-full w-full overflow-y-auto p-4 sm:p-6 md:p-7 space-y-5">
        {/* Top Floating Liquid Glass Header & Filter Capsule */}
        <div className="liquid-glass-card rounded-[24px] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ff5e6c] to-[#d92642] border border-[#ff9aa4]/45 flex items-center justify-center text-white shadow-lg shadow-[#ff4757]/30 shrink-0">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    Selected Works
                  </h2>
                  <span className="liquid-glass-pill px-2 py-0.5 rounded-full text-[10px] font-mono text-[#ffd1dc]">
                    {filteredProjects.length} / {projectList.length}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-400">
                  Interactive systems, 3D shaders &amp; full-stack platforms
                </p>
              </div>
            </div>

            {/* Frosted Search Capsule */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by title or stack..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full liquid-glass-pill rounded-full pl-9 pr-8 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#ff5e6c]/70 font-mono transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer flex! items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
            {categories.map((cat) => {
              const count =
                cat === "All"
                  ? projectList.length
                  : projectList.filter((p) => p.category === cat).length;
              const isActive = activeCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono transition-all cursor-pointer flex! items-center gap-1.5 ${
                    isActive
                      ? "bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] text-white font-semibold border border-[#ff9aa4]/55 shadow-[0_0_18px_rgba(255,77,90,0.35)]"
                      : "liquid-glass-pill text-slate-300 hover:text-white"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`px-1.5 rounded-full text-[10px] ${
                      isActive ? "bg-black/25 text-white" : "bg-white/8 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {!spotlightProject ? (
          /* Empty Search State */
          <div className="liquid-glass-card rounded-[24px] p-10 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#ff4d5a]/15 border border-[#ff5e6c]/35 flex items-center justify-center text-[#ff6b78]">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              No matching projects
            </h3>
            <p className="text-xs font-mono text-slate-400 max-w-sm">
              No repositories matched &ldquo;{searchQuery}&rdquo; in{" "}
              {activeCategory}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
              }}
              className="mt-1 px-4 py-2 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] text-white text-xs font-mono font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Hero Spotlight Showcase Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setSelectedProject(spotlightProject)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedProject(spotlightProject);
                }
              }}
              className="group liquid-glass-card rounded-[26px] p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch cursor-pointer relative overflow-hidden"
            >
              <div className="pointer-events-none absolute -top-20 right-1/4 w-64 h-64 rounded-full bg-[#ff4d5a]/16 blur-3xl" />

              {/* Left Visual Preview Stage */}
              <div className="lg:col-span-7 relative rounded-[20px] overflow-hidden min-h-[210px] sm:min-h-[250px] bg-[#0e0e18] border border-white/10">
                <img
                  src={spotlightProject.image}
                  alt={spotlightProject.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16]/85 via-transparent to-black/25" />

                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] text-white text-[10px] font-mono font-bold tracking-wider flex items-center gap-1 shadow-lg">
                    <Sparkles className="w-3 h-3" />
                    <span>SPOTLIGHT</span>
                  </span>
                  <span className="liquid-glass-pill px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-300">
                    {spotlightProject.status} · {spotlightProject.version}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => toggleStar(spotlightProject.id, e)}
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-mono flex! items-center gap-1 transition-all cursor-pointer ${
                    starredMap[spotlightProject.id]
                      ? "bg-amber-400/25 border border-amber-300/60 text-amber-200"
                      : "liquid-glass-pill text-slate-200 hover:text-white"
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      starredMap[spotlightProject.id]
                        ? "fill-amber-300 text-amber-300"
                        : ""
                    }`}
                  />
                  <span>
                    {spotlightProject.stars +
                      (starredMap[spotlightProject.id] ? 1 : 0)}
                  </span>
                </button>
              </div>

              {/* Right Spotlight Narrative & Actions */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-1.5 sm:p-2 relative z-10">
                <div className="space-y-3">
                  <span className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#ff9aa4]">
                    {spotlightProject.category}
                  </span>

                  <h3 className="text-2xl sm:text-[1.65rem] font-extrabold text-white tracking-tight leading-tight group-hover:text-[#ffd1dc] transition-colors">
                    {spotlightProject.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300/95 leading-relaxed">
                    {spotlightProject.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {spotlightProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-mono border ${getTagBadgeColor(
                          tag,
                        )}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProject(spotlightProject);
                    }}
                    className="flex-1 min-w-[150px] px-4 py-2.5 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] hover:brightness-110 text-white text-xs font-semibold shadow-[0_8px_24px_rgba(255,77,90,0.38)] flex! items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <a
                    href={spotlightProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Open GitHub repository"
                    className="w-10 h-10 rounded-full liquid-glass-pill text-slate-200 hover:text-white flex items-center justify-center transition-transform hover:scale-105"
                  >
                    <Github className="w-4 h-4" />
                  </a>

                  {spotlightProject.demo && spotlightProject.demo !== "#" && (
                    <a
                      href={spotlightProject.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Open live demo"
                      className="w-10 h-10 rounded-full liquid-glass-pill text-[#7dd3fc] hover:text-white flex items-center justify-center transition-transform hover:scale-105"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Asymmetric Liquid Glass Bento Gallery */}
            {galleryProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {galleryProjects.map((project, idx) => {
                  const spanClass = getBentoColSpan(idx, galleryProjects.length);
                  const isWideRow = spanClass === "md:col-span-12";
                  const isStarred = Boolean(starredMap[project.id]);

                  return (
                    <div
                      key={project.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedProject(project);
                        }
                      }}
                      className={`${spanClass} group liquid-glass-card rounded-[24px] p-3 flex flex-col ${
                        isWideRow ? "sm:flex-row sm:items-stretch" : ""
                      } gap-3.5 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 overflow-hidden`}
                    >
                      {/* Thumbnail */}
                      <div
                        className={`relative rounded-[18px] overflow-hidden bg-[#0e0e18] border border-white/10 shrink-0 ${
                          isWideRow
                            ? "h-44 sm:h-auto sm:w-[44%]"
                            : "h-44 w-full"
                        }`}
                      >
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16]/85 via-transparent to-black/20" />

                        <span className="absolute top-2.5 left-2.5 liquid-glass-pill px-2.5 py-0.5 rounded-full text-[9.5px] font-mono text-[#ffd1dc]">
                          {project.category}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => toggleStar(project.id, e)}
                          className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-mono flex! items-center gap-1 cursor-pointer ${
                            isStarred
                              ? "bg-amber-400/25 border border-amber-300/60 text-amber-200"
                              : "liquid-glass-pill text-slate-200"
                          }`}
                        >
                          <Star
                            className={`w-3 h-3 ${
                              isStarred ? "fill-amber-300 text-amber-300" : ""
                            }`}
                          />
                          <span>{project.stars + (isStarred ? 1 : 0)}</span>
                        </button>
                      </div>

                      {/* Bento Body */}
                      <div className="flex-1 flex flex-col justify-between gap-3 px-1 pb-1 min-w-0">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-white leading-tight group-hover:text-[#ffd1dc] transition-colors truncate">
                              {project.title}
                            </h3>
                            <span className="text-[10px] font-mono text-slate-400 shrink-0">
                              {project.version}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300/90 leading-relaxed line-clamp-2">
                            {project.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {project.tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${getTagBadgeColor(
                                  tag,
                                )}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[11px] font-mono text-[#ff9aa4] font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            <span>Inspect Details</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>

                          <div className="flex items-center gap-1.5">
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${project.title} GitHub`}
                              className="w-8 h-8 rounded-full liquid-glass-pill text-slate-300 hover:text-white flex items-center justify-center"
                            >
                              <Github className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={(e) =>
                                copyToClipboard(project.command, project.id, e)
                              }
                              aria-label="Copy clone command"
                              className="w-8 h-8 rounded-full liquid-glass-pill text-slate-300 hover:text-[#7dd3fc] flex! items-center justify-center cursor-pointer"
                            >
                              {copiedId === project.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Terminal className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Liquid Glass Slide-Over Case-Study Drawer (Locked neatly inside window bounds) */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="absolute inset-0 z-50 bg-black/48 backdrop-blur-sm flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[490px] h-full liquid-glass-drawer flex flex-col drawer-slide-in overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="shrink-0 px-5 py-3.5 border-b border-white/12 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#ff4d5a]/20 border border-[#ff5e6c]/40 text-[10px] font-mono font-bold text-[#ff9aa4]">
                  {selectedProject.status}
                </span>
                <span className="text-xs font-mono text-slate-400 truncate">
                  {selectedProject.version} · {selectedProject.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study drawer"
                className="w-8 h-8 rounded-full liquid-glass-pill text-slate-200 hover:text-white flex! items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Case Study Content */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
              {/* Preview Banner */}
              <div className="relative h-48 rounded-[20px] overflow-hidden border border-white/14 bg-[#0d0d16]">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  <h3 className="text-xl font-extrabold text-white tracking-tight drop-shadow">
                    {selectedProject.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-mono shrink-0">
                    <span className="liquid-glass-pill px-2 py-0.5 rounded-full text-amber-200 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                      {selectedProject.stars +
                        (starredMap[selectedProject.id] ? 1 : 0)}
                    </span>
                    <span className="liquid-glass-pill px-2 py-0.5 rounded-full text-slate-200 flex items-center gap-1">
                      <GitFork className="w-3 h-3 text-[#7dd3fc]" />
                      {selectedProject.forks}
                    </span>
                  </div>
                </div>
              </div>

              {/* Overview */}
              <p className="text-xs sm:text-sm text-slate-200/95 leading-relaxed">
                {selectedProject.longDescription}
              </p>

              {/* Tech Stack Tags */}
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono border ${getTagBadgeColor(
                      tag,
                    )}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* System Architecture */}
              <div className="liquid-glass-card rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#ff9aa4]">
                  <Cpu className="w-4 h-4 text-[#ff5e6c]" />
                  <span>Architecture</span>
                </div>
                <ul className="space-y-2">
                  {selectedProject.architecture.map((line) => (
                    <li
                      key={line}
                      className="text-xs text-slate-200 flex items-start gap-2"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#38bdf8] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Highlights */}
              <div className="liquid-glass-card rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7dd3fc]">
                  <Sparkles className="w-4 h-4 text-[#38bdf8]" />
                  <span>Key Highlights</span>
                </div>
                <ul className="space-y-2">
                  {selectedProject.features.map((feat) => (
                    <li
                      key={feat}
                      className="text-xs text-slate-200 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#ff6b78] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick Clone Command */}
              <div className="rounded-2xl bg-black/45 border border-white/12 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[10.5px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 text-[#7dd3fc]">
                    <Terminal className="w-3.5 h-3.5" /> Quick Clone
                  </span>
                  <button
                    type="button"
                    onClick={(e) =>
                      copyToClipboard(
                        selectedProject.command,
                        `drawer-${selectedProject.id}`,
                        e,
                      )
                    }
                    className="px-2.5 py-1 rounded-full bg-white/8 hover:bg-white/15 text-slate-200 flex! items-center gap-1 cursor-pointer"
                  >
                    {copiedId === `drawer-${selectedProject.id}` ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono text-slate-200 overflow-x-auto no-scrollbar whitespace-pre-wrap break-all">
                  <code>{selectedProject.command}</code>
                </pre>
              </div>
            </div>

            {/* Sticky Liquid Glass Drawer Footer */}
            <div className="shrink-0 px-5 py-3.5 border-t border-white/12 bg-black/25 flex items-center gap-2.5">
              <a
                href={selectedProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 rounded-full liquid-glass-pill text-white text-xs font-semibold flex items-center justify-center gap-2 hover:brightness-115 transition-all"
              >
                <Github className="w-4 h-4" />
                <span>Source Code</span>
              </a>
              {selectedProject.demo && selectedProject.demo !== "#" && (
                <a
                  href={selectedProject.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-full bg-gradient-to-r from-[#ff4d5a] to-[#e11d48] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,77,90,0.4)] hover:brightness-110 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default ProjectsContent;

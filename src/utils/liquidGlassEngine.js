import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Real optical Liquid Glass refraction shader:
// - Exact rounded-box SDF bevel normal
// - Physical Snell's Law refraction (GLSL refract) with per-channel RGB chromatic dispersion
// - Clear refractive curved glass rim transitioning smoothly into frosted optical diffusion interior
// - Pointer-reactive liquid lens & Fresnel grazing specular highlights
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uWallpaper;
  uniform vec2 uTexSize;
  uniform vec2 uViewport;
  uniform vec4 uRect;        // x, y (CSS top-left px), width, height
  uniform float uRadius;     // CSS border-radius px
  uniform vec2 uPointer;     // pointer position inside window (CSS px)
  uniform float uPointerActive;
  uniform float uTime;
  uniform float uActive;     // 1.0 focused window, 0.0 inactive

  // Exact CSS background-size: cover + background-position: center UV mapping
  vec2 toCoverUV(vec2 screenUV, vec2 vpSize, vec2 texSize) {
    float vpAspect = vpSize.x / max(1.0, vpSize.y);
    float texAspect = texSize.x / max(1.0, texSize.y);
    vec2 scale = vpAspect > texAspect
      ? vec2(1.0, texAspect / vpAspect)
      : vec2(vpAspect / texAspect, 1.0);
    return clamp((screenUV - 0.5) * scale + 0.5, vec2(0.002), vec2(0.998));
  }

  // Signed distance to rounded rectangle (negative inside, 0 on border)
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  // Gradient of rounded box SDF (points outward toward nearest bezel edge)
  vec2 sdRoundedBoxGrad(vec2 p, vec2 b, float r) {
    const float eps = 1.25;
    float dx = sdRoundedBox(p + vec2(eps, 0.0), b, r) - sdRoundedBox(p - vec2(eps, 0.0), b, r);
    float dy = sdRoundedBox(p + vec2(0.0, eps), b, r) - sdRoundedBox(p - vec2(0.0, eps), b, r);
    vec2 g = vec2(dx, dy);
    float len = length(g);
    return len > 1e-4 ? g / len : vec2(0.0);
  }

  // Smooth frosted glass diffusion sample (12-tap Vogel disk)
  vec3 sampleFrosted(vec2 baseScreenUV, vec2 refractOffset, float blurPx) {
    vec2 texel = blurPx / max(uViewport, vec2(1.0));
    vec3 acc = vec3(0.0);
    float totalW = 0.0;

    // Golden-angle Vogel spiral taps
    const float GOLDEN_ANGLE = 2.39996323;
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float rad = sqrt((fi + 0.5) / 12.0);
      float ang = fi * GOLDEN_ANGLE;
      vec2 tap = vec2(cos(ang), sin(ang)) * rad * texel;
      float w = 1.0 - 0.35 * rad;
      vec2 suv = clamp(baseScreenUV + refractOffset + tap, vec2(0.001), vec2(0.999));
      acc += texture2D(uWallpaper, toCoverUV(suv, uViewport, uTexSize)).rgb * w;
      totalW += w;
    }
    return acc / totalW;
  }

  void main() {
    // Local pixel coordinates inside window (origin at top-left, +Y down)
    vec2 localPx = vec2(vUv.x * uRect.z, (1.0 - vUv.y) * uRect.w);
    vec2 halfSize = uRect.zw * 0.5;
    vec2 p = localPx - halfSize;

    // Global screen pixel coordinates & normalized WebGL screen UV (origin bottom-left)
    vec2 screenPx = uRect.xy + localPx;
    vec2 screenUV = vec2(screenPx.x / uViewport.x, 1.0 - screenPx.y / uViewport.y);

    // Distance inward from nearest window border (0 at rim, positive inside)
    float radius = min(uRadius, min(halfSize.x, halfSize.y));
    float distIn = max(0.0, -sdRoundedBox(p, halfSize, radius));
    vec2 edgeDir = sdRoundedBoxGrad(p, halfSize, radius);

    // Thick convex curved glass bevel (38px optical lens profile along perimeter)
    float bevelW = 38.0;
    float tBevel = clamp(distIn / bevelW, 0.0, 1.0);
    // Curved meniscus slope: steepest right at the glass edge, flattening into the pane
    float rimSlope = pow(1.0 - tBevel, 1.85);

    // Subtle organic liquid glass undulation across the pane
    vec2 rippleUV = screenPx * 0.011;
    vec2 liquidWave = vec2(
      sin(rippleUV.y * 1.7 + uTime * 0.65) + 0.5 * cos(rippleUV.x * 1.3 - uTime * 0.45),
      cos(rippleUV.x * 1.6 - uTime * 0.55) + 0.5 * sin(rippleUV.y * 1.2 + uTime * 0.5)
    ) * 0.045;

    // Interactive cursor-reactive liquid lens bulge
    vec2 ptrDelta = localPx - uPointer;
    float ptrDist = length(ptrDelta);
    float ptrFalloff = exp(-(ptrDist * ptrDist) / 28000.0) * uPointerActive * uActive;
    vec2 ptrDir = ptrDist > 1.0 ? ptrDelta / ptrDist : vec2(0.0);
    vec2 ptrTilt = ptrDir * ptrFalloff * 0.24;

    // 3D curved glass surface normal (Note: invert Y for WebGL UV space)
    vec2 normalXY = edgeDir * rimSlope * 0.88 + liquidWave + ptrTilt;
    vec3 N = normalize(vec3(normalXY.x, -normalXY.y, 1.0));
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Real Snell's Law refraction with RGB chromatic dispersion (IOR R=1.44, G=1.50, B=1.56)
    vec3 refrR = refract(-V, N, 1.0 / 1.44);
    vec3 refrG = refract(-V, N, 1.0 / 1.50);
    vec3 refrB = refract(-V, N, 1.0 / 1.56);

    // Optical thickness scales displacement in screen UV space
    float slabStrength = mix(0.048, 0.016, smoothstep(0.0, 1.0, tBevel));
    vec2 offR = refrR.xy * slabStrength;
    vec2 offG = refrG.xy * slabStrength;
    vec2 offB = refrB.xy * slabStrength;

    // Crystal-clear refractive rim -> softly frosted readable interior
    float rimClear = smoothstep(0.0, 0.85, tBevel);
    float blurPx = mix(2.5, 22.0, rimClear);

    // Sample refracted RGB channels separately for true prismatic liquid-glass dispersion
    vec3 colFrosted = sampleFrosted(screenUV, offG, blurPx);
    float crispR = texture2D(uWallpaper, toCoverUV(clamp(screenUV + offR, 0.001, 0.999), uViewport, uTexSize)).r;
    float crispG = texture2D(uWallpaper, toCoverUV(clamp(screenUV + offG, 0.001, 0.999), uViewport, uTexSize)).g;
    float crispB = texture2D(uWallpaper, toCoverUV(clamp(screenUV + offB, 0.001, 0.999), uViewport, uTexSize)).b;
    vec3 colDispersed = vec3(crispR, crispG, crispB);

    // Blend sharp prismatic refraction right on the curved glass rim with frosted optical interior
    float dispersionMix = (1.0 - smoothstep(0.0, 0.62, tBevel)) * 0.88 + ptrFalloff * 0.25;
    vec3 refracted = mix(colFrosted, colDispersed, clamp(dispersionMix, 0.0, 0.92));

    // Boost chromatic richness slightly like thick optical glass
    float luma = dot(refracted, vec3(0.299, 0.587, 0.114));
    refracted = mix(vec3(luma), refracted, 1.28);

    // Obsidian Moe smoked-glass absorption tint (keeps window UI legible over any wallpaper)
    vec3 obsidianTint = vec3(0.075, 0.072, 0.125);
    float absorption = mix(0.24, 0.56, rimClear) * mix(1.08, 1.0, uActive);
    vec3 glassColor = mix(refracted, obsidianTint, absorption);

    // Controlled low-glare Fresnel reflection + subtle top-left rim sheen
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
    vec3 lightDir = normalize(vec3(-0.58, 0.72, 0.65));
    vec3 halfVec = normalize(lightDir + V);
    float spec = pow(max(dot(N, halfVec), 0.0), 36.0);

    // Subtle coral/cyan refractive rim tint without harsh white glare
    float rimMask = 1.0 - smoothstep(0.0, 16.0, distIn);
    float topLeftBias = clamp((-edgeDir.x - edgeDir.y) * 0.5 + 0.5, 0.0, 1.0);
    vec3 causticTint = mix(vec3(0.32, 0.78, 1.0), vec3(1.0, 0.48, 0.58), topLeftBias);

    glassColor += vec3(0.95, 0.92, 0.96) * (spec * 0.14 + fresnel * 0.09) * mix(0.55, 1.0, uActive);
    glassColor += causticTint * rimMask * (0.09 + 0.08 * fresnel) * mix(0.5, 1.0, uActive);

    // Very gentle pointer sheen (no hotspot glare)
    glassColor += vec3(1.0, 0.86, 0.90) * ptrFalloff * 0.03;

    // Subtle crisp glass edge hairline
    float edgeHairline = 1.0 - smoothstep(0.0, 1.8, distIn);
    glassColor += mix(vec3(0.55, 0.85, 1.0), vec3(1.0, 0.92, 0.95), topLeftBias) * edgeHairline * 0.10;

    gl_FragColor = vec4(glassColor, 0.93);
  }
`;

// Generates a crisp canvas texture matching Desktop.jsx's default Moe Crimson-Obsidian SVG wallpaper
function createMoeWallpaperTexture() {
  const w = 1440;
  const h = 900;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#16161f";
  ctx.fillRect(0, 0, w, h);

  // Top-right crimson anime wave
  const gradA = ctx.createLinearGradient(640, 0, 1440, 450);
  gradA.addColorStop(0, "#ff4757");
  gradA.addColorStop(1, "#cf1f3d");
  ctx.fillStyle = gradA;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.moveTo(640, -80);
  ctx.bezierCurveTo(760, 210, 1050, 180, 1240, 340);
  ctx.bezierCurveTo(1380, 455, 1450, 330, 1520, 160);
  ctx.lineTo(1520, -80);
  ctx.closePath();
  ctx.fill();

  // Bottom-left crimson anime wave
  const gradB = ctx.createLinearGradient(990, 410, 0, 900);
  gradB.addColorStop(0, "#ff5e6c");
  gradB.addColorStop(1, "#c41939");
  ctx.fillStyle = gradB;
  ctx.beginPath();
  ctx.moveTo(-80, 410);
  ctx.bezierCurveTo(140, 320, 270, 580, 440, 670);
  ctx.bezierCurveTo(610, 760, 700, 520, 880, 630);
  ctx.bezierCurveTo(1020, 715, 990, 940, 990, 960);
  ctx.lineTo(-80, 960);
  ctx.closePath();
  ctx.fill();

  // Subtle halftone dots matching .moe-halftone
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#ff4d5a";
  for (let y = 8; y < h; y += 16) {
    for (let x = 8; x < w; x += 16) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return { texture: tex, width: w, height: h };
}

class LiquidGlassEngine {
  constructor() {
    this.initialized = false;
    this.failed = false;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.material = null;
    this.textures = new Map();
    this.currentKey = null;
    this.listeners = new Set();
  }

  init() {
    if (this.initialized || this.failed) return !this.failed;
    try {
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(1);
      renderer.setSize(512, 384, false);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const moe = createMoeWallpaperTexture();
      this.textures.set("moe", moe);
      this.currentKey = "moe";

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        uniforms: {
          uWallpaper: { value: moe.texture },
          uTexSize: { value: new THREE.Vector2(moe.width, moe.height) },
          uViewport: { value: new THREE.Vector2(1440, 900) },
          uRect: { value: new THREE.Vector4(100, 100, 800, 560) },
          uRadius: { value: 20.0 },
          uPointer: { value: new THREE.Vector2(200, 120) },
          uPointerActive: { value: 0.0 },
          uTime: { value: 0.0 },
          uActive: { value: 1.0 },
        },
      });

      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(quad);

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.material = material;
      this.initialized = true;
      return true;
    } catch {
      this.failed = true;
      return false;
    }
  }

  onWallpaperLoaded(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  setWallpaper(wallpaper) {
    if (!this.init()) return;
    const key = wallpaper?.type === "moe" || !wallpaper?.url ? "moe" : wallpaper.url;
    if (key === this.currentKey && this.textures.has(key)) return;

    this.currentKey = key;
    if (this.textures.has(key)) {
      const entry = this.textures.get(key);
      this.material.uniforms.uWallpaper.value = entry.texture;
      this.material.uniforms.uTexSize.value.set(entry.width, entry.height);
      this.listeners.forEach((fn) => fn());
      return;
    }

    const loader = new THREE.TextureLoader();
    loader.load(key, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      const img = tex.image;
      const entry = {
        texture: tex,
        width: img?.naturalWidth || img?.width || 1920,
        height: img?.naturalHeight || img?.height || 1080,
      };
      this.textures.set(key, entry);
      if (this.currentKey === key && this.material) {
        this.material.uniforms.uWallpaper.value = entry.texture;
        this.material.uniforms.uTexSize.value.set(entry.width, entry.height);
        this.listeners.forEach((fn) => fn());
      }
    });
  }

  renderToCanvas(targetCanvas, params) {
    if (!this.init() || !targetCanvas) return false;

    const { x, y, w, h, radius, pointerX, pointerY, pointerActive, time, isActive } = params;
    if (w < 8 || h < 8) return false;

    // Render frosted refractive glass at 0.75x scale (capped at 960px) for silky 60fps across all 4 windows
    const scale = Math.min(0.75, 960 / Math.max(w, h));
    const rw = Math.max(32, Math.round(w * scale));
    const rh = Math.max(32, Math.round(h * scale));

    if (targetCanvas.width !== rw || targetCanvas.height !== rh) {
      targetCanvas.width = rw;
      targetCanvas.height = rh;
    }

    const glCanvas = this.renderer.domElement;
    if (glCanvas.width !== rw || glCanvas.height !== rh) {
      this.renderer.setSize(rw, rh, false);
    }

    const u = this.material.uniforms;
    u.uViewport.value.set(window.innerWidth, window.innerHeight);
    u.uRect.value.set(x, y, w, h);
    u.uRadius.value = radius;
    u.uPointer.value.set(pointerX, pointerY);
    u.uPointerActive.value = pointerActive;
    u.uTime.value = time;
    u.uActive.value = isActive ? 1.0 : 0.0;

    this.renderer.render(this.scene, this.camera);

    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return false;
    ctx.clearRect(0, 0, rw, rh);
    ctx.drawImage(glCanvas, 0, 0, rw, rh);
    return true;
  }
}

export const liquidGlassEngine = new LiquidGlassEngine();

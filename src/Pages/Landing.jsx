import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import Button from "../components/Button";
import PortalIDE from "../components/PortalIDE";
import Windows from "./Windows";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_IDLE_FRAMES = 24; // devhero.mp4 0.0s - 1.0s at 24fps (static camera)
const DESKTOP_SCROLL_FRAMES = 144; // frames 0001..0120 + 24 seamless monitor portal-zoom frames 0121..0144

const MOBILE_IDLE_FRAMES = 14; // mobile_webp50 frames 1..14 gentle desk bob
const MOBILE_TOTAL_FRAMES = 192;
const MOBILE_SCROLL_FRAMES = MOBILE_TOTAL_FRAMES - MOBILE_IDLE_FRAMES; // frames 15..192

const IDLE_FPS = 24;
const IDLE_FRAME_MS = 1000 / IDLE_FPS;

// 3x scroll speed multiplier for brisk, silky-smooth frame animation
const SCROLL_SPEED = 3;
const DESKTOP_RUNWAY_PX = Math.round(4200 / SCROLL_SPEED); // 1400px across 144 frames
const MOBILE_RUNWAY_PX = Math.round(2200 / SCROLL_SPEED); // 733px

// Second-order damped spring tuned for buttery elastic glide at 3x scroll speed (zeta ≈ 0.72)
const SPRING_STIFFNESS = 22;
const SPRING_DAMPING = 6.8;
const FINISH_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS);
const MAX_PHYSICS_STEP = 1 / 120;

const getPingPongIndex = (step, count) => {
  const cycle = (count - 1) * 2;
  const mod = ((step % cycle) + cycle) % cycle;
  return mod < count ? mod : cycle - mod;
};

const decodeBlob = async (blob) => {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(blob);
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
};

const closeFrame = (frame) => {
  if (frame && typeof frame.close === "function") {
    frame.close();
  }
};

const Landing = ({ onReady, onProgress }) => {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const onReadyRef = useRef(onReady);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onReadyRef.current = onReady;
    onProgressRef.current = onProgress;
  }, [onReady, onProgress]);

  const [button, setButton] = useState(false);
  const [boot, setBoot] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(
    typeof window !== "undefined" ? window.innerWidth < 1024 : false,
  );

  useEffect(() => {
    window.scrollTo(0, 0);

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (!scrollLocked && !boot) return undefined;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [scrollLocked, boot]);

  useEffect(() => {
    const checkBreakpoint = () => {
      const isMobile = window.innerWidth < 1024;
      if (isMobile !== isMobileOrTablet) {
        setIsMobileOrTablet(isMobile);
      }
    };
    window.addEventListener("resize", checkBreakpoint);
    return () => window.removeEventListener("resize", checkBreakpoint);
  }, [isMobileOrTablet]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: false });
    const controller = new AbortController();
    const { signal } = controller;

    // Mobile-aware memory & network budgets (prevents Safari/mobile GPU OOM while staying 60fps)
    const idleCount = isMobileOrTablet ? MOBILE_IDLE_FRAMES : DESKTOP_IDLE_FRAMES;
    const pingPongCycle = (idleCount - 1) * 2;
    const scrollTotal = isMobileOrTablet
      ? MOBILE_SCROLL_FRAMES
      : DESKTOP_SCROLL_FRAMES;
    const windowBehind = isMobileOrTablet ? 10 : 18;
    const windowAhead = isMobileOrTablet ? 22 : 38;
    const initialReadyScroll = isMobileOrTablet ? 24 : 36;
    const evictMargin = 4;
    const fetchConcurrency = isMobileOrTablet ? 4 : 6;

    const getIdleSrc = (idx) =>
      isMobileOrTablet
        ? `/frames/mobile_webp50/frame_${(idx + 1).toString().padStart(4, "0")}.webp`
        : `/frames/hero/idle/frame_${(idx + 1).toString().padStart(4, "0")}.webp`;

    const getScrollSrc = (idx) =>
      isMobileOrTablet
        ? `/frames/mobile_webp50/frame_${(MOBILE_IDLE_FRAMES + idx + 1)
          .toString()
          .padStart(4, "0")}.webp`
        : `/frames/hero/scroll/frame_${(idx + 1).toString().padStart(4, "0")}.webp`;

    let disposed = false;
    let completed = false;
    let mode = "idle";

    let canvasWidth = 0;
    let canvasHeight = 0;
    let lastDrawnBitmap = null;

    // Idle loop state (ping-pong before user scrolls)
    const idleBitmaps = new Array(idleCount).fill(null);
    let idleRafId = null;
    let idleLastTime = 0;
    let idleAccumulator = 0;
    let idleStep = 0;

    // Scroll sequence state (Blob cache + sliding GPU-ready ImageBitmap window)
    const scrollBlobs = new Array(scrollTotal).fill(null);
    const scrollFetchPromises = new Map();
    const scrollBitmaps = new Map();
    const scrollDecodePromises = new Map();
    let currentScrollIdx = 0;

    // Elastic spring-damper physics state for scroll momentum
    let targetFrame = 0;
    let springPos = 0;
    let springVel = 0;
    let scrollProgress = 0;
    let springRunning = false;
    let finishTriggered = false;

    const drawBitmap = (bmp, force = false) => {
      if (!bmp || disposed || canvasWidth === 0 || canvasHeight === 0) return;
      if (!force && lastDrawnBitmap === bmp) return;

      const bmpWidth = bmp.width || bmp.naturalWidth;
      const bmpHeight = bmp.height || bmp.naturalHeight;
      if (!bmpWidth || !bmpHeight) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const scale = Math.max(canvasWidth / bmpWidth, canvasHeight / bmpHeight);
      const drawW = bmpWidth * scale;
      const drawH = bmpHeight * scale;
      const x = (canvasWidth - drawW) / 2;
      const y = (canvasHeight - drawH) / 2;

      ctx.drawImage(bmp, x, y, drawW, drawH);
      lastDrawnBitmap = bmp;
    };

    const fetchScrollBlob = (idx) => {
      if (scrollBlobs[idx]) return Promise.resolve(scrollBlobs[idx]);
      if (scrollFetchPromises.has(idx)) return scrollFetchPromises.get(idx);

      const promise = fetch(getScrollSrc(idx), { signal })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => {
          if (!disposed) scrollBlobs[idx] = blob;
          return blob;
        })
        .catch(() => null)
        .finally(() => {
          scrollFetchPromises.delete(idx);
        });

      scrollFetchPromises.set(idx, promise);
      return promise;
    };

    const ensureScrollBitmap = (idx) => {
      if (idx < 0 || idx >= scrollTotal || disposed) return Promise.resolve(null);
      if (scrollBitmaps.has(idx)) return Promise.resolve(scrollBitmaps.get(idx));
      if (scrollDecodePromises.has(idx)) return scrollDecodePromises.get(idx);

      const promise = fetchScrollBlob(idx)
        .then((blob) => {
          if (!blob || disposed) return null;
          return decodeBlob(blob);
        })
        .then((bmp) => {
          if (!bmp) return null;
          if (disposed) {
            closeFrame(bmp);
            return null;
          }
          scrollBitmaps.set(idx, bmp);
          return bmp;
        })
        .catch(() => null)
        .finally(() => {
          scrollDecodePromises.delete(idx);
        });

      scrollDecodePromises.set(idx, promise);
      return promise;
    };

    const findNearestScrollBitmap = (targetIdx) => {
      if (scrollBitmaps.has(targetIdx)) return scrollBitmaps.get(targetIdx);
      for (let d = 1; d <= 16; d++) {
        if (scrollBitmaps.has(targetIdx - d)) return scrollBitmaps.get(targetIdx - d);
        if (scrollBitmaps.has(targetIdx + d)) return scrollBitmaps.get(targetIdx + d);
      }
      return null;
    };

    const updateScrollWindow = (centerIdx) => {
      const minKeep = Math.max(0, centerIdx - windowBehind - evictMargin);
      const maxKeep = Math.min(scrollTotal - 1, centerIdx + windowAhead + evictMargin);

      for (const [idx, bmp] of scrollBitmaps.entries()) {
        if (idx < minKeep || idx > maxKeep) {
          closeFrame(bmp);
          scrollBitmaps.delete(idx);
        }
      }

      const maxDecode = Math.min(scrollTotal - 1, centerIdx + windowAhead);
      const minDecode = Math.max(0, centerIdx - windowBehind);

      ensureScrollBitmap(centerIdx);
      for (let i = centerIdx + 1; i <= maxDecode; i++) {
        if (scrollBlobs[i] && !scrollBitmaps.has(i)) {
          ensureScrollBitmap(i);
        }
      }
      for (let i = centerIdx - 1; i >= minDecode; i--) {
        if (scrollBlobs[i] && !scrollBitmaps.has(i)) {
          ensureScrollBitmap(i);
        }
      }
    };

    const renderScrollFrame = (idx, force = false) => {
      const clamped = Math.max(0, Math.min(scrollTotal - 1, idx));
      currentScrollIdx = clamped;

      const exact = scrollBitmaps.get(clamped);
      if (exact) {
        drawBitmap(exact, force);
      } else {
        const fallback = findNearestScrollBitmap(clamped);
        if (fallback) drawBitmap(fallback, force);

        ensureScrollBitmap(clamped).then((bmp) => {
          if (bmp && !disposed && mode === "scroll" && currentScrollIdx === clamped) {
            drawBitmap(bmp, true);
          }
        });
      }

      updateScrollWindow(clamped);
    };

    const stopIdleLoop = () => {
      if (idleRafId !== null) {
        cancelAnimationFrame(idleRafId);
        idleRafId = null;
      }
    };

    const tickIdle = (now) => {
      if (disposed || mode !== "idle" || completed) {
        idleRafId = null;
        return;
      }

      if (idleLastTime === 0) {
        idleLastTime = now;
      } else {
        const delta = Math.min(now - idleLastTime, 100);
        idleLastTime = now;
        idleAccumulator += delta;

        if (idleAccumulator >= IDLE_FRAME_MS) {
          const steps = Math.floor(idleAccumulator / IDLE_FRAME_MS);
          idleAccumulator -= steps * IDLE_FRAME_MS;
          idleStep = (idleStep + steps) % pingPongCycle;
        }
      }

      const frameIdx = getPingPongIndex(idleStep, idleCount);
      const bmp = idleBitmaps[frameIdx] || idleBitmaps[0];
      if (bmp) drawBitmap(bmp);

      idleRafId = requestAnimationFrame(tickIdle);
    };

    const startIdleLoop = (startStep = 0) => {
      if (completed || disposed) return;
      mode = "idle";
      idleStep = startStep;
      idleLastTime = 0;
      idleAccumulator = 0;
      stopIdleLoop();
      idleRafId = requestAnimationFrame(tickIdle);
    };

    const setCanvasSize = () => {
      // Cap mobile DPR at 2 to prevent 9x pixel fillrate on 3x phones
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = isMobileOrTablet ? Math.min(rawDpr, 2) : rawDpr;
      const rect = canvas.getBoundingClientRect();

      canvasWidth = rect.width;
      canvasHeight = rect.height;

      canvas.width = Math.round(canvasWidth * dpr);
      canvas.height = Math.round(canvasHeight * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (mode === "idle") {
        const bmp =
          idleBitmaps[getPingPongIndex(idleStep, idleCount)] || idleBitmaps[0];
        if (bmp) drawBitmap(bmp, true);
      } else {
        renderScrollFrame(currentScrollIdx, true);
      }
    };

    const prefetchScrollFrames = async (startFrom = 0) => {
      let nextIdx = startFrom;
      const worker = async () => {
        while (!disposed && nextIdx < scrollTotal) {
          const idx = nextIdx++;
          const blob = await fetchScrollBlob(idx);
          if (disposed || !blob) continue;

          if (
            idx >= currentScrollIdx - windowBehind &&
            idx <= currentScrollIdx + windowAhead
          ) {
            const bmp = await ensureScrollBitmap(idx);
            if (bmp && !disposed && mode === "scroll" && idx === currentScrollIdx) {
              drawBitmap(bmp, true);
            }
          }
        }
      };

      const workers = Array.from({ length: fetchConcurrency }, () => worker());
      await Promise.all(workers);
    };

    const waitTwoFrames = () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

    const bootstrapFrames = async () => {
      const initialScrollCount = Math.min(initialReadyScroll, scrollTotal);
      const totalUnits = Math.max(1, idleCount + initialScrollCount);
      let loadedUnits = 0;
      const reportStep = () => {
        loadedUnits += 1;
        if (!disposed) {
          onProgressRef.current?.(Math.min(1, loadedUnits / totalUnits));
        }
      };

      try {
        const loadIdleFrame = async (idx) => {
          try {
            const res = await fetch(getIdleSrc(idx), { signal });
            if (!res.ok || disposed) return;
            const blob = await res.blob();
            if (disposed) return;
            const bmp = await decodeBlob(blob);
            if (disposed) {
              closeFrame(bmp);
              return;
            }
            idleBitmaps[idx] = bmp;
            if (idx === 0 && mode === "idle") {
              drawBitmap(bmp, true);
            }
          } catch {
            // Aborted on unmount
          } finally {
            reportStep();
          }
        };

        await loadIdleFrame(0);
        if (disposed) return;

        startIdleLoop(0);

        let idleNext = 1;
        const idleWorkers = Array.from({ length: fetchConcurrency }, async () => {
          while (!disposed && idleNext < idleCount) {
            await loadIdleFrame(idleNext++);
          }
        });
        await Promise.all(idleWorkers);
        if (disposed) return;

        let scrollNext = 0;
        const scrollWarmWorkers = Array.from(
          { length: fetchConcurrency },
          async () => {
            while (!disposed && scrollNext < initialScrollCount) {
              await ensureScrollBitmap(scrollNext++);
              reportStep();
            }
          },
        );
        await Promise.all(scrollWarmWorkers);

        if (!disposed) {
          await waitTwoFrames();
        }
      } finally {
        if (!disposed) {
          onProgressRef.current?.(1);
          onReadyRef.current?.();
        }
      }

      if (!disposed) {
        prefetchScrollFrames(initialScrollCount);
      }
    };

    const stopSpring = () => {
      if (springRunning) {
        gsap.ticker.remove(tickSpring);
        springRunning = false;
      }
    };

    const tickSpring = (_time, deltaTime) => {
      if (disposed || mode !== "scroll") {
        stopSpring();
        return;
      }

      let remaining = Math.min(deltaTime / 1000, 0.05);
      const damping = completed ? FINISH_DAMPING : SPRING_DAMPING;
      const maxFrame = scrollTotal - 1;

      while (remaining > 0) {
        const dt = Math.min(remaining, MAX_PHYSICS_STEP);
        const acc =
          SPRING_STIFFNESS * (targetFrame - springPos) - damping * springVel;
        springVel += acc * dt;
        springPos += springVel * dt;

        if (springPos < 0) {
          springPos = 0;
          if (springVel < 0) springVel = 0;
        } else if (springPos > maxFrame) {
          springPos = maxFrame;
          if (springVel > 0) springVel = 0;
        }
        remaining -= dt;
      }

      renderScrollFrame(Math.round(springPos));

      if (
        !completed &&
        scrollProgress === 0 &&
        springPos <= 0.15 &&
        Math.abs(springVel) < 0.35
      ) {
        springPos = 0;
        springVel = 0;
        stopSpring();
        startIdleLoop(idleCount - 1);
        return;
      }

      if (
        completed &&
        !finishTriggered &&
        maxFrame - springPos <= 0.2 &&
        Math.abs(springVel) < 0.4
      ) {
        finishTriggered = true;
        springPos = maxFrame;
        springVel = 0;
        renderScrollFrame(maxFrame, true);
        stopSpring();
        setButton(true);
        setScrollLocked(true);
        window.scrollTo(0, 0);
        return;
      }

      if (
        !completed &&
        Math.abs(targetFrame - springPos) < 0.04 &&
        Math.abs(springVel) < 0.08
      ) {
        springPos = targetFrame;
        springVel = 0;
        renderScrollFrame(Math.round(springPos));
        stopSpring();
      }
    };

    const startSpring = () => {
      if (!springRunning && !disposed) {
        springRunning = true;
        gsap.ticker.add(tickSpring);
      }
    };

    setCanvasSize();
    window.addEventListener("resize", setCanvasSize);
    window.visualViewport?.addEventListener("resize", setCanvasSize);

    let resizeObserver = null;
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(() => setCanvasSize());
      resizeObserver.observe(canvas);
    }

    const completeScrollSequence = (st) => {
      if (completed) return;
      completed = true;
      mode = "scroll";
      stopIdleLoop();
      st?.disable();

      scrollProgress = 1;
      targetFrame = scrollTotal - 1;
      startSpring();
    };

    // Pin-free exact scroll runway: zero GSAP pin-spacer bloat and zero white space below canvas
    const scrollTriggerInstance = ScrollTrigger.create({
      trigger: wrapper,
      start: "top top",
      end: "bottom bottom",

      onUpdate: (self) => {
        if (completed) return;

        scrollProgress = self.progress;
        targetFrame = scrollProgress * (scrollTotal - 1);

        if (scrollProgress > 0.01) {
          setHasScrolled(true);
        }

        if (scrollProgress > 0 && mode === "idle") {
          mode = "scroll";
          stopIdleLoop();
          renderScrollFrame(Math.round(springPos), true);
        }

        if (mode === "scroll") {
          startSpring();
        }

        // Handle subpixel mobile scroll ceilings cleanly at the exact end of the runway
        if (scrollProgress >= 0.992) {
          completeScrollSequence(self);
        }
      },

      onLeave: (self) => {
        completeScrollSequence(self);
      },
    });

    bootstrapFrames();

    return () => {
      disposed = true;
      stopIdleLoop();
      stopSpring();
      controller.abort();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", setCanvasSize);
      window.visualViewport?.removeEventListener("resize", setCanvasSize);

      scrollTriggerInstance.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());

      for (let i = 0; i < idleBitmaps.length; i++) {
        closeFrame(idleBitmaps[i]);
        idleBitmaps[i] = null;
      }
      for (const bmp of scrollBitmaps.values()) {
        closeFrame(bmp);
      }
      scrollBitmaps.clear();
      scrollBlobs.fill(null);
    };
  }, [isMobileOrTablet]);

  // Once the final frame is locked, keep document height strictly 100dvh with zero extra scroll space
  const runwayStyle = scrollLocked
    ? undefined
    : {
      height: isMobileOrTablet
        ? `calc(100dvh + ${MOBILE_RUNWAY_PX}px)`
        : `calc(100vh + ${DESKTOP_RUNWAY_PX}px)`,
    };

  return (
    <div
      ref={wrapperRef}
      style={runwayStyle}
      className={`relative w-full bg-[#0b0b12] touch-pan-y ${scrollLocked ? "h-[100dvh] overflow-hidden" : ""
        }`}
    >
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full block bg-[#0b0b12]"
      />

      {/* Subtle Scroll / Swipe prompt while in idle loop before first scroll */}
      <div
        className={`fixed bottom-7 left-1/2 -translate-x-1/2 z-[40] pointer-events-none transition-all duration-500 ${!hasScrolled && !boot
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3"
          }`}
      >
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#15151f]/80 backdrop-blur-xl border border-[#ff4d5a]/35 text-[#ffd6de] font-mono text-[11px] tracking-wider shadow-lg">
          <span>{isMobileOrTablet ? "Swipe up to explore" : "Scroll to explore"}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#ff5e6c] animate-bounce" />
        </div>
      </div>

      {/* Desktop: Crisp VS Code IDE with embedded Code Runner materializes seamlessly inside the monitor */}
      {!isMobileOrTablet && (
        <PortalIDE show={button && !boot} onRun={() => setBoot(true)} />
      )}

      {/* Mobile: Floating 3D crater Tap-to-Execute button inside the smartphone screen */}
      {isMobileOrTablet && (
        <Button
          onClick={() => setBoot(true)}
          show={button && !boot}
          isMobile
        />
      )}

      {boot && <Windows show={boot} />}
    </div>
  );
};

export default Landing;

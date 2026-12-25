import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Button from "../components/Button";
import Windows from "./Windows";

gsap.registerPlugin(ScrollTrigger);

const IDLE_FRAME_COUNT = 24; // devhero.mp4 0.0s - 1.0s at 24fps
const IDLE_FPS = 24;
const IDLE_FRAME_MS = 1000 / IDLE_FPS;
const PING_PONG_CYCLE = (IDLE_FRAME_COUNT - 1) * 2; // 0..23..1 (no duplicate endpoints)

const DESKTOP_SCROLL_FRAMES = 120; // devhero.mp4 1.0s - 6.0s
const MOBILE_SCROLL_FRAMES = 192; // mobile_webp50

const WINDOW_BEHIND = 14;
const WINDOW_AHEAD = 26;
const INITIAL_READY_SCROLL_FRAMES = 24;
const EVICT_MARGIN = 4;
const FETCH_CONCURRENCY = 6;

// Second-order damped spring for subtle elastic scroll momentum (zeta ≈ 0.67):
// noticeable smooth glide + soft elastic settle when scrolling stops, without feeling floaty.
const SPRING_STIFFNESS = 30;
const SPRING_DAMPING = 7.4;
const FINISH_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS); // critically damped landing at final frame
const MAX_PHYSICS_STEP = 1 / 120;

const getPingPongIndex = (step) => {
  const mod = ((step % PING_PONG_CYCLE) + PING_PONG_CYCLE) % PING_PONG_CYCLE;
  return mod < IDLE_FRAME_COUNT ? mod : PING_PONG_CYCLE - mod;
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

const Landing = ({ onReady }) => {
  const canvasRef = useRef(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const [button, setButton] = useState(false);
  const [boot, setBoot] = useState(false);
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
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: false });
    const controller = new AbortController();
    const { signal } = controller;

    const hasIdleLoop = !isMobileOrTablet;
    const scrollTotal = isMobileOrTablet
      ? MOBILE_SCROLL_FRAMES
      : DESKTOP_SCROLL_FRAMES;

    const getIdleSrc = (idx) =>
      `/frames/hero/idle/frame_${(idx + 1).toString().padStart(4, "0")}.webp`;

    const getScrollSrc = (idx) =>
      isMobileOrTablet
        ? `/frames/mobile_webp50/frame_${(idx + 1).toString().padStart(4, "0")}.webp`
        : `/frames/hero/scroll/frame_${(idx + 1).toString().padStart(4, "0")}.webp`;

    let disposed = false;
    let completed = false;
    let mode = hasIdleLoop ? "idle" : "scroll";

    let canvasWidth = 0;
    let canvasHeight = 0;
    let lastDrawnBitmap = null;

    // Idle loop state (desktop 0s-1s ping-pong)
    const idleBitmaps = new Array(IDLE_FRAME_COUNT).fill(null);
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
      for (let d = 1; d <= 20; d++) {
        if (scrollBitmaps.has(targetIdx - d)) return scrollBitmaps.get(targetIdx - d);
        if (scrollBitmaps.has(targetIdx + d)) return scrollBitmaps.get(targetIdx + d);
      }
      return null;
    };

    const updateScrollWindow = (centerIdx) => {
      const minKeep = Math.max(0, centerIdx - WINDOW_BEHIND - EVICT_MARGIN);
      const maxKeep = Math.min(scrollTotal - 1, centerIdx + WINDOW_AHEAD + EVICT_MARGIN);

      for (const [idx, bmp] of scrollBitmaps.entries()) {
        if (idx < minKeep || idx > maxKeep) {
          closeFrame(bmp);
          scrollBitmaps.delete(idx);
        }
      }

      const maxDecode = Math.min(scrollTotal - 1, centerIdx + WINDOW_AHEAD);
      const minDecode = Math.max(0, centerIdx - WINDOW_BEHIND);

      // Prioritize current frame, then forward frames, then backward frames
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
          idleStep = (idleStep + steps) % PING_PONG_CYCLE;
        }
      }

      const frameIdx = getPingPongIndex(idleStep);
      const bmp = idleBitmaps[frameIdx] || idleBitmaps[0];
      if (bmp) drawBitmap(bmp);

      idleRafId = requestAnimationFrame(tickIdle);
    };

    const startIdleLoop = (startStep = 0) => {
      if (!hasIdleLoop || completed || disposed) return;
      mode = "idle";
      idleStep = startStep;
      idleLastTime = 0;
      idleAccumulator = 0;
      stopIdleLoop();
      idleRafId = requestAnimationFrame(tickIdle);
    };

    const setCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      canvasWidth = rect.width;
      canvasHeight = rect.height;

      canvas.width = Math.round(canvasWidth * dpr);
      canvas.height = Math.round(canvasHeight * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (mode === "idle") {
        const bmp = idleBitmaps[getPingPongIndex(idleStep)] || idleBitmaps[0];
        if (bmp) drawBitmap(bmp, true);
      } else {
        renderScrollFrame(currentScrollIdx, true);
      }
    };

    // Background prefetch pipeline for remaining scroll frames (bounded concurrency)
    const prefetchScrollFrames = async (startFrom = 0) => {
      let nextIdx = startFrom;
      const worker = async () => {
        while (!disposed && nextIdx < scrollTotal) {
          const idx = nextIdx++;
          const blob = await fetchScrollBlob(idx);
          if (disposed || !blob) continue;

          // Keep the active sliding window pre-decoded off the main thread
          if (
            idx >= currentScrollIdx - WINDOW_BEHIND &&
            idx <= currentScrollIdx + WINDOW_AHEAD
          ) {
            const bmp = await ensureScrollBitmap(idx);
            if (bmp && !disposed && mode === "scroll" && idx === currentScrollIdx) {
              drawBitmap(bmp, true);
            }
          }
        }
      };

      const workers = Array.from({ length: FETCH_CONCURRENCY }, () => worker());
      await Promise.all(workers);
    };

    const waitTwoFrames = () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

    // Priority boot loader: paint frame 0 immediately, decode idle loop + initial scroll buffer,
    // then signal onReady so PrimaryLoading syncs its reveal with real canvas readiness.
    const bootstrapFrames = async () => {
      const initialScrollCount = Math.min(INITIAL_READY_SCROLL_FRAMES, scrollTotal);
      try {
        if (hasIdleLoop) {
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
            }
          };

          // Load frame 0 first for instant first paint, then remaining idle frames in parallel
          await loadIdleFrame(0);
          if (disposed) return;

          startIdleLoop(0);

          let idleNext = 1;
          const idleWorkers = Array.from({ length: FETCH_CONCURRENCY }, async () => {
            while (!disposed && idleNext < IDLE_FRAME_COUNT) {
              await loadIdleFrame(idleNext++);
            }
          });
          await Promise.all(idleWorkers);
          if (disposed) return;

          // Pre-decode the first 24 scroll frames so the very first scroll is 100% instant
          let scrollNext = 0;
          const scrollWarmWorkers = Array.from(
            { length: FETCH_CONCURRENCY },
            async () => {
              while (!disposed && scrollNext < initialScrollCount) {
                await ensureScrollBitmap(scrollNext++);
              }
            },
          );
          await Promise.all(scrollWarmWorkers);
        } else {
          // Mobile: load and paint scroll frame 0 immediately, then warm initial scroll buffer
          const firstBmp = await ensureScrollBitmap(0);
          if (firstBmp && !disposed) {
            drawBitmap(firstBmp, true);
          }
          let scrollNext = 1;
          const scrollWarmWorkers = Array.from(
            { length: FETCH_CONCURRENCY },
            async () => {
              while (!disposed && scrollNext < initialScrollCount) {
                await ensureScrollBitmap(scrollNext++);
              }
            },
          );
          await Promise.all(scrollWarmWorkers);
        }

        if (!disposed) {
          await waitTwoFrames();
        }
      } finally {
        if (!disposed) {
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

      // Clamp delta to avoid huge jumps after tab switches, and sub-step for refresh-rate independence
      let remaining = Math.min(deltaTime / 1000, 0.05);
      const damping = completed ? FINISH_DAMPING : SPRING_DAMPING;
      const maxFrame = scrollTotal - 1;

      while (remaining > 0) {
        const dt = Math.min(remaining, MAX_PHYSICS_STEP);
        const acc = SPRING_STIFFNESS * (targetFrame - springPos) - damping * springVel;
        springVel += acc * dt;
        springPos += springVel * dt;

        // Soft boundary clamping so spring never exceeds valid frame bounds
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

      // Hand back to idle loop once momentum glides cleanly to frame 0 at top of page
      if (
        hasIdleLoop &&
        !completed &&
        scrollProgress === 0 &&
        springPos <= 0.15 &&
        Math.abs(springVel) < 0.35
      ) {
        springPos = 0;
        springVel = 0;
        stopSpring();
        startIdleLoop(IDLE_FRAME_COUNT - 1);
        return;
      }

      // Reveal boot button once final momentum eases onto the last frame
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
        return;
      }

      // Rest at 0% CPU once settled onto targetFrame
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

    const scrollTriggerInstance = ScrollTrigger.create({
      trigger: canvas,
      start: "top top",
      end: "+=4000",
      pin: true,

      onUpdate: (self) => {
        if (completed) return;

        scrollProgress = self.progress;
        targetFrame = scrollProgress * (scrollTotal - 1);

        if (hasIdleLoop && scrollProgress > 0 && mode === "idle") {
          mode = "scroll";
          stopIdleLoop();
          renderScrollFrame(Math.round(springPos), true);
        }

        if (mode === "scroll") {
          startSpring();
        }
      },

      onLeave: (self) => {
        if (completed) return;
        completed = true;
        mode = "scroll";
        stopIdleLoop();
        self.disable();

        scrollProgress = 1;
        targetFrame = scrollTotal - 1;
        startSpring();
      },
    });

    bootstrapFrames();

    return () => {
      disposed = true;
      stopIdleLoop();
      stopSpring();
      controller.abort();
      window.removeEventListener("resize", setCanvasSize);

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

  return (
    <div className="h-[400vh] relative">
      <canvas ref={canvasRef} className="sticky top-0 w-full h-screen" />

      <Button
        onClick={() => setBoot(true)}
        show={button && !boot}
        isMobile={isMobileOrTablet}
      />

      {boot && <Windows show={boot} />}
    </div>
  );
};

export default Landing;

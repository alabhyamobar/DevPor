import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Landing from "../Pages/Landing";

// Continuous single-stroke monoline cursive path: "——— Alabhya ———" (viewBox 0 0 1000 360)
const ALABHYA_PATH =
  "M 65 210 L 212 210 C 236 210, 249 198, 262 176 C 275 150, 288 108, 296 94 C 300 88, 304 92, 306 104 C 310 140, 313 180, 316 207 C 317 212, 310 202, 297 186 C 285 172, 269 168, 266 173 C 264 178, 296 176, 328 170 C 348 166, 362 154, 376 132 C 386 116, 394 96, 387 92 C 380 88, 371 110, 367 154 C 364 186, 368 210, 386 210 C 399 210, 410 198, 420 180 C 428 166, 446 160, 456 168 C 446 160, 424 166, 418 186 C 413 203, 424 212, 438 209 C 450 206, 458 190, 462 170 C 458 192, 458 210, 474 210 C 488 210, 502 190, 516 148 C 526 120, 534 96, 526 92 C 519 88, 510 114, 506 158 C 503 188, 505 210, 525 210 C 543 210, 555 196, 555 178 C 555 164, 543 159, 535 167 C 530 173, 535 182, 551 182 C 570 182, 585 166, 598 134 C 608 112, 614 95, 607 92 C 600 89, 592 114, 588 158 C 585 188, 584 204, 584 209 C 589 188, 602 163, 618 163 C 632 163, 630 186, 630 200 C 630 210, 640 212, 651 204 C 659 198, 667 182, 673 166 C 669 188, 671 210, 687 210 C 701 210, 711 192, 717 166 C 713 206, 709 256, 699 282 C 693 294, 679 292, 679 276 C 679 252, 703 224, 735 196 C 747 184, 761 162, 777 166 C 763 160, 743 170, 739 190 C 736 206, 747 212, 761 208 C 773 204, 779 188, 783 170 C 779 192, 781 206, 795 206 C 805 206, 812 192, 824 192 L 935 192";

const BAR_X1 = 270;
const BAR_X2 = 730;
const BAR_LEN = BAR_X2 - BAR_X1;

const PrimaryLoading = () => {
  const [overlayDone, setOverlayDone] = useState(false);

  const bgRef = useRef(null);
  const pathRef = useRef(null);
  const highlightPathRef = useRef(null);
  const progressGroupRef = useRef(null);
  const progressClipRectRef = useRef(null);
  const progressLabelRef = useRef(null);

  const landingReadyRef = useRef(false);
  const frameProgressRef = useRef(0);
  const displayedProgressRef = useRef({ value: 0 });
  const progressTweenRef = useRef(null);
  const windowLoadedRef = useRef(
    typeof document !== "undefined" && document.readyState === "complete",
  );
  const fontsReadyRef = useRef(false);
  const forceReadyRef = useRef(false);

  const activeTlRef = useRef(null);
  const phaseRef = useRef("idle"); // "draw" | "unwind" | "exiting"
  const bgFadeStartedRef = useRef(false);

  const isSiteFullyLoaded = () =>
    forceReadyRef.current ||
    (landingReadyRef.current && windowLoadedRef.current && fontsReadyRef.current);

  const updateProgressBar = useCallback(() => {
    const rawTarget = forceReadyRef.current
      ? 1
      : frameProgressRef.current * 0.8 +
        (windowLoadedRef.current ? 0.1 : 0) +
        (fontsReadyRef.current ? 0.1 : 0);
    const target = Math.max(displayedProgressRef.current.value, Math.min(1, rawTarget));

    progressTweenRef.current?.kill();
    progressTweenRef.current = gsap.to(displayedProgressRef.current, {
      value: target,
      duration: 0.35,
      ease: "power2.out",
      onUpdate: () => {
        const v = displayedProgressRef.current.value;
        if (progressClipRectRef.current) {
          progressClipRectRef.current.setAttribute(
            "width",
            `${(BAR_LEN * v).toFixed(2)}`,
          );
        }
        if (progressLabelRef.current) {
          progressLabelRef.current.textContent = `${Math.round(v * 100)}%`;
        }
      },
    });
  }, []);

  const triggerEarlyBgFadeIfUnwinding = useCallback(() => {
    if (
      !isSiteFullyLoaded() ||
      phaseRef.current !== "unwind" ||
      bgFadeStartedRef.current
    ) {
      return;
    }

    const tl = activeTlRef.current;
    if (tl && tl.progress() < 0.35 && bgRef.current) {
      bgFadeStartedRef.current = true;
      phaseRef.current = "exiting";
      gsap.to([bgRef.current, progressGroupRef.current].filter(Boolean), {
        opacity: 0,
        duration: 0.65,
        ease: "power2.inOut",
      });
    }
  }, []);

  const handleLandingProgress = useCallback(
    (ratio) => {
      frameProgressRef.current = Math.max(frameProgressRef.current, ratio);
      updateProgressBar();
    },
    [updateProgressBar],
  );

  const handleLandingReady = useCallback(() => {
    frameProgressRef.current = 1;
    landingReadyRef.current = true;
    updateProgressBar();
    triggerEarlyBgFadeIfUnwinding();
  }, [triggerEarlyBgFadeIfUnwinding, updateProgressBar]);

  // Synchronize with real browser readiness: window load + web fonts + safety ceiling
  useEffect(() => {
    let cancelled = false;
    updateProgressBar();

    const onWindowLoad = () => {
      windowLoadedRef.current = true;
      updateProgressBar();
      triggerEarlyBgFadeIfUnwinding();
    };
    if (!windowLoadedRef.current) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          fontsReadyRef.current = true;
          updateProgressBar();
          triggerEarlyBgFadeIfUnwinding();
        }
      });
    } else {
      fontsReadyRef.current = true;
      updateProgressBar();
    }

    const safetyTimer = setTimeout(() => {
      if (!cancelled) {
        forceReadyRef.current = true;
        updateProgressBar();
        triggerEarlyBgFadeIfUnwinding();
      }
    }, 12000);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      progressTweenRef.current?.kill();
      window.removeEventListener("load", onWindowLoad);
    };
  }, [triggerEarlyBgFadeIfUnwinding, updateProgressBar]);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const bg = bgRef.current;
    const path = pathRef.current;
    const highlightPath = highlightPathRef.current;
    if (!bg || !path || !highlightPath) {
      document.body.style.overflow = "";
      return undefined;
    }

    let disposed = false;
    const totalLength = path.getTotalLength();
    const allPaths = [path, highlightPath];

    gsap.set(allPaths, {
      strokeDasharray: totalLength,
      strokeDashoffset: totalLength,
    });

    const applyOffset = (offset) => {
      for (const p of allPaths) {
        p.style.strokeDashoffset = offset;
      }
    };

    const finishOverlay = () => {
      if (disposed) return;
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
      setOverlayDone(true);
    };

    const runExitSequence = () => {
      if (disposed) return;
      phaseRef.current = "exiting";
      bgFadeStartedRef.current = true;
      const unwindState = { offset: 0 };

      const exitTl = gsap.timeline({
        onComplete: finishOverlay,
      });
      activeTlRef.current = exitTl;

      // Step 1: Pure black background & progress bar fade away FIRST, revealing the live Landing hero behind "Alabhya"
      exitTl.to([bg, progressGroupRef.current].filter(Boolean), {
        opacity: 0,
        duration: 0.7,
        ease: "power2.inOut",
      });

      // Step 2: Complete the string animation by smoothly unwinding the metallic thread out to the right
      exitTl.to(
        unwindState,
        {
          offset: -totalLength,
          duration: 0.95,
          ease: "power2.inOut",
          onUpdate: () => applyOffset(unwindState.offset),
        },
        "+=0.15",
      );
    };

    const runLoopCycle = () => {
      if (disposed) return;

      phaseRef.current = "draw";
      const state = { offset: totalLength };
      applyOffset(totalLength);

      const tl = gsap.timeline();
      activeTlRef.current = tl;

      // 1. Draw the satin-metallic cursive string left -> right
      tl.to(state, {
        offset: 0,
        duration: 1.85,
        ease: "power1.inOut",
        onUpdate: () => applyOffset(state.offset),
      });

      // 2. Brief steady pause on the full metallic signature before readiness gate
      tl.to({}, { duration: 0.3 });

      // 3. Synchronized readiness gate
      tl.call(() => {
        if (disposed) return;

        if (isSiteFullyLoaded()) {
          runExitSequence();
          return;
        }

        phaseRef.current = "unwind";
        const unwindTl = gsap.timeline({
          onComplete: () => {
            if (disposed) return;
            if (bgFadeStartedRef.current) {
              finishOverlay();
            } else {
              runLoopCycle();
            }
          },
        });
        activeTlRef.current = unwindTl;

        unwindTl.to(state, {
          offset: -totalLength,
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate: () => applyOffset(state.offset),
        });
      });
    };

    runLoopCycle();

    return () => {
      disposed = true;
      document.body.style.overflow = "";
      activeTlRef.current?.kill();
    };
  }, []);

  return (
    <div className="relative w-full">
      {/* Live Landing page preloading and playing directly behind the black loading backdrop */}
      <Landing
        onReady={handleLandingReady}
        onProgress={handleLandingProgress}
      />

      {!overlayDone && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center overflow-hidden select-none">
          {/* Layer 1: Pure black background — fades away FIRST once the site finishes loading */}
          <div ref={bgRef} className="absolute inset-0 bg-black" />

          {/* Layer 2: Crisp brushed-metallic "Alabhya" string + matching brushed-metallic progress bar */}
          <div className="relative z-10 w-full flex items-center justify-center px-4">
            <svg
              viewBox="0 0 1000 415"
              className="w-full max-w-[920px] h-auto overflow-visible"
              role="img"
              aria-label="Alabhya metallic loading animation"
            >
              <defs>
                {/* Anodized satin-metallic coral-salmon -> rose-pink -> magenta tonal bands */}
                <linearGradient
                  id="alabhyaMetallicBase"
                  x1="65"
                  y1="90"
                  x2="935"
                  y2="290"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#cf4c53" />
                  <stop offset="16%" stopColor="#f57c7f" />
                  <stop offset="32%" stopColor="#df526d" />
                  <stop offset="48%" stopColor="#f68ab6" />
                  <stop offset="65%" stopColor="#df539f" />
                  <stop offset="82%" stopColor="#f28ee0" />
                  <stop offset="100%" stopColor="#cc43b8" />
                </linearGradient>

                {/* Subtle glare-free satin bevel highlight */}
                <linearGradient
                  id="alabhyaMetallicRim"
                  x1="65"
                  y1="0"
                  x2="935"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ffb8b8" />
                  <stop offset="50%" stopColor="#ffc4df" />
                  <stop offset="100%" stopColor="#f8b8f2" />
                </linearGradient>

                {/* Exact same coral -> rose -> magenta metallic spectrum mapped 1:1 across the progress bar */}
                <linearGradient
                  id="alabhyaBarMetallicBase"
                  x1={BAR_X1}
                  y1="338"
                  x2={BAR_X2}
                  y2="348"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#cf4c53" />
                  <stop offset="16%" stopColor="#f57c7f" />
                  <stop offset="32%" stopColor="#df526d" />
                  <stop offset="48%" stopColor="#f68ab6" />
                  <stop offset="65%" stopColor="#df539f" />
                  <stop offset="82%" stopColor="#f28ee0" />
                  <stop offset="100%" stopColor="#cc43b8" />
                </linearGradient>

                <linearGradient
                  id="alabhyaBarMetallicRim"
                  x1={BAR_X1}
                  y1="0"
                  x2={BAR_X2}
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ffb8b8" />
                  <stop offset="50%" stopColor="#ffc4df" />
                  <stop offset="100%" stopColor="#f8b8f2" />
                </linearGradient>

                <clipPath id="alabhyaBarFillClip">
                  <rect
                    ref={progressClipRectRef}
                    x={BAR_X1}
                    y={336}
                    width={0}
                    height={14}
                    rx={5}
                  />
                </clipPath>

                {/* Crisp glare-free 3D brushed-metal texture filter */}
                <filter
                  id="alabhyaMetallicTexture"
                  x="-10%"
                  y="-15%"
                  width="120%"
                  height="130%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur
                    in="SourceAlpha"
                    stdDeviation="1.9"
                    result="heightMap"
                  />

                  {/* Fine directional brushed-metal micro-grain */}
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.04 0.38"
                    numOctaves="2"
                    seed="7"
                    result="brushNoise"
                  />
                  <feColorMatrix
                    in="brushNoise"
                    type="matrix"
                    values="0 0 0 0 0.95  0 0 0 0 0.78  0 0 0 0 0.88  0 0 0 0.13 0"
                    result="softBrush"
                  />

                  {/* Controlled satin metallic sheen (soft, zero harsh white glare) */}
                  <feSpecularLighting
                    in="heightMap"
                    surfaceScale="4.2"
                    specularConstant="0.52"
                    specularExponent="18"
                    lightingColor="#f7c8dc"
                    result="specLight"
                  >
                    <feDistantLight azimuth="235" elevation="58" />
                  </feSpecularLighting>
                  <feComposite
                    in="specLight"
                    in2="SourceAlpha"
                    operator="in"
                    result="clippedSpec"
                  />

                  {/* Cylindrical 3D metallic depth shading */}
                  <feDiffuseLighting
                    in="heightMap"
                    surfaceScale="3.2"
                    diffuseConstant="1.05"
                    lightingColor="#ffffff"
                    result="diffLight"
                  >
                    <feDistantLight azimuth="235" elevation="50" />
                  </feDiffuseLighting>
                  <feComposite
                    in="SourceGraphic"
                    in2="diffLight"
                    operator="arithmetic"
                    k1="0.86"
                    k2="0.26"
                    k3="0"
                    k4="0"
                    result="shadedBase"
                  />

                  <feComposite
                    in="softBrush"
                    in2="SourceAlpha"
                    operator="in"
                    result="clippedBrush"
                  />
                  <feBlend
                    in="shadedBase"
                    in2="clippedBrush"
                    mode="screen"
                    result="brushedBase"
                  />

                  <feComposite
                    in="brushedBase"
                    in2="clippedSpec"
                    operator="arithmetic"
                    k1="0"
                    k2="1"
                    k3="0.55"
                    k4="0"
                    result="metallicFinal"
                  />
                  <feComposite in="metallicFinal" in2="SourceAlpha" operator="in" />
                </filter>
              </defs>

              {/* Main 3D brushed-metallic coral-to-pink cursive wire (no outer bloom) */}
              <path
                ref={pathRef}
                d={ALABHYA_PATH}
                fill="none"
                stroke="url(#alabhyaMetallicBase)"
                strokeWidth="8.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#alabhyaMetallicTexture)"
              />

              {/* Subtle satin metallic upper bevel ridge */}
              <path
                ref={highlightPathRef}
                d={ALABHYA_PATH}
                fill="none"
                stroke="url(#alabhyaMetallicRim)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(-0.5, -1.4)"
                opacity="0.32"
              />

              {/* Synchronized Hollow -> Filled Brushed-Metallic Progress Bar */}
              <g ref={progressGroupRef}>
                {/* Truly empty hollow capsule outline */}
                <rect
                  x={BAR_X1 - 2}
                  y={337}
                  width={BAR_LEN + 4}
                  height={12}
                  rx={6}
                  fill="none"
                  stroke="url(#alabhyaBarMetallicBase)"
                  strokeOpacity="0.4"
                  strokeWidth="1.35"
                />

                {/* Filled brushed-metallic bar clipped cleanly from 0 -> 100% (100% empty at 0%) */}
                <g clipPath="url(#alabhyaBarFillClip)">
                  <rect
                    x={BAR_X1}
                    y={339}
                    width={BAR_LEN}
                    height={8}
                    rx={4}
                    fill="url(#alabhyaBarMetallicBase)"
                    filter="url(#alabhyaMetallicTexture)"
                  />
                  <line
                    x1={BAR_X1 + 2}
                    y1={340.6}
                    x2={BAR_X2 - 2}
                    y2={340.6}
                    stroke="url(#alabhyaBarMetallicRim)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.34"
                  />
                </g>

                {/* Percentage readout in exact matching metallic gradient */}
                <text
                  ref={progressLabelRef}
                  x="500"
                  y="376"
                  textAnchor="middle"
                  fill="url(#alabhyaBarMetallicBase)"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  fontSize="15"
                  fontWeight="600"
                  letterSpacing="3"
                  opacity="0.9"
                >
                  0%
                </text>
              </g>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrimaryLoading;

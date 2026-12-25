import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Landing from "../Pages/Landing";

// Continuous single-stroke monoline cursive path: "——— Alabhya ———" (viewBox 0 0 1000 360)
const ALABHYA_PATH =
  "M 65 210 L 212 210 C 236 210, 249 198, 262 176 C 275 150, 288 108, 296 94 C 300 88, 304 92, 306 104 C 310 140, 313 180, 316 207 C 317 212, 310 202, 297 186 C 285 172, 269 168, 266 173 C 264 178, 296 176, 328 170 C 348 166, 362 154, 376 132 C 386 116, 394 96, 387 92 C 380 88, 371 110, 367 154 C 364 186, 368 210, 386 210 C 399 210, 410 198, 420 180 C 428 166, 446 160, 456 168 C 446 160, 424 166, 418 186 C 413 203, 424 212, 438 209 C 450 206, 458 190, 462 170 C 458 192, 458 210, 474 210 C 488 210, 502 190, 516 148 C 526 120, 534 96, 526 92 C 519 88, 510 114, 506 158 C 503 188, 505 210, 525 210 C 543 210, 555 196, 555 178 C 555 164, 543 159, 535 167 C 530 173, 535 182, 551 182 C 570 182, 585 166, 598 134 C 608 112, 614 95, 607 92 C 600 89, 592 114, 588 158 C 585 188, 584 204, 584 209 C 589 188, 602 163, 618 163 C 632 163, 630 186, 630 200 C 630 210, 640 212, 651 204 C 659 198, 667 182, 673 166 C 669 188, 671 210, 687 210 C 701 210, 711 192, 717 166 C 713 206, 709 256, 699 282 C 693 294, 679 292, 679 276 C 679 252, 703 224, 735 196 C 747 184, 761 162, 777 166 C 763 160, 743 170, 739 190 C 736 206, 747 212, 761 208 C 773 204, 779 188, 783 170 C 779 192, 781 206, 795 206 C 805 206, 812 192, 824 192 L 935 192";

const PrimaryLoading = () => {
  const [overlayDone, setOverlayDone] = useState(false);

  const bgRef = useRef(null);
  const pathRef = useRef(null);
  const highlightPathRef = useRef(null);
  const glowPathRef = useRef(null);
  const lightRef = useRef(null);
  const sparkRef = useRef(null);

  const landingReadyRef = useRef(false);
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

  const triggerEarlyBgFadeIfUnwinding = useCallback(() => {
    // If site finishes loading right as an unwind is starting, fade the black bg immediately
    // so the current unwind completes seamlessly over the live Landing scene without an extra loop.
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
      gsap.to(bgRef.current, {
        opacity: 0,
        duration: 0.65,
        ease: "power2.inOut",
      });
    }
  }, []);

  const handleLandingReady = useCallback(() => {
    landingReadyRef.current = true;
    triggerEarlyBgFadeIfUnwinding();
  }, [triggerEarlyBgFadeIfUnwinding]);

  // Synchronize with real browser readiness: window load + web fonts + safety ceiling
  useEffect(() => {
    let cancelled = false;

    const onWindowLoad = () => {
      windowLoadedRef.current = true;
      triggerEarlyBgFadeIfUnwinding();
    };
    if (!windowLoadedRef.current) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          fontsReadyRef.current = true;
          triggerEarlyBgFadeIfUnwinding();
        }
      });
    } else {
      fontsReadyRef.current = true;
    }

    // Hard safety ceiling so offline/failed requests can never trap the user
    const safetyTimer = setTimeout(() => {
      if (!cancelled) {
        forceReadyRef.current = true;
        triggerEarlyBgFadeIfUnwinding();
      }
    }, 12000);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      window.removeEventListener("load", onWindowLoad);
    };
  }, [triggerEarlyBgFadeIfUnwinding]);

  useEffect(() => {
    // Lock scroll while the loading overlay is visible
    document.body.style.overflow = "hidden";

    const bg = bgRef.current;
    const path = pathRef.current;
    const highlightPath = highlightPathRef.current;
    const glowPath = glowPathRef.current;
    const light = lightRef.current;
    const spark = sparkRef.current;
    if (!bg || !path || !highlightPath || !glowPath) {
      document.body.style.overflow = "";
      return undefined;
    }

    let disposed = false;
    const totalLength = path.getTotalLength();
    const allPaths = [path, highlightPath, glowPath];

    gsap.set(allPaths, {
      strokeDasharray: totalLength,
      strokeDashoffset: totalLength,
    });

    const applyOffset = (offset, trackSpark) => {
      for (const p of allPaths) {
        p.style.strokeDashoffset = offset;
      }
      if (trackSpark && spark) {
        const drawn = Math.max(0, Math.min(totalLength, totalLength - offset));
        const pt = path.getPointAtLength(drawn);
        spark.setAttribute("cx", pt.x);
        spark.setAttribute("cy", pt.y);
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

      // Step 1: Pure black background fades away FIRST, revealing the live Landing hero behind "Alabhya"
      exitTl.to(bg, {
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
          onUpdate: () => applyOffset(unwindState.offset, false),
        },
        "+=0.15",
      );
    };

    const runLoopCycle = () => {
      if (disposed) return;

      phaseRef.current = "draw";
      const state = { offset: totalLength, lightX: 160 };
      applyOffset(totalLength, true);
      if (light) light.setAttribute("x", "160");

      const tl = gsap.timeline();
      activeTlRef.current = tl;

      // 1. Draw the metallic cursive string left -> right
      tl.to(spark, { opacity: 1, duration: 0.14, ease: "power1.out" }, 0);
      tl.to(
        state,
        {
          offset: 0,
          duration: 1.85,
          ease: "power1.inOut",
          onUpdate: () => applyOffset(state.offset, true),
        },
        0,
      );
      tl.to(spark, { opacity: 0, duration: 0.22, ease: "power2.out" }, "-=0.2");

      // 2. Sweep the specular metallic glint across "Alabhya"
      tl.to(
        state,
        {
          lightX: 900,
          duration: 0.55,
          ease: "sine.inOut",
          onUpdate: () => {
            if (light) light.setAttribute("x", state.lightX.toFixed(1));
          },
        },
        "-=0.15",
      );
      tl.to(
        glowPath,
        {
          opacity: 0.6,
          duration: 0.28,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 1,
        },
        "<",
      );

      // 3. Synchronized readiness gate:
      //    - Ready now: fade black bg first, then unwind "Alabhya" over the live Landing hero.
      //    - Still loading: unwind cleanly and loop (if loading completes early during unwind,
      //      bg fades immediately so that unwind becomes the final exit with zero wasted loop).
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
          onUpdate: () => applyOffset(state.offset, false),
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
      <Landing onReady={handleLandingReady} />

      {!overlayDone && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center overflow-hidden select-none">
          {/* Layer 1: Pure black background — fades away FIRST once the site finishes loading */}
          <div ref={bgRef} className="absolute inset-0 bg-black" />

          {/* Layer 2: Metallic cursive "Alabhya" string — loops until loaded, then completes its unwind */}
          <div className="relative z-10 w-full flex items-center justify-center px-4">
            <svg
              viewBox="0 0 1000 360"
              className="w-full max-w-[920px] h-auto overflow-visible"
              role="img"
              aria-label="Alabhya metallic loading animation"
            >
              <defs>
                {/* Anodized metallic coral-salmon -> rose-pink -> magenta tonal bands */}
                <linearGradient
                  id="alabhyaMetallicBase"
                  x1="65"
                  y1="90"
                  x2="935"
                  y2="290"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#d95258" />
                  <stop offset="16%" stopColor="#ff8a8a" />
                  <stop offset="32%" stopColor="#e85b74" />
                  <stop offset="48%" stopColor="#ff9ec4" />
                  <stop offset="65%" stopColor="#ea5ea8" />
                  <stop offset="82%" stopColor="#ffa2ea" />
                  <stop offset="100%" stopColor="#d94bc4" />
                </linearGradient>

                {/* Crisp bright specular chrome rim highlight in the same coral-pink hue */}
                <linearGradient
                  id="alabhyaMetallicRim"
                  x1="65"
                  y1="0"
                  x2="935"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ffd7d7" />
                  <stop offset="50%" stopColor="#ffe0f0" />
                  <stop offset="100%" stopColor="#ffd4fa" />
                </linearGradient>

                {/* 3D cylindrical bevel + specular reflection metallic filter */}
                <filter
                  id="alabhyaMetallicTexture"
                  x="-15%"
                  y="-25%"
                  width="130%"
                  height="150%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur
                    in="SourceAlpha"
                    stdDeviation="2.1"
                    result="heightMap"
                  />

                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.04 0.35"
                    numOctaves="2"
                    seed="7"
                    result="brushNoise"
                  />
                  <feColorMatrix
                    in="brushNoise"
                    type="matrix"
                    values="0 0 0 0 1  0 0 0 0 0.85  0 0 0 0 0.92  0 0 0 0.14 0"
                    result="softBrush"
                  />

                  <feSpecularLighting
                    in="heightMap"
                    surfaceScale="5"
                    specularConstant="1.25"
                    specularExponent="28"
                    lightingColor="#ffeef7"
                    result="specLight"
                  >
                    <fePointLight ref={lightRef} x="160" y="-40" z="160" />
                  </feSpecularLighting>
                  <feComposite
                    in="specLight"
                    in2="SourceAlpha"
                    operator="in"
                    result="clippedSpec"
                  />

                  <feDiffuseLighting
                    in="heightMap"
                    surfaceScale="2.6"
                    diffuseConstant="1.05"
                    lightingColor="#ffffff"
                    result="diffLight"
                  >
                    <feDistantLight azimuth="235" elevation="52" />
                  </feDiffuseLighting>
                  <feComposite
                    in="SourceGraphic"
                    in2="diffLight"
                    operator="arithmetic"
                    k1="0.88"
                    k2="0.28"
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
                    k3="0.85"
                    k4="0"
                    result="metallicFinal"
                  />
                  <feComposite in="metallicFinal" in2="SourceAlpha" operator="in" />
                </filter>

                {/* Soft outer neon-rose ambient bloom */}
                <filter
                  id="alabhyaStringGlow"
                  x="-20%"
                  y="-40%"
                  width="140%"
                  height="180%"
                >
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft ambient coral-pink bloom behind the metallic wire */}
              <path
                ref={glowPathRef}
                d={ALABHYA_PATH}
                fill="none"
                stroke="url(#alabhyaMetallicBase)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#alabhyaStringGlow)"
                opacity="0.34"
              />

              {/* Main 3D brushed-metallic coral-to-pink cursive wire */}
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

              {/* Thin upper-ridge chrome glint highlight */}
              <path
                ref={highlightPathRef}
                d={ALABHYA_PATH}
                fill="none"
                stroke="url(#alabhyaMetallicRim)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(-0.6, -1.5)"
                opacity="0.62"
              />

              {/* Luminous metallic spark tracking the leading tip */}
              <circle
                ref={sparkRef}
                cx="65"
                cy="210"
                r="5"
                fill="#ffe4f2"
                filter="url(#alabhyaStringGlow)"
                opacity="0"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrimaryLoading;

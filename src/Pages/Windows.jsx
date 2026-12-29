import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import BootLoader from "../components/BootLoader";
import ArchWindow from "../components/ArchWindow";
import AndroidBootAndLock from "../components/AndroidBootAndLock";

const FRAME_W = 1920;
const FRAME_H = 1080;

// Exact measured inner phone screen bounding box on mobile_webp50/frame_0192.webp
// (native 1280x720: x=479..806, y=57..654 -> 1920x1080 logical: x=718.5..1209, y=85.5..981)
const MOBILE_SCREEN = { x0: 718.5, y0: 85.5, x1: 1209, y1: 981 };

// Pixel-exact inner display contour (including rounded corners, subtle phone tilt, and top notch)
const MOBILE_PHONE_CLIP_PATH =
  "polygon(7.95% 0.50%, 5.50% 1.34%, 3.67% 2.51%, 2.75% 3.69%, 2.45% 5.53%, 2.14% 5.70%, 1.83% 22.78%, 1.53% 22.95%, 1.53% 35.18%, 1.22% 35.34%, 1.22% 46.23%, 0.92% 46.40%, 0.92% 59.13%, 0.61% 59.30%, 0.61% 72.53%, 0.31% 72.70%, 0.31% 86.60%, 0.00% 86.77%, 0.00% 93.47%, 0.31% 93.63%, 0.31% 95.14%, 1.22% 96.65%, 4.28% 98.49%, 7.03% 99.16%, 10.70% 99.33%, 11.01% 99.50%, 44.95% 99.66%, 45.26% 99.83%, 66.67% 99.83%, 66.97% 100.00%, 89.91% 100.00%, 90.21% 99.83%, 92.66% 99.66%, 94.80% 98.99%, 96.33% 98.16%, 97.86% 96.65%, 98.17% 95.14%, 98.47% 94.97%, 98.78% 72.19%, 99.08% 72.03%, 99.08% 55.28%, 99.39% 55.11%, 99.39% 37.19%, 99.69% 37.02%, 99.69% 20.60%, 100.00% 20.44%, 100.00% 4.86%, 99.08% 3.18%, 98.17% 2.35%, 96.02% 1.17%, 93.58% 0.50%, 90.83% 0.34%, 90.52% 0.17%, 77.06% 0.17%, 76.15% 0.67%, 75.84% 1.84%, 74.62% 3.18%, 74.01% 3.52%, 71.87% 4.02%, 31.19% 4.02%, 28.44% 3.52%, 27.22% 2.85%, 26.30% 1.34%, 26.30% 0.67%, 25.08% 0.00%, 11.31% 0.00%)";

const computeScreenRect = (containerEl) => {
  if (typeof window === "undefined") {
    return { left: 0, top: 0, width: 1280, height: 720, isMobile: false };
  }

  const bounds = containerEl?.getBoundingClientRect();
  const vw = bounds?.width || window.innerWidth;
  const vh =
    bounds?.height || window.visualViewport?.height || window.innerHeight;
  const isMobile = window.innerWidth < 1024;
  if (!isMobile) {
    // Desktop portal zoom (frames 121..144) already places the user full-bleed inside the monitor screen
    return { left: 0, top: 0, width: vw, height: vh, isMobile: false };
  }

  const scale = Math.max(vw / FRAME_W, vh / FRAME_H);
  const offsetX = (vw - FRAME_W * scale) / 2;
  const offsetY = (vh - FRAME_H * scale) / 2;

  // Keep exact un-clamped projected bounds so MOBILE_PHONE_CLIP_PATH stays 100% pixel-locked across all aspect ratios
  const left = offsetX + MOBILE_SCREEN.x0 * scale;
  const top = offsetY + MOBILE_SCREEN.y0 * scale;
  const width = (MOBILE_SCREEN.x1 - MOBILE_SCREEN.x0) * scale;
  const height = (MOBILE_SCREEN.y1 - MOBILE_SCREEN.y0) * scale;

  return { left, top, width, height, isMobile: true };
};

const Windows = ({ show }) => {
  const [bootComplete, setBootComplete] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [rect, setRect] = useState(() => computeScreenRect(null));
  const containerRef = useRef(null);
  const screenRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const syncRect = () => {
      if (!isZooming) {
        setRect(computeScreenRect(containerRef.current));
      }
    };

    const rafId = requestAnimationFrame(syncRect);
    window.addEventListener("resize", syncRect);
    window.visualViewport?.addEventListener("resize", syncRect);

    let ro = null;
    if (typeof ResizeObserver === "function" && containerRef.current) {
      ro = new ResizeObserver(syncRect);
      ro.observe(containerRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", syncRect);
      window.visualViewport?.removeEventListener("resize", syncRect);
    };
  }, [isZooming, show]);

  const handleZoomToDesktop = () => {
    if (isZooming) return;
    setIsZooming(true);

    const el = screenRef.current;
    if (!el) {
      navigate("/desktop", { state: { zoomTransition: true } });
      return;
    }

    const bounds = containerRef.current?.getBoundingClientRect();
    const targetW = bounds?.width || window.innerWidth;
    const targetH = bounds?.height || window.innerHeight;

    if (rect.isMobile) {
      gsap.to(el, {
        left: 0,
        top: 0,
        width: targetW,
        height: targetH,
        borderRadius: 0,
        scale: 1.04,
        duration: 0.65,
        ease: "power3.inOut",
        onComplete: () => {
          navigate("/desktop", { state: { zoomTransition: true } });
        },
      });
    } else {
      // Continuous forward portal zoom straight through into the live desktop (zero hard cuts)
      gsap.to(el, {
        scale: 1.18,
        opacity: 0.15,
        filter: "blur(6px)",
        duration: 0.58,
        ease: "power3.in",
        onComplete: () => {
          navigate("/desktop", { state: { zoomTransition: true } });
        },
      });
    }
  };

  if (!show) return null;

  const activeClipPath =
    rect.isMobile && !isZooming ? MOBILE_PHONE_CLIP_PATH : null;

  const screenMaskStyle = activeClipPath
    ? {
        clipPath: activeClipPath,
        WebkitClipPath: activeClipPath,
      }
    : {};

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 w-full h-full overflow-hidden pointer-events-none ${
        isZooming ? "z-[200]" : "z-[50]"
      }`}
    >
      <div
        ref={screenRef}
        className={`absolute pointer-events-auto overflow-hidden will-change-transform ${
          rect.isMobile
            ? isZooming
              ? "bg-[#12121b] rounded-[28px]"
              : "bg-[#12121b]"
            : "bg-[#16161f] anime-fade-in"
        }`}
        style={{
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          ...screenMaskStyle,
        }}
      >
        {rect.isMobile ? (
          <AndroidBootAndLock
            isZooming={isZooming}
            onUnlock={handleZoomToDesktop}
          />
        ) : bootComplete ? (
          <div className="w-full h-full anime-fade-in">
            <ArchWindow
              isZooming={isZooming}
              onEnterDesktop={handleZoomToDesktop}
            />
          </div>
        ) : (
          <BootLoader onComplete={() => setBootComplete(true)} />
        )}
      </div>
    </div>
  );
};

export default Windows;

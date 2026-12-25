import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import BootLoader from "../components/BootLoader";
import ArchWindow from "../components/ArchWindow";

const FRAME_W = 1920;
const FRAME_H = 1080;

// Exact inner monitor screen bounds on hero/scroll/frame_0120.webp
const DESKTOP_SCREEN = { x0: 90, y0: 0, x1: 1802, y1: 1080 };
// Inner phone screen bounds on mobile_webp50/frame_0192.webp
const MOBILE_SCREEN = { x0: 726, y0: 72, x1: 1200, y1: 984 };

const computeScreenRect = () => {
  if (typeof window === "undefined") {
    return { left: 0, top: 0, width: 1280, height: 720, isMobile: false };
  }

  const vw = window.innerWidth;
  const vh = window.visualViewport?.height || window.innerHeight;
  const isMobile = vw < 1024;
  const scale = Math.max(vw / FRAME_W, vh / FRAME_H);
  const offsetX = (vw - FRAME_W * scale) / 2;
  const offsetY = (vh - FRAME_H * scale) / 2;

  const box = isMobile ? MOBILE_SCREEN : DESKTOP_SCREEN;
  const left = Math.max(0, offsetX + box.x0 * scale);
  const top = Math.max(0, offsetY + box.y0 * scale);
  const right = Math.min(vw, offsetX + box.x1 * scale);
  const bottom = Math.min(vh, offsetY + box.y1 * scale);

  return {
    left,
    top,
    width: Math.max(200, right - left),
    height: Math.max(200, bottom - top),
    isMobile,
  };
};

const Windows = ({ show }) => {
  const [bootComplete, setBootComplete] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [rect, setRect] = useState(computeScreenRect);
  const screenRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      if (!isZooming) setRect(computeScreenRect());
    };
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [isZooming]);

  const handleZoomToDesktop = () => {
    if (isZooming) return;
    setIsZooming(true);

    const el = screenRef.current;
    if (!el) {
      navigate("/desktop", { state: { zoomTransition: true } });
      return;
    }

    gsap.to(el, {
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      borderRadius: 0,
      scale: 1.06,
      duration: 0.68,
      ease: "power3.inOut",
      onComplete: () => {
        navigate("/desktop", { state: { zoomTransition: true } });
      },
    });
  };

  if (!show) return null;

  return (
    <div
      className={`fixed inset-0 pointer-events-none ${
        isZooming ? "z-[200]" : "z-[50]"
      }`}
    >
      <div
        ref={screenRef}
        className={`absolute pointer-events-auto bg-[#16161f] overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] will-change-transform ${
          rect.isMobile ? "rounded-[26px]" : "rounded-[4px]"
        }`}
        style={{
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        }}
      >
        {bootComplete ? (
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

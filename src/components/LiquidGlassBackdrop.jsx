import React, { useEffect, useRef } from "react";
import { liquidGlassEngine } from "../utils/liquidGlassEngine";

const LiquidGlassBackdrop = ({
  bounds,
  borderRadius = 20,
  isActive = true,
  wallpaper,
  pointerRef,
}) => {
  const canvasRef = useRef(null);
  const propsRef = useRef({ bounds, borderRadius, isActive });

  useEffect(() => {
    propsRef.current = { bounds, borderRadius, isActive };
  }, [bounds, borderRadius, isActive]);

  useEffect(() => {
    liquidGlassEngine.setWallpaper(wallpaper);
  }, [wallpaper]);

  useEffect(() => {
    let rafId = null;
    let disposed = false;
    const start = performance.now();

    const drawFrame = (now) => {
      if (disposed) return;
      const canvas = canvasRef.current;
      if (canvas) {
        const { bounds: b, borderRadius: r, isActive: active } = propsRef.current;
        const ptr = pointerRef?.current || { x: b.w * 0.25, y: b.h * 0.2, inside: 0 };

        liquidGlassEngine.renderToCanvas(canvas, {
          x: b.x,
          y: b.y,
          w: b.w,
          h: b.h,
          radius: r,
          pointerX: ptr.x,
          pointerY: ptr.y,
          pointerActive: ptr.inside,
          time: (now - start) * 0.001,
          isActive: active,
        });
      }
      rafId = requestAnimationFrame(drawFrame);
    };

    const unsub = liquidGlassEngine.onWallpaperLoaded(() => {
      if (!disposed) drawFrame(performance.now());
    });

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      unsub();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0"
    />
  );
};

export default LiquidGlassBackdrop;

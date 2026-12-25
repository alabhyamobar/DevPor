import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";

const RouteTransition = ({ children }) => {
  const location = useLocation();
  const contentRef = useRef(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return undefined;

    // Seamless zoom-scale handoff from Enter Desktop into /desktop
    if (location.state?.zoomTransition) {
      const tween = gsap.fromTo(
        el,
        { scale: 1.06, opacity: 0.85 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
      return () => tween.kill();
    }

    return undefined;
  }, [location]);

  return (
    <div className="relative w-full min-h-screen">
      <div ref={contentRef} className="w-full min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default RouteTransition;

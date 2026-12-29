import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";

const RouteTransition = ({ children }) => {
  const location = useLocation();
  const contentRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const el = contentRef.current;
    if (!el) return undefined;

    // Seamless continuous forward portal arrival into /desktop
    if (location.state?.zoomTransition) {
      const tween = gsap.fromTo(
        el,
        { scale: 0.93, opacity: 0.35, filter: "blur(5px)" },
        {
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.52,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
        },
      );
      return () => tween.kill();
    }

    return undefined;
  }, [location]);

  return (
    <div className="relative w-full min-h-[100dvh] bg-[#0b0b12]">
      <div ref={contentRef} className="w-full min-h-[100dvh] bg-[#0b0b12]">
        {children}
      </div>
    </div>
  );
};

export default RouteTransition;

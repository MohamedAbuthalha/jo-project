import React, { useEffect, useRef, useState } from "react";

export function ParallaxHero() {
  const containerRef = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / 400, 0), 1);
      setOffset(progress);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const layerStyle = (depth) => ({
    transform: `translateY(${offset * depth * 40}px)`,
    transition: "transform 0.08s ease-out"
  });

  return (
    <section ref={containerRef} className="parallax-hero">
      <div className="parallax-layer parallax-layer-back" style={layerStyle(-0.3)} />
      <div className="parallax-layer parallax-layer-mid" style={layerStyle(-0.6)} />
      <div className="parallax-layer parallax-layer-front" style={layerStyle(-1)}>
        <div className="parallax-inner">
          <div className="parallax-chip">Live demo</div>
          <h1>Publish beautiful content with ease.</h1>
          <p>Modern MERN-powered CMS with real-time preview, roles, and production-ready workflows.</p>
          <div className="parallax-actions">
            <a href="/login" className="btn-primary">
              Open dashboard
            </a>
            <a href="#posts" className="btn-ghost">
              Browse latest posts
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}


"use client";

import { useEffect, useRef, useState } from "react";

export default function HScroll({ children, label = "items", className = "" }) {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = el.scrollLeft <= 2;
    const end = max <= 2 || el.scrollLeft >= max - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return undefined;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });

  const scroll = (direction) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.82, 720), behavior: "smooth" });
  };

  return (
    <div className={className ? `hscroll ${className}` : "hscroll"}>
      <button
        type="button"
        className="arrow-btn arrow-prev"
        aria-label={`Previous ${label}`}
        onClick={() => scroll(-1)}
        disabled={edges.start}
      >
        <img src="/images/orviane-nav-prev.png" alt="" />
      </button>
      <div className="hscroll-track" ref={ref}>
        {children}
      </div>
      <button
        type="button"
        className="arrow-btn arrow-next"
        aria-label={`Next ${label}`}
        onClick={() => scroll(1)}
        disabled={edges.end}
      >
        <img src="/images/orviane-nav-next.png" alt="" />
      </button>
    </div>
  );
}

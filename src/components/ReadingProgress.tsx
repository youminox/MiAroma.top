"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const h = document.documentElement;
      const scrollTop = window.scrollY || h.scrollTop;
      const max = Math.max(1, h.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (scrollTop / max) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-40 h-1 bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-[#c8101a] transition-[width] duration-75"
        style={{ width: `${progress.toFixed(1)}%` }}
      />
    </div>
  );
}

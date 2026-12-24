'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export function LoadingOverlay() {
  const { active, progress, item } = useProgress();
  const [hidden, setHidden] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) {
      const t1 = setTimeout(() => setFading(true), 320);
      const t2 = setTimeout(() => setHidden(true), 1080);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    // Safety fallback if the GLB is already cached
    const fallback = setTimeout(() => {
      if (!active) {
        setFading(true);
        setTimeout(() => setHidden(true), 760);
      }
    }, 1850);
    return () => clearTimeout(fallback);
  }, [active, progress]);

  if (hidden) return null;

  const displayProgress = Math.min(100, Math.round(progress));
  const cleanItem = item ? item.split('/').pop() : 'Preparing scene';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f3efe8] text-stone-900 transition-opacity duration-700 ease-out ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle architectural line-drawing elevation mark */}
      <div className="mb-7 flex flex-col items-center">
        <svg
          width="116"
          height="74"
          viewBox="0 0 116 74"
          fill="none"
          aria-hidden="true"
          className="mb-6 text-stone-800"
        >
          {/* Ground line */}
          <line
            x1="4"
            y1="66"
            x2="112"
            y2="66"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.35"
            className="arch-draw"
          />
          {/* Main ground floor box */}
          <rect
            x="22"
            y="42"
            width="72"
            height="24"
            stroke="currentColor"
            strokeWidth="1.2"
            className="arch-draw"
          />
          {/* First floor cantilever */}
          <rect
            x="18"
            y="18"
            width="80"
            height="24"
            stroke="currentColor"
            strokeWidth="1.2"
            className="arch-draw arch-draw-delay-1"
          />
          {/* Terrace parapet */}
          <line
            x1="15"
            y1="14"
            x2="101"
            y2="14"
            stroke="#b08956"
            strokeWidth="1.4"
            className="arch-draw arch-draw-delay-2"
          />
          {/* Stair tower */}
          <rect
            x="32"
            y="5"
            width="18"
            height="9"
            stroke="currentColor"
            strokeWidth="1.1"
            className="arch-draw arch-draw-delay-2"
          />
          {/* Porch pillars & door frame */}
          <rect
            x="40"
            y="46"
            width="16"
            height="20"
            stroke="#b08956"
            strokeWidth="1.1"
            className="arch-draw arch-draw-delay-3"
          />
          {/* Upper window framing */}
          <rect
            x="56"
            y="24"
            width="24"
            height="12"
            stroke="#b08956"
            strokeWidth="1"
            className="arch-draw arch-draw-delay-3"
          />
        </svg>

        <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-stone-500">
          Residence 04 · Architectural Monograph
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light tracking-wide text-stone-900 sm:text-5xl">
          Verdant Villa
        </h1>
        <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-stone-400">
          Plot 21 × 28 m · G + 1 + Terrace
        </p>
      </div>

      {/* Hairline progress meter */}
      <div className="w-64 max-w-[78vw]">
        <div className="h-[1px] w-full overflow-hidden bg-stone-900/15">
          <div
            className="h-full bg-brass transition-all duration-300 ease-out"
            style={{ width: `${Math.max(4, displayProgress)}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-stone-500">
          <span className="truncate pr-4">{cleanItem}</span>
          <span className="tabular-nums text-stone-800">{displayProgress}%</span>
        </div>
      </div>
    </div>
  );
}

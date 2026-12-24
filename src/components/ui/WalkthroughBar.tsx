'use client';

import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { LightingMode, WalkthroughStop } from '@/types/showcase';

interface WalkthroughBarProps {
  stops: WalkthroughStop[];
  currentIndex: number;
  playing: boolean;
  lightingMode: LightingMode;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  onExit: () => void;
}

export function WalkthroughBar({
  stops,
  currentIndex,
  playing,
  lightingMode,
  onTogglePlay,
  onPrev,
  onNext,
  onJump,
  onExit,
}: WalkthroughBarProps) {
  const stop = stops[currentIndex];
  const isNight = lightingMode === 'night';

  const surface = isNight
    ? 'bg-stone-950/85 text-stone-100 border-white/15'
    : 'bg-white/90 text-stone-900 border-stone-900/10';

  const iconBtn = isNight
    ? 'hover:bg-white/10 text-stone-200'
    : 'hover:bg-stone-900/10 text-stone-800';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-3 sm:bottom-24 sm:px-6">
      <div
        className={`pointer-events-auto w-full max-w-xl animate-fadeIn rounded-2xl border p-4 backdrop-blur-2xl shadow-2xl transition-colors duration-500 sm:p-5 ${surface}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              className={`text-[10px] font-medium uppercase tracking-[0.22em] ${
                isNight ? 'text-brass-light' : 'text-brass-dark'
              }`}
            >
              {stop.subtitle}
            </p>
            <h3 className="mt-0.5 truncate font-serif text-xl font-medium sm:text-2xl">
              {stop.title}
            </h3>
            <p
              className={`mt-1 text-xs leading-relaxed sm:text-[13px] ${
                isNight ? 'text-stone-300' : 'text-stone-600'
              }`}
            >
              {stop.caption}
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit guided tour"
            className={`shrink-0 rounded-full p-1.5 transition-colors ${iconBtn}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls + dot progress */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous stop"
              className={`rounded-full p-1.5 transition-colors ${iconBtn}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={playing ? 'Pause tour' : 'Play tour'}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                isNight
                  ? 'bg-brass-light text-stone-950 hover:bg-brass'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              {playing ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next stop"
              className={`rounded-full p-1.5 transition-colors ${iconBtn}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {stops.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onJump(idx)}
                aria-label={`Jump to ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? isNight
                      ? 'w-6 bg-brass-light'
                      : 'w-6 bg-brass'
                    : isNight
                    ? 'w-1.5 bg-white/25 hover:bg-white/50'
                    : 'w-1.5 bg-stone-900/20 hover:bg-stone-900/45'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

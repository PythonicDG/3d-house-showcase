'use client';

import { ArrowLeft, ArrowRight, Eye, Home, X } from 'lucide-react';
import { LightingMode, RoomInfo } from '@/types/showcase';

interface RoomDetailCardProps {
  room: RoomInfo | null;
  lightingMode: LightingMode;
  onClose: () => void;
  onStepInside: (room: RoomInfo) => void;
  onFocusExterior: (room: RoomInfo) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function RoomDetailCard({
  room,
  lightingMode,
  onClose,
  onStepInside,
  onFocusExterior,
  onPrev,
  onNext,
}: RoomDetailCardProps) {
  if (!room) return null;

  const isNight = lightingMode === 'night';
  const areaSqft = Math.round(room.areaSqm * 10.7639);

  const surface = isNight
    ? 'bg-stone-950/85 text-stone-100 border-white/15'
    : 'bg-white/90 text-stone-900 border-stone-900/10';

  const muted = isNight ? 'text-stone-400' : 'text-stone-500';
  const chip = isNight
    ? 'border-white/10 bg-white/5 text-stone-200'
    : 'border-stone-900/10 bg-stone-900/[0.03] text-stone-700';

  return (
    <aside
      aria-label={`${room.name} details`}
      className={`fixed inset-x-3 bottom-20 z-30 animate-fadeIn rounded-2xl border p-5 backdrop-blur-2xl shadow-2xl transition-colors duration-500 sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-24 sm:w-[332px] sm:p-6 ${surface}`}
    >
      {/* Top meta row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className={`text-[10px] font-medium uppercase tracking-[0.22em] ${
              isNight ? 'text-brass-light' : 'text-brass-dark'
            }`}
          >
            {room.code} · {room.floorLabel}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium leading-tight tracking-wide">
            {room.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close room details"
          className={`rounded-full p-1.5 transition-colors ${
            isNight
              ? 'text-stone-400 hover:bg-white/10 hover:text-white'
              : 'text-stone-500 hover:bg-stone-900/5 hover:text-stone-900'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Exact dimensions & area */}
      <div
        className={`mt-4 grid grid-cols-2 gap-3 border-y py-3 ${
          isNight ? 'border-white/10' : 'border-stone-900/10'
        }`}
      >
        <div>
          <p className={`text-[9px] uppercase tracking-[0.2em] ${muted}`}>Dimensions</p>
          <p className="mt-0.5 text-sm font-medium tabular-nums">{room.dimensions}</p>
        </div>
        <div>
          <p className={`text-[9px] uppercase tracking-[0.2em] ${muted}`}>Floor Area</p>
          <p className="mt-0.5 text-sm font-medium tabular-nums">
            {room.areaSqm.toFixed(1)} m²{' '}
            <span className={`text-xs font-normal ${muted}`}>({areaSqft} ft²)</span>
          </p>
        </div>
      </div>

      {/* Description */}
      <p className={`mt-4 text-[13px] leading-relaxed ${isNight ? 'text-stone-300' : 'text-stone-600'}`}>
        {room.description}
      </p>

      {/* Architectural features */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {room.features.map((feat) => (
          <span
            key={feat}
            className={`rounded-full border px-2.5 py-1 text-[10px] tracking-[0.04em] ${chip}`}
          >
            {feat}
          </span>
        ))}
      </div>

      {/* Camera actions */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onStepInside(room)}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium tracking-[0.04em] transition-all ${
            isNight
              ? 'bg-brass-light text-stone-950 hover:bg-brass'
              : 'bg-stone-900 text-white hover:bg-stone-800'
          }`}
        >
          <Home className="h-3.5 w-3.5" />
          Step Inside
        </button>
        <button
          type="button"
          onClick={() => onFocusExterior(room)}
          className={`flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium tracking-[0.04em] transition-all ${
            isNight
              ? 'border-white/15 text-stone-200 hover:bg-white/10'
              : 'border-stone-900/15 text-stone-800 hover:bg-stone-900/5'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Plan View
        </button>
      </div>

      {/* Room cycling */}
      <div
        className={`mt-4 flex items-center justify-between border-t pt-3 ${
          isNight ? 'border-white/10' : 'border-stone-900/10'
        }`}
      >
        <button
          type="button"
          onClick={onPrev}
          className={`flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors ${
            isNight ? 'text-stone-400 hover:text-white' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          className={`flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors ${
            isNight ? 'text-stone-400 hover:text-white' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          Next Room
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}

'use client';

import { Eye, EyeOff, Layers, MapPin, RotateCcw } from 'lucide-react';
import { FloorMode, LightingMode } from '@/types/showcase';

interface BottomDockProps {
  floorMode: FloorMode;
  lightingMode: LightingMode;
  terraceVisible: boolean;
  exploded: boolean;
  hotspotsVisible: boolean;
  onSelectFloor: (floor: FloorMode) => void;
  onToggleTerrace: () => void;
  onToggleExploded: () => void;
  onToggleHotspots: () => void;
  onResetCamera: () => void;
}

const FLOOR_ITEMS: Array<{ id: FloorMode; label: string; short: string }> = [
  { id: 'all', label: 'All Levels', short: 'All' },
  { id: 'ground', label: 'Ground', short: 'GF' },
  { id: 'first', label: 'First', short: 'FF' },
  { id: 'terrace', label: 'Terrace', short: 'TR' },
];

export function BottomDock({
  floorMode,
  lightingMode,
  terraceVisible,
  exploded,
  hotspotsVisible,
  onSelectFloor,
  onToggleTerrace,
  onToggleExploded,
  onToggleHotspots,
  onResetCamera,
}: BottomDockProps) {
  const isNight = lightingMode === 'night';

  const surface = isNight
    ? 'bg-stone-950/80 text-stone-100 border-white/15'
    : 'bg-white/85 text-stone-900 border-stone-900/15';

  const divider = isNight ? 'bg-white/15' : 'bg-stone-900/15';

  const btnIdle = isNight
    ? 'text-stone-200 hover:bg-white/10 hover:text-white'
    : 'text-stone-700 hover:bg-stone-900/10 hover:text-stone-950';

  const btnActive = isNight
    ? 'bg-brass-light text-stone-950 shadow-sm'
    : 'bg-stone-900 text-white shadow-sm';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-6">
      <div
        className={`pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border p-1.5 backdrop-blur-xl shadow-lg transition-colors duration-500 ${surface}`}
      >
        {/* Floor selection */}
        <div className="flex items-center gap-0.5" role="group" aria-label="Floor selection">
          {FLOOR_ITEMS.map((item) => {
            const active = floorMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectFloor(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-all duration-200 ${
                  active ? btnActive : btnIdle
                }`}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.short}</span>
              </button>
            );
          })}
        </div>

        <span className={`mx-1 h-5 w-px shrink-0 ${divider}`} />

        {/* Architectural controls */}
        <button
          type="button"
          onClick={onToggleTerrace}
          title={
            floorMode === 'ground'
              ? 'First Floor & roof auto-hidden in Ground mode'
              : floorMode === 'first'
              ? 'Terrace roof auto-hidden in First Floor mode'
              : floorMode === 'terrace'
              ? 'Stair tower roof auto-hidden in Terrace mode'
              : terraceVisible
              ? 'Hide Terrace Roof'
              : 'Show Terrace Roof'
          }
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition-all duration-200 ${
            !terraceVisible || floorMode !== 'all' ? btnActive : btnIdle
          }`}
        >
          {terraceVisible && floorMode === 'all' ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">
            {floorMode !== 'all' ? 'Roof Off' : 'Roof'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleExploded}
          title="Exploded Floor View"
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition-all duration-200 ${
            exploded ? btnActive : btnIdle
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Explode</span>
        </button>

        <button
          type="button"
          onClick={onToggleHotspots}
          title={hotspotsVisible ? 'Hide Room Pins' : 'Show Room Pins'}
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition-all duration-200 ${
            hotspotsVisible
              ? isNight
                ? 'bg-white/15 text-brass-light'
                : 'bg-brass/15 text-brass-dark'
              : btnIdle
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Pins</span>
        </button>

        <span className={`mx-1 h-5 w-px shrink-0 ${divider}`} />

        <button
          type="button"
          onClick={onResetCamera}
          title="Return to Original Exterior View"
          aria-label="Return to Original Exterior View"
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition-all duration-200 ${btnIdle}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Exterior</span>
        </button>
      </div>
    </div>
  );
}

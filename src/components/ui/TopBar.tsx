'use client';

import { Compass, Eye, Home, LayoutGrid, Moon, Play, Sun } from 'lucide-react';
import { LightingMode, ViewMode } from '@/types/showcase';

interface TopBarProps {
  lightingMode: LightingMode;
  viewMode: ViewMode;
  walkthroughActive: boolean;
  roomsDrawerOpen: boolean;
  onToggleLighting: () => void;
  onToggleViewMode: () => void;
  onToggleWalkthrough: () => void;
  onToggleRoomsDrawer: () => void;
}

export function TopBar({
  lightingMode,
  viewMode,
  walkthroughActive,
  roomsDrawerOpen,
  onToggleLighting,
  onToggleViewMode,
  onToggleWalkthrough,
  onToggleRoomsDrawer,
}: TopBarProps) {
  const isNight = lightingMode === 'night';

  const surface = isNight
    ? 'bg-stone-950/75 text-stone-100 border-white/15'
    : 'bg-white/85 text-stone-900 border-stone-900/10';

  const btnBase =
    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-all duration-200 focus:outline-none';

  const btnIdle = isNight
    ? 'text-stone-300 hover:bg-white/10 hover:text-white'
    : 'text-stone-700 hover:bg-stone-900/5 hover:text-stone-950';

  const btnActive = isNight
    ? 'bg-brass-light text-stone-950 shadow-sm'
    : 'bg-stone-900 text-white shadow-sm';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-4 sm:p-6">
      {/* Brand identity */}
      <div
        className={`pointer-events-auto flex items-center gap-3 rounded-full border px-4 py-2 backdrop-blur-xl shadow-sm transition-colors duration-500 ${surface}`}
      >
        <div
          className={`flex h-6 w-6 items-center justify-center border ${
            isNight ? 'border-brass-light/70' : 'border-brass'
          }`}
        >
          <span
            className={`h-2 w-2 ${isNight ? 'bg-brass-light' : 'bg-brass'}`}
          />
        </div>
        <div className="leading-none">
          <div className="font-serif text-lg font-medium tracking-wide sm:text-xl">
            Verdant Villa
          </div>
          <div
            className={`hidden text-[9px] uppercase tracking-[0.22em] sm:block ${
              isNight ? 'text-stone-400' : 'text-stone-500'
            }`}
          >
            Modern Bungalow · 3D Tour
          </div>
        </div>
      </div>

      {/* Right utility pill bar */}
      <nav
        aria-label="Scene modes"
        className={`pointer-events-auto flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl shadow-sm transition-colors duration-500 ${surface}`}
      >
        <button
          type="button"
          onClick={onToggleViewMode}
          className={`${btnBase} ${viewMode === 'interior' ? btnActive : btnIdle}`}
          title="Switch between Exterior and Interior view"
        >
          {viewMode === 'interior' ? (
            <Home className="h-3.5 w-3.5" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">
            {viewMode === 'interior' ? 'Interior' : 'Exterior'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLighting}
          className={`${btnBase} ${btnIdle}`}
          title={isNight ? 'Switch to Daylight' : 'Switch to Night Lighting'}
          aria-label={isNight ? 'Switch to Daylight' : 'Switch to Night Lighting'}
        >
          {isNight ? (
            <Sun className="h-3.5 w-3.5 text-brass-light" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">{isNight ? 'Day' : 'Night'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleWalkthrough}
          className={`${btnBase} ${walkthroughActive ? btnActive : btnIdle}`}
          title="Guided Cinematic Walkthrough"
        >
          {walkthroughActive ? (
            <Compass className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">Tour</span>
        </button>

        <button
          type="button"
          onClick={onToggleRoomsDrawer}
          className={`${btnBase} ${roomsDrawerOpen ? btnActive : btnIdle}`}
          title="Browse rooms"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Rooms</span>
        </button>
      </nav>
    </header>
  );
}

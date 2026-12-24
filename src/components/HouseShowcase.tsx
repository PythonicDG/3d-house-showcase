'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EXPLODED_CAMERA,
  FLOOR_CAMERAS,
  HERO_CAMERA,
  INTERIOR_HOME_CAMERA,
  ROOMS,
  WALKTHROUGH_STOPS,
} from '@/data/houseData';
import { CameraPreset, FloorMode, LightingMode, RoomInfo, ViewMode } from '@/types/showcase';
import { LoadingOverlay } from './ui/LoadingOverlay';
import { TopBar } from './ui/TopBar';
import { BottomDock } from './ui/BottomDock';
import { RoomDetailCard } from './ui/RoomDetailCard';
import { RoomsDrawer } from './ui/RoomsDrawer';
import { WalkthroughBar } from './ui/WalkthroughBar';

// Client-only Three.js canvas (prevents SSR window/WebGL mismatch)
const SceneCanvas = dynamic(
  () => import('./scene/SceneCanvas').then((m) => m.SceneCanvas),
  { ssr: false }
);

function formatDoorLabel(rawName: string): string {
  return rawName
    .replace(/^(Door_|FF_|TR_)/, '')
    .replace(/_Leaf$/, '')
    .replace(/_/g, ' ')
    .replace(/\bD\s?Main\b/i, 'Main Entrance')
    .replace(/\bD\d\s?/g, '')
    .trim();
}

export function HouseShowcase() {
  const [floorMode, setFloorMode] = useState<FloorMode>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [lightingMode, setLightingMode] = useState<LightingMode>('day');
  const [terraceVisible, setTerraceVisible] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [hotspotsVisible, setHotspotsVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomInfo | null>(null);
  const [roomsDrawerOpen, setRoomsDrawerOpen] = useState(false);

  // Guided cinematic walkthrough state
  const [walkthroughActive, setWalkthroughActive] = useState(false);
  const [walkthroughPlaying, setWalkthroughPlaying] = useState(false);
  const [walkthroughIndex, setWalkthroughIndex] = useState(0);

  // Subtle transient toast for door interactions
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Camera transition request (starts slightly pulled back for a gentle arrival glide)
  const [cameraRequest, setCameraRequest] = useState<{
    preset: CameraPreset;
    duration?: number;
    seq: number;
  }>({
    preset: { position: [26.2, 10.6, 21.6], target: [4.5, 4.1, -3.8], fov: 37 },
    duration: 0,
    seq: 0,
  });

  const flyTo = useCallback((preset: CameraPreset, duration = 1.4) => {
    setCameraRequest((prev) => ({ preset, duration, seq: prev.seq + 1 }));
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const stopWalkthrough = useCallback(() => {
    setWalkthroughActive(false);
    setWalkthroughPlaying(false);
  }, []);

  const applyWalkthroughStop = useCallback(
    (index: number) => {
      const stop = WALKTHROUGH_STOPS[index];
      setWalkthroughIndex(index);
      setFloorMode(stop.floorMode);
      setViewMode(stop.viewMode);
      setExploded(Boolean(stop.exploded));
      if (typeof stop.terraceVisible === 'boolean') {
        setTerraceVisible(stop.terraceVisible);
      }
      setSelectedRoom(null);
      setRoomsDrawerOpen(false);
      flyTo(stop.camera, stop.durationSec);
    },
    [flyTo]
  );

  // Subtle cinematic arrival glide on initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      flyTo(HERO_CAMERA, 1.85);
    }, 320);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-advance walkthrough timer when playing
  useEffect(() => {
    if (!walkthroughActive || !walkthroughPlaying) return;
    const stop = WALKTHROUGH_STOPS[walkthroughIndex];
    const waitMs = (stop.durationSec + stop.holdSec) * 1000;
    const timer = setTimeout(() => {
      const nextIdx = (walkthroughIndex + 1) % WALKTHROUGH_STOPS.length;
      applyWalkthroughStop(nextIdx);
    }, waitMs);
    return () => clearTimeout(timer);
  }, [walkthroughActive, walkthroughPlaying, walkthroughIndex, applyWalkthroughStop]);

  // --- User Controls ---
  const handleSelectFloor = useCallback(
    (floor: FloorMode) => {
      stopWalkthrough();
      setFloorMode(floor);
      setViewMode('exterior');
      setExploded(false);
      if (floor === 'terrace' || floor === 'all') {
        setTerraceVisible(true);
      }
      if (floor !== 'all') {
        setHotspotsVisible(true);
      } else {
        setHotspotsVisible(false);
      }
      if (selectedRoom && floor !== 'all' && selectedRoom.floor !== floor) {
        setSelectedRoom(null);
      }
      flyTo(FLOOR_CAMERAS[floor], 1.35);
    },
    [flyTo, selectedRoom, stopWalkthrough]
  );

  const handleToggleTerrace = useCallback(() => {
    stopWalkthrough();
    setTerraceVisible((prev) => {
      const next = !prev;
      if (!next && floorMode === 'terrace') {
        setFloorMode('first');
        flyTo(FLOOR_CAMERAS.first, 1.2);
      }
      if (!next && selectedRoom?.floor === 'terrace') {
        setSelectedRoom(null);
      }
      return next;
    });
  }, [floorMode, flyTo, selectedRoom, stopWalkthrough]);

  const handleToggleExploded = useCallback(() => {
    stopWalkthrough();
    setExploded((prev) => {
      const next = !prev;
      if (next) {
        setFloorMode('all');
        setViewMode('exterior');
        setTerraceVisible(true);
        setHotspotsVisible(true);
        flyTo(EXPLODED_CAMERA, 1.4);
      } else {
        if (floorMode === 'all') setHotspotsVisible(false);
        flyTo(FLOOR_CAMERAS[floorMode], 1.25);
      }
      return next;
    });
  }, [floorMode, flyTo, stopWalkthrough]);

  const handleToggleViewMode = useCallback(() => {
    stopWalkthrough();
    setViewMode((prev) => {
      const next: ViewMode = prev === 'exterior' ? 'interior' : 'exterior';
      if (next === 'interior') {
        setExploded(false);
        setFloorMode('all');
        setTerraceVisible(true);
        flyTo(INTERIOR_HOME_CAMERA, 1.6);
      } else {
        flyTo(HERO_CAMERA, 1.5);
      }
      return next;
    });
  }, [flyTo, stopWalkthrough]);

  const handleToggleLighting = useCallback(() => {
    setLightingMode((prev) => (prev === 'day' ? 'night' : 'day'));
  }, []);

  const handleResetCamera = useCallback(() => {
    stopWalkthrough();
    setSelectedRoom(null);
    setExploded(false);
    setFloorMode('all');
    setViewMode('exterior');
    setTerraceVisible(true);
    setHotspotsVisible(false);
    flyTo(HERO_CAMERA, 1.4);
  }, [flyTo, stopWalkthrough]);

  const handleToggleWalkthrough = useCallback(() => {
    if (walkthroughActive) {
      stopWalkthrough();
      flyTo(HERO_CAMERA, 1.2);
    } else {
      setWalkthroughActive(true);
      setWalkthroughPlaying(true);
      applyWalkthroughStop(0);
    }
  }, [applyWalkthroughStop, flyTo, stopWalkthrough, walkthroughActive]);

  const handleSelectRoom = useCallback(
    (room: RoomInfo) => {
      stopWalkthrough();
      setSelectedRoom(room);
      setExploded(false);
      if (viewMode === 'interior') {
        setFloorMode('all');
        setTerraceVisible(true);
        flyTo(room.interiorCamera, 1.45);
      } else {
        setFloorMode(room.floor);
        if (room.floor === 'terrace') setTerraceVisible(true);
        flyTo(room.focusCamera, 1.35);
      }
    },
    [flyTo, stopWalkthrough, viewMode]
  );

  const handleStepInsideRoom = useCallback(
    (room: RoomInfo) => {
      stopWalkthrough();
      setExploded(false);
      setViewMode('interior');
      setFloorMode('all');
      setTerraceVisible(true);
      flyTo(room.interiorCamera, 1.5);
    },
    [flyTo, stopWalkthrough]
  );

  const handleFocusExteriorRoom = useCallback(
    (room: RoomInfo) => {
      stopWalkthrough();
      setExploded(false);
      setViewMode('exterior');
      setFloorMode(room.floor);
      if (room.floor === 'terrace') setTerraceVisible(true);
      flyTo(room.focusCamera, 1.35);
    },
    [flyTo, stopWalkthrough]
  );

  const handleCycleRoom = useCallback(
    (delta: number) => {
      if (!selectedRoom) return;
      const idx = ROOMS.findIndex((r) => r.id === selectedRoom.id);
      const nextRoom = ROOMS[(idx + delta + ROOMS.length) % ROOMS.length];
      handleSelectRoom(nextRoom);
    },
    [handleSelectRoom, selectedRoom]
  );

  const handleDoorToggle = useCallback(
    (doorName: string, isOpen: boolean) => {
      const label = formatDoorLabel(doorName);
      showToast(`${label} door ${isOpen ? 'opened' : 'closed'}`);
    },
    [showToast]
  );

  const handleUserInteract = useCallback(() => {
    // Pause auto-play if user orbits manually so camera never fights them
    if (walkthroughActive && walkthroughPlaying) {
      setWalkthroughPlaying(false);
    }
  }, [walkthroughActive, walkthroughPlaying]);

  const isNight = lightingMode === 'night';

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      {/* Full-screen interactive 3D house canvas */}
      <SceneCanvas
        floorMode={floorMode}
        viewMode={viewMode}
        lightingMode={lightingMode}
        terraceVisible={terraceVisible}
        exploded={exploded}
        hotspotsVisible={hotspotsVisible && !walkthroughActive}
        selectedRoomId={selectedRoom?.id ?? null}
        cameraRequest={cameraRequest}
        onSelectRoom={handleSelectRoom}
        onDoorToggle={handleDoorToggle}
        onUserInteract={handleUserInteract}
      />

      {/* Minimal loading overlay with animated architectural line-drawing */}
      <LoadingOverlay />

      {/* Subtle zero-cost CSS vignette framing the 3D scene */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-700 ${
          isNight ? 'opacity-45' : 'opacity-20'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 58%, rgba(12, 14, 18, 0.45) 100%)',
        }}
      />

      {/* Minimal top header */}
      <TopBar
        lightingMode={lightingMode}
        viewMode={viewMode}
        walkthroughActive={walkthroughActive}
        roomsDrawerOpen={roomsDrawerOpen}
        onToggleLighting={handleToggleLighting}
        onToggleViewMode={handleToggleViewMode}
        onToggleWalkthrough={handleToggleWalkthrough}
        onToggleRoomsDrawer={() => setRoomsDrawerOpen((v) => !v)}
      />

      {/* Left room directory drawer */}
      <RoomsDrawer
        open={roomsDrawerOpen}
        rooms={ROOMS}
        selectedRoomId={selectedRoom?.id ?? null}
        lightingMode={lightingMode}
        onClose={() => setRoomsDrawerOpen(false)}
        onSelectRoom={(room) => {
          handleSelectRoom(room);
          if (window.innerWidth < 640) setRoomsDrawerOpen(false);
        }}
      />

      {/* Right room detail card */}
      <RoomDetailCard
        room={selectedRoom}
        lightingMode={lightingMode}
        onClose={() => setSelectedRoom(null)}
        onStepInside={handleStepInsideRoom}
        onFocusExterior={handleFocusExteriorRoom}
        onPrev={() => handleCycleRoom(-1)}
        onNext={() => handleCycleRoom(1)}
      />

      {/* Guided cinematic walkthrough overlay */}
      {walkthroughActive && (
        <WalkthroughBar
          stops={WALKTHROUGH_STOPS}
          currentIndex={walkthroughIndex}
          playing={walkthroughPlaying}
          lightingMode={lightingMode}
          onTogglePlay={() => setWalkthroughPlaying((p) => !p)}
          onPrev={() => {
            const prevIdx =
              (walkthroughIndex - 1 + WALKTHROUGH_STOPS.length) % WALKTHROUGH_STOPS.length;
            applyWalkthroughStop(prevIdx);
          }}
          onNext={() => {
            const nextIdx = (walkthroughIndex + 1) % WALKTHROUGH_STOPS.length;
            applyWalkthroughStop(nextIdx);
          }}
          onJump={(idx) => applyWalkthroughStop(idx)}
          onExit={() => {
            stopWalkthrough();
            flyTo(HERO_CAMERA, 1.25);
          }}
        />
      )}

      {/* Subtle interaction toast (e.g., clicking a hinged door) */}
      {toast && (
        <div
          role="status"
          className={`pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 animate-fadeIn rounded-full border px-4 py-1.5 text-[11px] font-medium tracking-[0.08em] backdrop-blur-xl shadow-md ${
            isNight
              ? 'border-white/15 bg-stone-950/80 text-brass-light'
              : 'border-stone-900/10 bg-white/85 text-stone-800'
          }`}
        >
          {toast}
        </div>
      )}

      {/* Subtle bottom-left architectural legend (wide desktop only so dock never collides) */}
      {!roomsDrawerOpen && !walkthroughActive && (
        <div
          className={`pointer-events-none fixed bottom-7 left-6 z-20 hidden rounded-full border px-3.5 py-1.5 text-[9px] tracking-[0.14em] uppercase backdrop-blur-md xl:block transition-colors duration-500 ${
            isNight
              ? 'border-white/10 bg-stone-950/60 text-stone-300'
              : 'border-stone-900/10 bg-white/70 text-stone-600'
          }`}
        >
          Orbit · Zoom · Pan · Click Rooms & Doors
        </div>
      )}

      {/* Floating bottom control dock */}
      <BottomDock
        floorMode={floorMode}
        lightingMode={lightingMode}
        terraceVisible={terraceVisible}
        exploded={exploded}
        hotspotsVisible={hotspotsVisible}
        onSelectFloor={handleSelectFloor}
        onToggleTerrace={handleToggleTerrace}
        onToggleExploded={handleToggleExploded}
        onToggleHotspots={() => setHotspotsVisible((v) => !v)}
        onResetCamera={handleResetCamera}
      />
    </main>
  );
}

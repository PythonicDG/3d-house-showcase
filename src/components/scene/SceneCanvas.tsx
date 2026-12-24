'use client';

import React, { Component, ReactNode, Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraPreset, FloorMode, LightingMode, RoomInfo, ViewMode } from '@/types/showcase';
import { ROOMS } from '@/data/houseData';
import { SceneEnvironment } from './SceneEnvironment';
import { HouseModel } from './HouseModel';
import { CameraRig } from './CameraRig';
import { RoomHotspots } from './RoomHotspots';

interface SceneCanvasProps {
  floorMode: FloorMode;
  viewMode: ViewMode;
  lightingMode: LightingMode;
  terraceVisible: boolean;
  exploded: boolean;
  hotspotsVisible: boolean;
  selectedRoomId: string | null;
  cameraRequest: {
    preset: CameraPreset;
    duration?: number;
    seq: number;
  };
  onSelectRoom: (room: RoomInfo) => void;
  onDoorToggle: (doorName: string, isOpen: boolean) => void;
  onUserInteract: () => void;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-stone-950 p-8 text-center text-stone-200">
          <div className="max-w-md space-y-3">
            <h2 className="font-serif text-2xl">3D View Unavailable</h2>
            <p className="text-sm text-stone-400">
              WebGL encountered an issue while rendering the bungalow model ({this.state.message}).
              Please ensure hardware acceleration is enabled and reload the page.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneCanvas({
  floorMode,
  viewMode,
  lightingMode,
  terraceVisible,
  exploded,
  hotspotsVisible,
  selectedRoomId,
  cameraRequest,
  onSelectRoom,
  onDoorToggle,
  onUserInteract,
}: SceneCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  return (
    <CanvasErrorBoundary>
      <div className="relative h-full w-full">
        {contextLost && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950/90 text-stone-200">
            <p className="text-sm tracking-wide">
              WebGL context was interrupted. Please refresh the page to restore the 3D view.
            </p>
          </div>
        )}
        <Canvas
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={{ position: [25.8, 10.6, 21.2], fov: 37, near: 0.2, far: 260 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            canvas.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
        >
          <SceneEnvironment
            lightingMode={lightingMode}
            floorMode={floorMode}
            exploded={exploded}
          />

          <Suspense fallback={null}>
            <HouseModel
              floorMode={floorMode}
              viewMode={viewMode}
              lightingMode={lightingMode}
              terraceVisible={terraceVisible}
              exploded={exploded}
              onSelectRoom={onSelectRoom}
              onDoorToggle={onDoorToggle}
            />
            <RoomHotspots
              rooms={ROOMS}
              visible={hotspotsVisible}
              floorMode={floorMode}
              terraceVisible={terraceVisible}
              exploded={exploded}
              lightingMode={lightingMode}
              selectedRoomId={selectedRoomId}
              onSelectRoom={onSelectRoom}
            />
          </Suspense>

          <CameraRig
            cameraRequest={cameraRequest}
            viewMode={viewMode}
            exploded={exploded}
            onUserInteract={onUserInteract}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

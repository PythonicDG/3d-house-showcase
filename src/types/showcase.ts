export type FloorMode = 'all' | 'ground' | 'first' | 'terrace';

export type ViewMode = 'exterior' | 'interior';

export type LightingMode = 'day' | 'night';

export type RoomFloor = 'ground' | 'first' | 'terrace';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export interface RoomInfo {
  id: string;
  name: string;
  code: string;
  floor: RoomFloor;
  floorLabel: string;
  dimensions: string;
  areaSqm: number;
  description: string;
  features: string[];
  hotspot: [number, number, number];
  /** Node / mesh names inside house.glb that map to this room on direct click */
  matchNodes: string[];
  /** Exact Y-up XZ footprint [minX, maxX, minZ, maxZ] for open-floor click hit-testing */
  boundsXZ: [number, number, number, number];
  /** Exterior cutaway camera preset framing this room */
  focusCamera: CameraPreset;
  /** Eye-level camera preset standing inside this room */
  interiorCamera: CameraPreset;
}

export interface WalkthroughStop {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  floorMode: FloorMode;
  viewMode: ViewMode;
  exploded?: boolean;
  terraceVisible?: boolean;
  camera: CameraPreset;
  durationSec: number;
  holdSec: number;
}

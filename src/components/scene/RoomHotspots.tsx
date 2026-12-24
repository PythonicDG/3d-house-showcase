'use client';

import { Html } from '@react-three/drei';
import { FloorMode, LightingMode, RoomInfo } from '@/types/showcase';

interface RoomHotspotsProps {
  rooms: RoomInfo[];
  visible: boolean;
  floorMode: FloorMode;
  terraceVisible: boolean;
  exploded: boolean;
  lightingMode: LightingMode;
  selectedRoomId: string | null;
  onSelectRoom: (room: RoomInfo) => void;
}

export function RoomHotspots({
  rooms,
  visible,
  floorMode,
  terraceVisible,
  exploded,
  lightingMode,
  selectedRoomId,
  onSelectRoom,
}: RoomHotspotsProps) {
  if (!visible) return null;

  const isNight = lightingMode === 'night';

  const visibleRooms = rooms.filter((room) => {
    if (room.floor === 'terrace' && !terraceVisible) return false;
    if (floorMode === 'all') return true;
    return room.floor === floorMode;
  });

  // Match exact exploded offsets in HouseModel.tsx
  return (
    <>
      {visibleRooms.map((room) => {
        const yOffset = exploded
          ? room.floor === 'first'
            ? 4.5
            : room.floor === 'terrace'
            ? 9.0
            : 0
          : 0;
        const pos: [number, number, number] = [
          room.hotspot[0],
          room.hotspot[1] + yOffset,
          room.hotspot[2],
        ];
        const isActive = selectedRoomId === room.id;

        return (
          <Html
            key={room.id}
            position={pos}
            center
            zIndexRange={[20, 0]}
            style={{ pointerEvents: 'auto' }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectRoom(room);
              }}
              className="group relative flex items-center gap-1.5 focus:outline-none"
              aria-label={`Inspect ${room.name}`}
            >
              {/* Crisp hairline anchor dot */}
              <span
                className={`relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'scale-110 border-white bg-brass shadow-lg'
                    : isNight
                    ? 'border-brass-light/85 bg-stone-950/85 shadow-md group-hover:scale-110 group-hover:bg-brass'
                    : 'border-white bg-stone-900/80 shadow-md group-hover:scale-110 group-hover:bg-brass'
                }`}
              >
                {!isActive && (
                  <span
                    className={`pointer-events-none absolute inset-0 rounded-full animate-pulseRing ${
                      isNight ? 'bg-brass-light/40' : 'bg-white/60'
                    }`}
                  />
                )}
                <span
                  className={`h-1 w-1 rounded-full ${
                    isActive ? 'bg-white' : isNight ? 'bg-brass-light' : 'bg-white'
                  }`}
                />
              </span>

              {/* Floating architectural room callout label */}
              <span
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[9.5px] font-medium tracking-[0.06em] shadow-sm backdrop-blur-md transition-all duration-200 ${
                  isActive
                    ? 'border-brass-light/70 bg-brass text-white shadow-md'
                    : isNight
                    ? 'border-white/15 bg-stone-950/85 text-stone-100 group-hover:border-brass-light/60 group-hover:bg-stone-900/95'
                    : 'border-stone-900/10 bg-white/90 text-stone-900 group-hover:border-brass/50 group-hover:bg-white'
                }`}
              >
                <span>{room.name}</span>
                <span
                  className={`hidden text-[8.5px] tabular-nums sm:inline ${
                    isActive
                      ? 'text-white/80'
                      : isNight
                      ? 'text-brass-light/90'
                      : 'text-stone-500'
                  }`}
                >
                  {room.areaSqm.toFixed(0)}m²
                </span>
              </span>
            </button>
          </Html>
        );
      })}
    </>
  );
}

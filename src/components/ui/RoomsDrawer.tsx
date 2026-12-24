'use client';

import { X } from 'lucide-react';
import { LightingMode, RoomFloor, RoomInfo } from '@/types/showcase';

interface RoomsDrawerProps {
  open: boolean;
  rooms: RoomInfo[];
  selectedRoomId: string | null;
  lightingMode: LightingMode;
  onClose: () => void;
  onSelectRoom: (room: RoomInfo) => void;
}

const GROUPS: Array<{ key: RoomFloor; label: string }> = [
  { key: 'ground', label: 'Ground Floor' },
  { key: 'first', label: 'First Floor' },
  { key: 'terrace', label: 'Terrace Level' },
];

export function RoomsDrawer({
  open,
  rooms,
  selectedRoomId,
  lightingMode,
  onClose,
  onSelectRoom,
}: RoomsDrawerProps) {
  if (!open) return null;

  const isNight = lightingMode === 'night';
  const surface = isNight
    ? 'bg-stone-950/85 text-stone-100 border-white/15'
    : 'bg-white/90 text-stone-900 border-stone-900/10';

  return (
    <aside
      aria-label="Room directory"
      className={`fixed inset-x-3 bottom-20 z-30 max-h-[60vh] overflow-y-auto animate-fadeIn rounded-2xl border p-5 backdrop-blur-2xl shadow-2xl transition-colors duration-500 sm:inset-x-auto sm:bottom-auto sm:left-6 sm:top-24 sm:max-h-[calc(100vh-11rem)] sm:w-[290px] ${surface}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className={`text-[10px] uppercase tracking-[0.22em] ${isNight ? 'text-brass-light' : 'text-brass-dark'}`}>
            Floor Plan Index
          </p>
          <h2 className="font-serif text-xl font-medium">Explore Spaces</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close room index"
          className={`rounded-full p-1.5 transition-colors ${
            isNight
              ? 'text-stone-400 hover:bg-white/10 hover:text-white'
              : 'text-stone-500 hover:bg-stone-900/5 hover:text-stone-900'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const items = rooms.filter((r) => r.floor === group.key);
          return (
            <div key={group.key}>
              <p
                className={`mb-2 text-[9px] font-medium uppercase tracking-[0.24em] ${
                  isNight ? 'text-stone-500' : 'text-stone-400'
                }`}
              >
                {group.label}
              </p>
              <div className="space-y-1">
                {items.map((room) => {
                  const active = selectedRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => onSelectRoom(room)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all duration-200 ${
                        active
                          ? isNight
                            ? 'bg-brass-light/20 text-brass-light'
                            : 'bg-brass/15 text-stone-950'
                          : isNight
                          ? 'hover:bg-white/5 text-stone-200'
                          : 'hover:bg-stone-900/[0.04] text-stone-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-medium">{room.name}</div>
                        <div className={`text-[10px] tabular-nums ${isNight ? 'text-stone-500' : 'text-stone-400'}`}>
                          {room.dimensions}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] tabular-nums ${
                          active
                            ? isNight
                              ? 'text-brass-light'
                              : 'text-brass-dark'
                            : isNight
                            ? 'text-stone-500'
                            : 'text-stone-400'
                        }`}
                      >
                        {room.areaSqm.toFixed(0)} m²
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p
        className={`mt-5 border-t pt-3 text-[10px] leading-relaxed ${
          isNight ? 'border-white/10 text-stone-500' : 'border-stone-900/10 text-stone-400'
        }`}
      >
        Tip: Click directly on any room or door inside the 3D house to inspect details or swing doors open.
      </p>
    </aside>
  );
}

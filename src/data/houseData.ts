import { CameraPreset, FloorMode, RoomFloor, RoomInfo, WalkthroughStop } from '@/types/showcase';

/**
 * Exact architectural bounds extracted from public/models/house.glb (Three.js Y-up, meters):
 *   Overall house footprint: X = [0.0 .. 9.0], Z = [-12.0 .. 1.83], Y = [0.0 .. 10.05]
 *   Plot / ground plane:     X = [-6.0 .. 15.0], Z = [-18.0 .. 10.0] (21m x 28m)
 *   House center:            (4.5, 4.4, -4.5)
 *   Front porch & entry:     +Z facade at X ≈ 5.03, Z ≈ 3.28
 */

export const HOUSE_CENTER: [number, number, number] = [4.5, 4.0, -4.5];

export const HERO_CAMERA: CameraPreset = {
  position: [23.5, 8.8, 18.8],
  target: [4.5, 4.1, -3.8],
  fov: 37,
};

export const FLOOR_CAMERAS: Record<FloorMode, CameraPreset> = {
  all: HERO_CAMERA,
  ground: {
    position: [13.5, 15.5, 8.5],
    target: [4.5, 1.3, -4.2],
    fov: 38,
  },
  first: {
    position: [13.8, 17.8, 8.2],
    target: [4.5, 4.5, -4.2],
    fov: 38,
  },
  terrace: {
    position: [16.0, 14.5, 8.8],
    target: [4.3, 7.6, -4.9],
    fov: 38,
  },
};

export const EXPLODED_CAMERA: CameraPreset = {
  position: [25.5, 15.5, 19.5],
  target: [4.5, 7.6, -4.4],
  fov: 38,
};

export const INTERIOR_HOME_CAMERA: CameraPreset = {
  position: [2.1, 2.25, -3.7],
  target: [7.0, 1.65, -5.2],
  fov: 52,
};

export const ROOMS: RoomInfo[] = [
  // ---- GROUND FLOOR ----
  {
    id: 'gf-porch',
    name: 'Arrival Porch',
    code: 'G-01',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '3.26 × 2.00 m',
    areaSqm: 6.5,
    description:
      'Covered entrance veranda anchored by sculpted stone columns, warm teak slat screening, recessed soffit downlights, and illuminated floating entry steps.',
    features: ['Teak slat screen', 'Recessed LED soffit', 'Granite plinth steps', 'Wall sconces'],
    hotspot: [5.03, 2.1, 3.1],
    matchNodes: ['GF_Porch', 'EXT_Mod_PorchSoffit', 'EXT_Mod_PorchPiers', 'EXT_Mod_EntryScreen'],
    boundsXZ: [3.2, 6.85, 1.75, 4.8],
    focusCamera: { position: [10.8, 4.0, 11.2], target: [5.0, 1.9, 2.0], fov: 40 },
    interiorCamera: { position: [5.2, 1.95, 5.8], target: [5.1, 1.75, 1.2], fov: 48 },
  },
  {
    id: 'gf-drawing',
    name: 'Drawing Room & Puja',
    code: 'G-02',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '4.27 × 4.83 m',
    areaSqm: 20.6,
    description:
      'Formal reception lounge immediately off the main entry door, featuring plush neutral seating, a walnut entertainment wall, and a serene backlit marble Puja Mandir.',
    features: ['Backlit Puja Mandir', 'Carved Jali screen', 'Walnut TV wall', 'Cross-ventilated windows'],
    hotspot: [6.64, 2.0, -0.34],
    matchNodes: ['GF_DrgRoom_Puja', 'Drg_', 'Puja_'],
    boundsXZ: [4.45, 8.8, -3.25, 1.7],
    focusCamera: { position: [12.5, 9.2, 5.5], target: [6.5, 1.5, -0.5], fov: 38 },
    interiorCamera: { position: [5.1, 1.9, 1.2], target: [7.2, 1.45, -1.6], fov: 54 },
  },
  {
    id: 'gf-kitchen',
    name: 'Modular Kitchen',
    code: 'G-03',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '4.12 × 4.83 m',
    areaSqm: 19.9,
    description:
      'Generous L-shaped culinary workspace finished in sage and warm cream cabinetry, dark granite countertops, integrated under-cabinet LED strips, and full-height refrigeration.',
    features: ['Sage & cream cabinetry', 'Dark granite worktop', 'Built-in hob & chimney', 'Under-cabinet lighting'],
    hotspot: [2.29, 2.05, -0.8],
    matchNodes: ['GF_Kitchen', 'Kit_'],
    boundsXZ: [0.2, 4.45, -3.25, 1.7],
    focusCamera: { position: [-4.5, 9.4, 5.8], target: [2.3, 1.5, -0.8], fov: 38 },
    interiorCamera: { position: [3.9, 1.95, 1.2], target: [1.5, 1.4, -1.6], fov: 54 },
  },
  {
    id: 'gf-living',
    name: 'Living & Dining Hall',
    code: 'G-04',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '8.54 × 3.80 m',
    areaSqm: 32.5,
    description:
      'Double-zone family heart combining a formal dining table under three warm globe pendants with a sunlit seating bay, marble coffee table, and sculptural vanity alcove.',
    features: ['Three globe pendants', 'Six-seat dining table', 'Marble coffee table', 'Powder vanity niche'],
    hotspot: [5.92, 2.1, -5.28],
    matchNodes: ['GF_LivDin', 'Liv_'],
    boundsXZ: [0.2, 8.8, -7.25, -3.25],
    focusCamera: { position: [14.0, 10.5, -2.5], target: [5.5, 1.5, -5.2], fov: 40 },
    interiorCamera: { position: [2.1, 2.25, -3.7], target: [7.0, 1.65, -5.2], fov: 52 },
  },
  {
    id: 'gf-bedroom',
    name: 'Ground Bedroom',
    code: 'G-05',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '4.12 × 3.44 m',
    areaSqm: 14.2,
    description:
      'Tranquil guest or elders suite tucked in the quieter rear corner with a full king bed, twin bedside sconces, floor-to-ceiling wardrobe, and dedicated study desk.',
    features: ['King bed with olive accents', 'Built-in wardrobe', 'Study desk', 'Soft draped curtains'],
    hotspot: [2.29, 2.0, -9.04],
    matchNodes: ['GF_BedRoom', 'Bed_'],
    boundsXZ: [0.2, 4.45, -10.85, -7.25],
    focusCamera: { position: [-4.8, 9.6, -12.5], target: [2.3, 1.5, -9.0], fov: 38 },
    interiorCamera: { position: [3.95, 1.85, -7.8], target: [1.5, 1.35, -9.6], fov: 54 },
  },
  {
    id: 'gf-bath',
    name: 'Ground Bath & WC',
    code: 'G-06',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '2.00 × 1.20 m + WC',
    areaSqm: 3.7,
    description:
      'Separated bath and WC wet zones finished in cool slip-resistant ceramic tiles, frameless glass shower partition, and high-level clerestory ventilation.',
    features: ['Glass shower screen', 'Separated WC suite', 'Ceramic wet flooring', 'Natural ventilation'],
    hotspot: [7.91, 1.85, -8.6],
    matchNodes: ['GF_Bath_WC', 'GF_Bath_Fixtures', 'GF_Bath_Fixtures_Transparent', 'GF_WC_Fixtures'],
    boundsXZ: [6.7, 8.8, -9.95, -7.25],
    focusCamera: { position: [14.2, 8.8, -10.5], target: [7.9, 1.4, -8.6], fov: 38 },
    interiorCamera: { position: [6.4, 1.8, -8.9], target: [8.2, 1.35, -9.3], fov: 54 },
  },
  {
    id: 'gf-store',
    name: 'Utility & Store Room',
    code: 'G-07',
    floor: 'ground',
    floorLabel: 'Ground Floor',
    dimensions: '3.22 × 1.75 m',
    areaSqm: 5.6,
    description:
      'Dedicated back-of-house storage chamber with heavy-duty vertical steel racking, organized storage bins, and direct secondary exterior yard access.',
    features: ['Multi-tier shelving', 'Dedicated yard door', 'Matte stone flooring', 'Window ventilation'],
    hotspot: [8.29, 1.8, -10.95],
    matchNodes: ['GF_Store', 'Store_Racks', 'Store_Bins'],
    boundsXZ: [5.5, 8.8, -11.9, -9.95],
    focusCamera: { position: [13.5, 8.6, -15.5], target: [7.8, 1.4, -10.9], fov: 38 },
    interiorCamera: { position: [6.6, 1.85, -10.9], target: [8.5, 1.35, -10.9], fov: 54 },
  },

  // ---- FIRST FLOOR ----
  {
    id: 'ff-bedne',
    name: 'Master Suite (Front)',
    code: 'F-01',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '4.27 × 4.83 m',
    areaSqm: 20.6,
    description:
      'Expansive primary bedroom overlooking the street facade with private balcony access, upholstered king bed, media wall, warm bedside lamps, and generous fitted wardrobe.',
    features: ['Private balcony access', 'King upholstered bed', 'Wall-mounted TV', 'Fitted walnut wardrobe'],
    hotspot: [6.64, 5.2, -0.83],
    matchNodes: ['FF_BedNE', 'FFNE_'],
    boundsXZ: [4.45, 8.8, -3.28, 1.7],
    focusCamera: { position: [13.5, 12.2, 5.2], target: [6.6, 4.7, -0.8], fov: 38 },
    interiorCamera: { position: [5.0, 5.05, 1.0], target: [7.2, 4.5, -1.6], fov: 54 },
  },
  {
    id: 'ff-bedsw',
    name: 'Garden Bedroom (Rear)',
    code: 'F-02',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '4.12 × 2.84 m',
    areaSqm: 11.7,
    description:
      'Serene upper-level bedroom paired with a private study workstation, built-in wardrobe, and natural cross-breeze above the rear garden setback.',
    features: ['Integrated study desk', 'Twin warm lamps', 'Fitted wardrobe', 'Quiet rear aspect'],
    hotspot: [2.29, 5.2, -8.7],
    matchNodes: ['FF_BedSW', 'FFSW_'],
    boundsXZ: [0.2, 4.45, -10.2, -7.25],
    focusCamera: { position: [-5.0, 12.6, -12.0], target: [2.3, 4.7, -8.7], fov: 38 },
    interiorCamera: { position: [3.9, 5.0, -7.6], target: [1.5, 4.45, -9.2], fov: 54 },
  },
  {
    id: 'ff-passage',
    name: 'Upper Lounge Gallery',
    code: 'F-03',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '6.64 × 3.80 m',
    areaSqm: 25.2,
    description:
      'Sun-drenched upper landing connecting both bedroom suites and staircases, styled with a cushioned bench, slim console, framed artwork, and potted indoor greenery.',
    features: ['Daylit picture window', 'Upholstered bench', 'Gallery wall art', 'Stairwell guard rail'],
    hotspot: [7.3, 5.2, -4.92],
    matchNodes: ['FF_Passage', 'FFP_'],
    boundsXZ: [2.2, 8.8, -7.25, -3.28],
    focusCamera: { position: [14.2, 13.0, -3.5], target: [6.8, 4.8, -5.0], fov: 38 },
    interiorCamera: { position: [3.8, 5.15, -4.9], target: [8.0, 4.7, -4.9], fov: 54 },
  },
  {
    id: 'ff-bath-n',
    name: 'Upper Bath & WC (North)',
    code: 'F-04',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '2.00 × 1.20 m + WC',
    areaSqm: 3.7,
    description:
      'Upper-level bath and WC wet core aligned directly over the ground floor plumbing stack, equipped with frameless glass shower enclosure and clerestory ventilation.',
    features: ['Glass shower screen', 'Separated WC suite', 'Aligned wet stack', 'Natural daylight'],
    hotspot: [7.89, 5.05, -8.65],
    matchNodes: ['FF_BathN_Fixtures', 'FF_BathN_Fixtures_Transparent', 'FF_WCN_Fixtures'],
    boundsXZ: [6.7, 8.8, -9.95, -7.25],
    focusCamera: { position: [14.0, 11.4, -10.4], target: [7.9, 4.6, -8.6], fov: 38 },
    interiorCamera: { position: [6.3, 5.0, -8.9], target: [8.2, 4.5, -9.3], fov: 54 },
  },
  {
    id: 'ff-bath-sw',
    name: 'Attached Bath & WC (SW)',
    code: 'F-05',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '1.20 × 1.50 m + WC',
    areaSqm: 3.4,
    description:
      'Dedicated ensuite bath and WC serving the rear Garden Bedroom, finished with crisp white sanitaryware, glass shower partition, and exterior ventilator.',
    features: ['Ensuite convenience', 'Glass shower screen', 'Dedicated WC cabin', 'Ventilated window'],
    hotspot: [1.35, 5.05, -11.35],
    matchNodes: ['FF_BathSW_Fixtures', 'FF_BathSW_Fixtures_Transparent', 'FF_WCSW_Fixtures'],
    boundsXZ: [0.2, 3.2, -11.9, -10.2],
    focusCamera: { position: [-4.5, 11.5, -15.5], target: [1.4, 4.6, -11.3], fov: 38 },
    interiorCamera: { position: [1.4, 5.0, -9.8], target: [1.2, 4.5, -11.6], fov: 54 },
  },
  {
    id: 'ff-balc-se',
    name: 'Front & Corner Balcony',
    code: 'F-06',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '4.35 × 5.06 m',
    areaSqm: 22.0,
    description:
      'Wrap-around outdoor terrace deck framed by stainless-spigot frameless glass balustrades, architectural teak louvers, and intimate bistro seating.',
    features: ['Frameless glass railing', 'Vertical teak louvers', 'Bistro seating pair', 'Porch deck extension'],
    hotspot: [1.71, 4.65, -0.71],
    matchNodes: [
      'FF_Balcony_SE',
      'FF_Balcony_SE_Glass',
      'FF_Balcony_Porch',
      'FF_Balcony_Porch_Glass',
      'FF_BalcSE_',
    ],
    boundsXZ: [-0.05, 6.75, -3.28, 3.9],
    focusCamera: { position: [-4.5, 8.8, 8.8], target: [2.8, 4.5, 0.5], fov: 40 },
    interiorCamera: { position: [4.8, 5.2, 3.3], target: [1.8, 4.6, -1.2], fov: 52 },
  },
  {
    id: 'ff-balc-nw',
    name: 'Rear Sunset Balcony',
    code: 'F-07',
    floor: 'first',
    floorLabel: 'First Floor',
    dimensions: '4.50 × 1.98 m',
    areaSqm: 8.9,
    description:
      'Sheltered northwest balcony shaded by vertical timber slats and an overhead pergola beam, offering quiet morning coffee seating and planter boxes.',
    features: ['Timber pergola shade', 'Privacy louver screen', 'Planter greenery', 'Outdoor bistro set'],
    hotspot: [6.74, 4.65, -11.01],
    matchNodes: ['FF_Balcony_NW', 'FF_Balcony_NW_Glass', 'FF_BalcNW_'],
    boundsXZ: [4.45, 9.05, -12.05, -9.95],
    focusCamera: { position: [12.5, 9.2, -17.5], target: [6.7, 4.6, -10.8], fov: 40 },
    interiorCamera: { position: [5.0, 5.2, -10.8], target: [7.8, 4.6, -11.2], fov: 52 },
  },

  // ---- TERRACE FLOOR ----
  {
    id: 'tr-lounge',
    name: 'Rooftop Terrace Lounge',
    code: 'T-01',
    floor: 'terrace',
    floorLabel: 'Terrace Level',
    dimensions: '8.54 × 13.37 m',
    areaSqm: 114.2,
    description:
      'Expansive open-air sky deck with matte anti-skid terrace pavers, crisp perimeter parapet wall, an L-shaped outdoor lounge with slatted teak coffee table, and dramatic stair-tower lantern.',
    features: ['Open sky deck', 'L-shaped outdoor sofa', 'Slatted teak table', 'Illuminated stair tower'],
    hotspot: [6.16, 7.65, -5.2],
    matchNodes: [
      'TR_Furniture',
      'TR_CoffeeTable',
      'TR_Pillows',
      'TR_Rug',
      'TR_SofaE',
      'TR_SofaN',
      'TR_Floor',
      'TR_Slab',
      'TR_Parapet',
      'TR_StairTower',
      'TR_Tower_Ribs',
      'TR_CutOut_Guard',
    ],
    boundsXZ: [0.0, 9.0, -12.0, 1.83],
    focusCamera: { position: [14.8, 13.0, 5.5], target: [5.2, 7.6, -5.1], fov: 38 },
    interiorCamera: { position: [2.8, 8.35, -2.5], target: [6.6, 7.35, -5.4], fov: 52 },
  },
];

export const WALKTHROUGH_STOPS: WalkthroughStop[] = [
  {
    id: 'hero',
    title: 'Architectural Arrival',
    subtitle: '01 · Exterior Perspective',
    caption:
      'A crisp modern bungalow balancing stark plastered planes, charcoal framing, warm teak louver screens, and layered planter greenery.',
    floorMode: 'all',
    viewMode: 'exterior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [23.5, 8.8, 18.8], target: [4.5, 4.1, -3.8], fov: 37 },
    durationSec: 2.2,
    holdSec: 4.5,
  },
  {
    id: 'porch',
    title: 'Porch & Threshold',
    subtitle: '02 · Entry Sequence',
    caption:
      'Illuminated granite steps rise to a sheltered veranda featuring sculpted columns, teak soffit slats, and a custom timber pivot-style main door.',
    floorMode: 'all',
    viewMode: 'exterior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [9.8, 3.6, 10.6], target: [5.0, 1.9, 1.9], fov: 40 },
    durationSec: 2.2,
    holdSec: 4.2,
  },
  {
    id: 'drawing',
    title: 'Drawing Room & Puja',
    subtitle: '03 · Ground Floor Interior',
    caption:
      'Stepping past the main threshold reveals a composed formal lounge with a serene backlit marble Puja Mandir beside the walnut media wall.',
    floorMode: 'all',
    viewMode: 'interior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [5.1, 1.9, 1.2], target: [7.2, 1.45, -1.6], fov: 54 },
    durationSec: 2.0,
    holdSec: 4.2,
  },
  {
    id: 'living',
    title: 'Living & Dining Heart',
    subtitle: '04 · Central Gathering Space',
    caption:
      'An expansive 8.5 m open span pairs a walnut-and-steel dining zone beneath warm globe pendants with a relaxed family lounge.',
    floorMode: 'all',
    viewMode: 'interior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [2.1, 2.25, -3.7], target: [7.0, 1.65, -5.2], fov: 52 },
    durationSec: 2.2,
    holdSec: 4.5,
  },
  {
    id: 'kitchen',
    title: 'Modular Kitchen',
    subtitle: '05 · Culinary Studio',
    caption:
      'Sage and warm cream cabinetry framed against dark honed granite worktops with seamless task lighting and generous natural light.',
    floorMode: 'all',
    viewMode: 'interior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [3.9, 1.95, 1.2], target: [1.5, 1.4, -1.6], fov: 54 },
    durationSec: 2.0,
    holdSec: 4.0,
  },
  {
    id: 'exploded',
    title: 'Spatial Anatomy',
    subtitle: '06 · Exploded Section',
    caption:
      'Separating the Ground Floor, First Floor, and Terrace reveals the vertical circulation core, room zoning, and balanced daylighting.',
    floorMode: 'all',
    viewMode: 'exterior',
    terraceVisible: true,
    exploded: true,
    camera: { position: [25.5, 15.5, 19.5], target: [4.5, 7.6, -4.4], fov: 38 },
    durationSec: 2.4,
    holdSec: 4.8,
  },
  {
    id: 'balcony',
    title: 'Upper Suites & Balcony',
    subtitle: '07 · First Floor',
    caption:
      'Frameless glass balustrades and vertical teak louvers enclose serene private outdoor extensions off the primary living level.',
    floorMode: 'first',
    viewMode: 'exterior',
    terraceVisible: false,
    exploded: false,
    camera: { position: [14.2, 11.4, 8.2], target: [4.5, 4.6, -3.5], fov: 38 },
    durationSec: 2.2,
    holdSec: 4.2,
  },
  {
    id: 'terrace',
    title: 'Sky Deck Terrace',
    subtitle: '08 · Rooftop Finale',
    caption:
      'An expansive 114 m² rooftop terrace crowned by an architectural stair tower lantern and a sheltered outdoor lounge.',
    floorMode: 'terrace',
    viewMode: 'exterior',
    terraceVisible: true,
    exploded: false,
    camera: { position: [15.5, 13.8, 7.2], target: [4.8, 7.6, -5.0], fov: 38 },
    durationSec: 2.3,
    holdSec: 5.0,
  },
];

/** Match any clicked mesh name (or ancestor name) to a RoomInfo entry (exact match first) */
export function findRoomByObjectName(names: string[]): RoomInfo | null {
  // Pass 1: exact name match (highest precision)
  for (const raw of names) {
    if (!raw) continue;
    for (const room of ROOMS) {
      if (room.matchNodes.includes(raw)) {
        return room;
      }
    }
  }
  // Pass 2: prefix match (for merged sub-groups)
  for (const raw of names) {
    if (!raw) continue;
    for (const room of ROOMS) {
      if (room.matchNodes.some((m) => m.endsWith('_') && raw.startsWith(m))) {
        return room;
      }
    }
  }
  return null;
}

/**
 * Fallback hit-test for open floor slabs & interior walls using the exact world XZ point.
 * Allows clicking ANY empty room floor area inside GroundFloor, FirstFloor, or TerraceFloor!
 */
export function findRoomByPoint(
  x: number,
  z: number,
  floor: RoomFloor
): RoomInfo | null {
  // Prefer smaller rooms first when balconies/passages touch larger rooms
  const candidates = ROOMS.filter((r) => r.floor === floor).sort(
    (a, b) => a.areaSqm - b.areaSqm
  );
  for (const room of candidates) {
    const [minX, maxX, minZ, maxZ] = room.boundsXZ;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return room;
    }
  }
  return null;
}

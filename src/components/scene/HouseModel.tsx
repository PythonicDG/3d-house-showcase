'use client';

import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { FloorMode, LightingMode, RoomFloor, RoomInfo, ViewMode } from '@/types/showcase';
import { findRoomByObjectName, findRoomByPoint } from '@/data/houseData';

const MODEL_PATH = '/models/house.glb';

interface HouseModelProps {
  floorMode: FloorMode;
  viewMode: ViewMode;
  lightingMode: LightingMode;
  terraceVisible: boolean;
  exploded: boolean;
  onSelectRoom: (room: RoomInfo) => void;
  onDoorToggle?: (doorName: string, isOpen: boolean) => void;
}

interface EmissiveEntry {
  material: THREE.MeshStandardMaterial;
  baseIntensity: number;
}

interface DoorEntry {
  object: THREE.Object3D;
  baseRotY: number;
  openDir: number;
  isOpen: boolean;
}

const GLASS_MAT_NAMES = new Set([
  'Mat_Glass',
  'Mat_Glass_Balustrade',
  'Mat_Int_ShowerGlass',
]);

const METAL_MAT_NAMES = new Set([
  'Mat_Brass',
  'Mat_Steel',
  'Mat_Matte_Black',
  'Mat_Window_Frame',
  'Mat_Int_Fridge',
]);

const POLISHED_STONE_MAT_NAMES = new Set([
  'Mat_Floor_Tile',
  'Mat_Floor_Bath',
  'Mat_Int_Marble',
  'Mat_Granite_Dark',
  'Mat_Stair_Step',
  'Mat_Ceramic_White',
]);

const TIMBER_MAT_NAMES = new Set([
  'Mat_Modern_Teak',
  'Mat_Door_Main',
  'Mat_Door_Wood',
  'Mat_Frame_Wood',
  'Mat_Int_Oak',
  'Mat_Int_Walnut',
  'Mat_Porch_Accent',
]);

const MATTE_ARCH_MAT_NAMES = new Set([
  'Mat_Wall_Exterior',
  'Mat_Wall_Interior',
  'Mat_Parapet',
  'Mat_Column',
  'Mat_Modern_Charcoal',
  'Mat_Plinth_Concrete',
  'Mat_Slab_Concrete',
  'Mat_Planter_Concrete',
  'Mat_Floor_Terrace',
  'Mat_Floor_Porch',
  'Mat_Floor_Balcony',
  'Mat_Floor_Store',
  'Mat_Paver_Walkway',
  'Mat_Ground',
  'Mat_Soil',
]);

/** Crisp vertical architectural corner guides connecting levels during Exploded view */
function ExplodedGuides({ visible, isNight }: { visible: boolean; isNight: boolean }) {
  const matRef = useRef<THREE.LineDashedMaterial>(null);
  const lineRef = useRef<THREE.LineSegments>(null);

  const geometry = useMemo(() => {
    const corners: Array<[number, number]> = [
      [0.0, 1.83],
      [9.0, 1.83],
      [0.0, -12.0],
      [9.0, -12.0],
    ];
    const pts: number[] = [];
    for (const [cx, cz] of corners) {
      pts.push(cx, 0.0, cz, cx, 18.0, cz);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useEffect(() => {
    lineRef.current?.computeLineDistances();
    return () => geometry.dispose();
  }, [geometry]);

  useEffect(() => {
    if (!matRef.current) return;
    gsap.to(matRef.current, {
      opacity: visible ? (isNight ? 0.35 : 0.28) : 0,
      duration: 0.85,
      ease: 'power2.out',
    });
  }, [visible, isNight]);

  return (
    <lineSegments ref={lineRef} geometry={geometry} visible={visible}>
      <lineDashedMaterial
        ref={matRef}
        color={isNight ? '#e0b26b' : '#8c693c'}
        transparent
        opacity={0}
        dashSize={0.32}
        gapSize={0.22}
        depthWrite={false}
      />
    </lineSegments>
  );
}

export function HouseModel({
  floorMode,
  viewMode,
  lightingMode,
  terraceVisible,
  exploded,
  onSelectRoom,
  onDoorToggle,
}: HouseModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { gl } = useThree();

  const refs = useRef<{
    groundFloor?: THREE.Object3D;
    gfFurniture?: THREE.Object3D;
    firstFloor?: THREE.Object3D;
    terraceFloor?: THREE.Object3D;
    trTowerRoof?: THREE.Object3D;
    gfSlabAbove?: THREE.Object3D;
    extElevation?: THREE.Object3D;
    extModern?: THREE.Object3D;
    extLighting?: THREE.Object3D;
    extLandscape?: THREE.Object3D;
    emissives: EmissiveEntry[];
    doors: Map<string, DoorEntry>;
    nightBlend: number;
  }>({
    emissives: [],
    doors: new Map(),
    nightBlend: lightingMode === 'night' ? 1 : 0,
  });

  // One-time GLB enhancement: anisotropic filtering, physically calibrated PBR responses, shadows & pivots
  useEffect(() => {
    const r = refs.current;
    r.groundFloor = scene.getObjectByName('GroundFloor');
    r.gfFurniture = scene.getObjectByName('GF_Furniture');
    r.firstFloor = scene.getObjectByName('FirstFloor');
    r.terraceFloor = scene.getObjectByName('TerraceFloor');
    r.trTowerRoof = scene.getObjectByName('TR_StairTower_Slab_Concrete');
    r.gfSlabAbove = scene.getObjectByName('GF_Slab_Above');
    r.extElevation = scene.getObjectByName('EXT_Elevation_Details');
    r.extModern = scene.getObjectByName('EXT_Modern_Features');
    r.extLighting = scene.getObjectByName('EXT_Lighting_Fixtures');
    r.extLandscape = scene.getObjectByName('EXT_Landscape');

    // Cap anisotropy to 8 for razor-sharp oblique textures (tiles, wood grain, pavers, lawn)
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

    const seenMats = new Set<THREE.Material>();
    const upgradedGlass = new Map<string, THREE.MeshPhysicalMaterial>();
    r.emissives = [];
    r.doors.clear();

    const getPhysicalGlass = (src: THREE.Material) => {
      if (upgradedGlass.has(src.name)) return upgradedGlass.get(src.name)!;
      const isBalustrade = src.name === 'Mat_Glass_Balustrade';
      const isShower = src.name === 'Mat_Int_ShowerGlass';
      const color = isBalustrade ? '#cfe8ef' : isShower ? '#d6eef2' : '#94c5dc';
      const phys = new THREE.MeshPhysicalMaterial({
        name: src.name,
        color: new THREE.Color(color),
        transparent: true,
        opacity: isBalustrade ? 0.28 : isShower ? 0.24 : 0.34,
        depthWrite: false,
        roughness: 0.03,
        metalness: 0.08,
        ior: 1.52,
        reflectivity: 0.92,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        envMapIntensity: isBalustrade ? 2.1 : 2.35,
        side: THREE.DoubleSide,
      });
      upgradedGlass.set(src.name, phys);
      return phys;
    };

    scene.traverse((obj) => {
      if (obj.name.endsWith('_Leaf')) {
        const baseY = obj.rotation.y;
        r.doors.set(obj.name, {
          object: obj,
          baseRotY: baseY,
          openDir: baseY >= 0 ? 1 : -1,
          isOpen: false,
        });
      }

      if (!(obj instanceof THREE.Mesh)) return;

      const origMats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const isGlassOnly = origMats.every((m) => GLASS_MAT_NAMES.has(m.name));
      const isGround = obj.name === 'Ground_Plane';

      // Upgrade architectural glass to crisp MeshPhysicalMaterial with Fresnel & clearcoat reflections
      if (Array.isArray(obj.material)) {
        obj.material = origMats.map((m) => (GLASS_MAT_NAMES.has(m.name) ? getPhysicalGlass(m) : m));
      } else if (GLASS_MAT_NAMES.has(obj.material.name)) {
        obj.material = getPhysicalGlass(obj.material);
      }

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      obj.castShadow = !isGlassOnly && !isGround;
      obj.receiveShadow = !isGlassOnly;

      for (const m of mats) {
        if (seenMats.has(m)) continue;
        seenMats.add(m);

        if (!(m instanceof THREE.MeshStandardMaterial)) continue;

        // Sharpen all textures at grazing viewing angles (tiles, wood grain, concrete, grass)
        if (m.map) m.map.anisotropy = maxAniso;
        if (m.normalMap) m.normalMap.anisotropy = maxAniso;
        if (m.roughnessMap) m.roughnessMap.anisotropy = maxAniso;

        if (GLASS_MAT_NAMES.has(m.name)) {
          // Already configured via getPhysicalGlass
          continue;
        } else if (m.name === 'Mat_Int_Curtain') {
          m.transparent = true;
          m.depthWrite = false;
          m.side = THREE.DoubleSide;
          m.roughness = 0.9;
          m.envMapIntensity = 0.5;
        } else if (m.name === 'Mat_Int_Mirror') {
          m.roughness = 0.02;
          m.metalness = 1.0;
          m.envMapIntensity = 2.4;
        } else if (METAL_MAT_NAMES.has(m.name)) {
          m.envMapIntensity = m.name === 'Mat_Brass' ? 1.95 : 1.45;
        } else if (POLISHED_STONE_MAT_NAMES.has(m.name)) {
          m.envMapIntensity = m.name === 'Mat_Int_Marble' ? 1.65 : m.name === 'Mat_Granite_Dark' ? 1.5 : 1.25;
          if (m.normalMap) {
            m.normalScale.set(0.65, 0.65);
          }
        } else if (TIMBER_MAT_NAMES.has(m.name)) {
          m.envMapIntensity = 1.12;
          if (m.normalMap) {
            m.normalScale.set(0.82, 0.82);
          }
        } else if (MATTE_ARCH_MAT_NAMES.has(m.name)) {
          // Keep plaster, charcoal, concrete & lawn velvety and rich — never plastic
          m.envMapIntensity = m.name === 'Mat_Modern_Charcoal' ? 0.82 : m.name === 'Mat_Ground' ? 0.48 : 0.62;
          if (m.normalMap) {
            const ns = m.name === 'Mat_Wall_Interior' ? 0.42 : m.name === 'Mat_Ground' ? 1.0 : 0.82;
            m.normalScale.set(ns, ns);
          }
        } else if (m.name.startsWith('Mat_Foliage') || m.name === 'Mat_Flower_White') {
          m.side = THREE.DoubleSide;
          m.roughness = 0.58;
          m.envMapIntensity = 0.68;
        } else {
          // Soft fabrics, rugs, pillows, artwork
          m.envMapIntensity = 0.68;
        }

        // Register emissive fixtures so Night mode warmly illuminates them
        if (m.emissive && (m.emissive.r > 0 || m.emissive.g > 0 || m.emissive.b > 0)) {
          r.emissives.push({
            material: m,
            baseIntensity: Math.max(m.emissiveIntensity || 1.0, 1.0),
          });
        }

        m.needsUpdate = true;
      }
    });
  }, [scene, gl]);

  // Smooth staggered GSAP floor separation & automatic roof hiding per floor mode
  useEffect(() => {
    const r = refs.current;
    const isCutaway = floorMode === 'ground' || floorMode === 'first';
    const showAllFloors = floorMode === 'all';

    // Keep Ground Floor shell grounded underneath First Floor in 'first' mode (zero floating geometry!)
    const showGF = true;
    const showFF = showAllFloors || floorMode === 'first' || floorMode === 'terrace';
    // Automatically hide Terrace roof over First Floor when inspecting Ground or First Floor
    const showTR =
      terraceVisible && (showAllFloors || floorMode === 'terrace');

    if (r.groundFloor) r.groundFloor.visible = showGF;
    if (r.gfFurniture) {
      // Hide GF furniture while looking down at First Floor shell for crisp visual clarity
      r.gfFurniture.visible = floorMode !== 'first';
    }
    if (r.firstFloor) r.firstFloor.visible = showFF;
    if (r.terraceFloor) r.terraceFloor.visible = showTR;

    // Automatically hide roof over Ground Floor (GF_Slab_Above) in Ground cutaway mode
    if (r.gfSlabAbove) {
      r.gfSlabAbove.visible = !(floorMode === 'ground' && viewMode === 'exterior');
    }

    // Automatically hide stair tower roof cap in Terrace exploration mode so landing is open
    if (r.trTowerRoof) {
      r.trTowerRoof.visible =
        terraceVisible && !(floorMode === 'terrace' && viewMode === 'exterior');
    }

    const showFacadeWraps = !isCutaway && !exploded && terraceVisible;
    if (r.extElevation) r.extElevation.visible = showFacadeWraps;
    if (r.extModern) r.extModern.visible = showFacadeWraps;
    if (r.extLighting) r.extLighting.visible = showFacadeWraps;
    if (r.extLandscape) r.extLandscape.visible = true;

    const targetGF = 0;
    const targetSlab = exploded ? 1.95 : 0;
    const targetFF = exploded ? 4.5 : 0;
    const targetTR = exploded ? 9.0 : 0;

    // Gentle staggered motion reads like a crafted architectural model separating
    if (r.groundFloor) {
      gsap.to(r.groundFloor.position, {
        y: targetGF,
        duration: 1.1,
        ease: 'power3.inOut',
      });
    }
    if (r.gfSlabAbove) {
      gsap.to(r.gfSlabAbove.position, {
        y: targetSlab,
        duration: 1.15,
        delay: exploded ? 0.04 : 0.08,
        ease: 'power3.inOut',
      });
    }
    if (r.firstFloor) {
      gsap.to(r.firstFloor.position, {
        y: targetFF,
        duration: 1.25,
        delay: exploded ? 0.08 : 0.04,
        ease: 'power3.inOut',
      });
    }
    if (r.terraceFloor) {
      gsap.to(r.terraceFloor.position, {
        y: targetTR,
        duration: 1.35,
        delay: exploded ? 0.14 : 0,
        ease: 'power3.inOut',
      });
    }
  }, [floorMode, viewMode, terraceVisible, exploded]);

  // Smooth Day/Night emissive boost for sconces, LED strips, bollards & pendants
  useEffect(() => {
    const target = lightingMode === 'night' ? 1 : 0;
    const tween = gsap.to(refs.current, {
      nightBlend: target,
      duration: 1.2,
      ease: 'power2.inOut',
    });
    return () => {
      tween.kill();
    };
  }, [lightingMode]);

  useFrame(() => {
    const b = refs.current.nightBlend;
    for (const entry of refs.current.emissives) {
      entry.material.emissiveIntensity = THREE.MathUtils.lerp(
        entry.baseIntensity * 0.22,
        entry.baseIntensity * 1.55,
        b
      );
    }
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const getAncestorNames = (obj: THREE.Object3D): string[] => {
    const names: string[] = [];
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur.name) names.push(cur.name);
      cur = cur.parent;
    }
    return names;
  };

  const resolveRoomFromHit = (obj: THREE.Object3D, point: THREE.Vector3): RoomInfo | null => {
    const names = getAncestorNames(obj);
    const byName = findRoomByObjectName(names);
    if (byName) return byName;

    // Fallback: clicking empty floor tiles, interior walls, or slabs resolves the exact room via XZ point
    const isOpenFloorOrWall =
      names.some((nm) =>
        nm === 'GF_Floors' ||
        nm === 'GF_Walls_Interior' ||
        nm === 'FF_Floors' ||
        nm === 'FF_Walls_Interior' ||
        nm === 'TR_Floor' ||
        nm === 'TR_Slab'
      );
    if (!isOpenFloorOrWall) return null;

    let hitFloor: RoomFloor | null = null;
    if (names.includes('GroundFloor')) hitFloor = 'ground';
    else if (names.includes('FirstFloor')) hitFloor = 'first';
    else if (names.includes('TerraceFloor')) hitFloor = 'terrace';
    if (!hitFloor) return null;

    return findRoomByPoint(point.x, point.z, hitFloor);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const names = getAncestorNames(e.object);

    const doorName = names.find((nm) => refs.current.doors.has(nm));
    if (doorName) {
      const door = refs.current.doors.get(doorName);
      if (door) {
        door.isOpen = !door.isOpen;
        const targetRot = door.isOpen ? door.baseRotY + door.openDir * 0.88 : door.baseRotY;
        gsap.to(door.object.rotation, {
          y: targetRot,
          duration: 0.78,
          ease: 'power2.out',
        });
        onDoorToggle?.(doorName, door.isOpen);
        return;
      }
    }

    const room = resolveRoomFromHit(e.object, e.point);
    if (room) {
      onSelectRoom(room);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    const names = getAncestorNames(e.object);
    const isDoor = names.some((nm) => refs.current.doors.has(nm));
    const room = !isDoor ? resolveRoomFromHit(e.object, e.point) : null;
    if (isDoor || room) {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
  };

  return (
    <group>
      <primitive
        object={scene}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />
      <ExplodedGuides visible={exploded} isNight={lightingMode === 'night'} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

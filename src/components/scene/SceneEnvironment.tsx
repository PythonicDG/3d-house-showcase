'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { FloorMode, LightingMode } from '@/types/showcase';

interface SceneEnvironmentProps {
  lightingMode: LightingMode;
  floorMode: FloorMode;
  exploded: boolean;
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

/**
 * Lightweight architectural atmospheric sky dome with subtle Mie solar/lunar scattering glow.
 * Single draw call, zero external textures, Intel UHD friendly.
 */
const SKY_FRAG = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uBottomColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunGlowStrength;
  uniform float uSunDiscStrength;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos - vec3(4.5, 0.0, -4.0));
    float h = dir.y;

    vec3 col;
    if (h >= 0.0) {
      float midT = smoothstep(0.0, 0.24, h);
      float topT = smoothstep(0.18, 0.85, h);
      col = mix(uHorizonColor, uMidColor, midT);
      col = mix(col, uTopColor, topT);
    } else {
      col = mix(uHorizonColor, uBottomColor, smoothstep(0.0, 0.35, -h));
    }

    // Subtle atmospheric sun/moon halo & soft disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float mieWide = pow(sunDot, 5.0) * 0.22 * uSunGlowStrength;
    float mieTight = pow(sunDot, 42.0) * 0.45 * uSunGlowStrength;
    float disc = smoothstep(0.9985, 0.9996, sunDot) * uSunDiscStrength;
    col += uSunColor * (mieWide + mieTight + disc);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Soft radial ground apron shader that blends seamlessly into the horizon without a harsh edge */
const GROUND_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GROUND_FRAG = /* glsl */ `
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  varying vec3 vWorldPos;
  void main() {
    float dist = length(vWorldPos.xz - vec2(4.5, -4.0));
    float fade = smoothstep(14.0, 58.0, dist);
    vec3 col = mix(uInnerColor, uOuterColor, fade);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DAY_PALETTE = {
  top: new THREE.Color('#4d83ba'),
  mid: new THREE.Color('#8eb4d8'),
  horizon: new THREE.Color('#efe9de'),
  bottom: new THREE.Color('#ded9cf'),
  sunColor: new THREE.Color('#ffe9c2'),
  fog: new THREE.Color('#ebe5da'),
  key: new THREE.Color('#fff2dc'),
  fill: new THREE.Color('#c8ddf5'),
  rim: new THREE.Color('#fff0d6'),
  hemiSky: new THREE.Color('#d2e6f9'),
  hemiGround: new THREE.Color('#9f917c'),
  groundInner: new THREE.Color('#cfc9be'),
  groundOuter: new THREE.Color('#ebe5da'),
  sunDir: new THREE.Vector3(24, 19, 14).normalize(),
};

const NIGHT_PALETTE = {
  top: new THREE.Color('#060c1b'),
  mid: new THREE.Color('#101e3b'),
  horizon: new THREE.Color('#213457'),
  bottom: new THREE.Color('#0c1220'),
  sunColor: new THREE.Color('#b6d0ff'),
  fog: new THREE.Color('#182641'),
  key: new THREE.Color('#a4c2f2'),
  fill: new THREE.Color('#425e91'),
  rim: new THREE.Color('#7ca3dc'),
  hemiSky: new THREE.Color('#243860'),
  hemiGround: new THREE.Color('#191512'),
  groundInner: new THREE.Color('#141c29'),
  groundOuter: new THREE.Color('#1d2e4d'),
  sunDir: new THREE.Vector3(-18, 16, -12).normalize(),
};

/** Subtle deterministic starfield visible only at twilight/night */
function NightStars({ factor }: { factor: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.PointsMaterial>(null);

  const geo = useMemo(() => {
    const count = 480;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const r2 = Math.sin(i * 93.9898 + 11.415) * 24634.6345;
      const u = r1 - Math.floor(r1);
      const v = r2 - Math.floor(r2);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.16 + v * 0.84);
      const rad = 116;
      positions[i * 3] = rad * Math.sin(phi) * Math.cos(theta) + 4.5;
      positions[i * 3 + 1] = rad * Math.cos(phi);
      positions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta) - 4.0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    if (matRef.current) {
      matRef.current.opacity = factor.current * 0.85;
      matRef.current.visible = factor.current > 0.02;
    }
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial
        ref={matRef}
        color="#e6eefc"
        size={0.42}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
      />
    </points>
  );
}

/** Warm architectural practical lights illuminating rooms, porch, balconies & landscape at night */
const PRACTICAL_LIGHTS: Array<{
  pos: [number, number, number];
  color: string;
  intensity: number;
  distance: number;
}> = [
  // Porch entry warm wash
  { pos: [5.0, 3.2, 3.0], color: '#ffcb85', intensity: 16, distance: 11 },
  // Entry bollards
  { pos: [4.0, 0.9, 6.2], color: '#ffd18f', intensity: 6, distance: 7 },
  { pos: [6.0, 0.9, 6.2], color: '#ffd18f', intensity: 6, distance: 7 },
  // Drawing room & Puja
  { pos: [6.7, 2.7, -0.3], color: '#ffce8a', intensity: 13, distance: 9 },
  // Living & Dining pendants
  { pos: [5.6, 2.75, -5.2], color: '#ffd49b', intensity: 16, distance: 11 },
  // Kitchen
  { pos: [2.3, 2.8, -0.8], color: '#ffe3b8', intensity: 10, distance: 8 },
  // Ground bedroom
  { pos: [2.3, 2.65, -9.0], color: '#ffcb8a', intensity: 9, distance: 8 },
  // First floor master suite
  { pos: [6.6, 5.95, -0.8], color: '#ffcd8e', intensity: 14, distance: 10 },
  // First floor garden bedroom
  { pos: [2.3, 5.85, -8.7], color: '#ffcb8a', intensity: 10, distance: 8 },
  // First floor gallery & balcony wash
  { pos: [7.0, 5.95, -4.9], color: '#ffd49e', intensity: 12, distance: 9 },
  { pos: [4.8, 5.5, 2.5], color: '#ffc780', intensity: 11, distance: 9 },
  // Terrace lounge & stair tower lantern
  { pos: [6.0, 8.6, -5.2], color: '#ffce8e', intensity: 14, distance: 11 },
  { pos: [1.3, 8.9, -5.2], color: '#ffd49c', intensity: 11, distance: 9 },
];

export function SceneEnvironment({
  lightingMode,
  floorMode,
  exploded,
}: SceneEnvironmentProps) {
  const { scene, gl } = useThree();
  const nightFactor = useRef(lightingMode === 'night' ? 1 : 0);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const practicalRefs = useRef<Array<THREE.PointLight | null>>([]);
  const sunDirScratch = useRef(new THREE.Vector3());

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: DAY_PALETTE.top.clone() },
          uMidColor: { value: DAY_PALETTE.mid.clone() },
          uHorizonColor: { value: DAY_PALETTE.horizon.clone() },
          uBottomColor: { value: DAY_PALETTE.bottom.clone() },
          uSunDir: { value: DAY_PALETTE.sunDir.clone() },
          uSunColor: { value: DAY_PALETTE.sunColor.clone() },
          uSunGlowStrength: { value: 1.0 },
          uSunDiscStrength: { value: 0.7 },
        },
      }),
    []
  );

  const groundMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GROUND_VERT,
        fragmentShader: GROUND_FRAG,
        uniforms: {
          uInnerColor: { value: DAY_PALETTE.groundInner.clone() },
          uOuterColor: { value: DAY_PALETTE.groundOuter.clone() },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      groundMaterial.dispose();
    };
  }, [skyMaterial, groundMaterial]);

  // Smooth Day/Night cinematic lighting transition
  useEffect(() => {
    const target = lightingMode === 'night' ? 1 : 0;
    const tween = gsap.to(nightFactor, {
      current: target,
      duration: 1.2,
      ease: 'power2.inOut',
    });
    return () => {
      tween.kill();
    };
  }, [lightingMode]);

  useFrame(() => {
    const t = nightFactor.current;

    // Sky gradient + atmospheric scattering
    skyMaterial.uniforms.uTopColor.value.copy(DAY_PALETTE.top).lerp(NIGHT_PALETTE.top, t);
    skyMaterial.uniforms.uMidColor.value.copy(DAY_PALETTE.mid).lerp(NIGHT_PALETTE.mid, t);
    skyMaterial.uniforms.uHorizonColor.value.copy(DAY_PALETTE.horizon).lerp(NIGHT_PALETTE.horizon, t);
    skyMaterial.uniforms.uBottomColor.value.copy(DAY_PALETTE.bottom).lerp(NIGHT_PALETTE.bottom, t);
    skyMaterial.uniforms.uSunColor.value.copy(DAY_PALETTE.sunColor).lerp(NIGHT_PALETTE.sunColor, t);
    skyMaterial.uniforms.uSunDir.value
      .copy(DAY_PALETTE.sunDir)
      .lerp(NIGHT_PALETTE.sunDir, t)
      .normalize();
    skyMaterial.uniforms.uSunGlowStrength.value = THREE.MathUtils.lerp(1.0, 0.55, t);
    skyMaterial.uniforms.uSunDiscStrength.value = THREE.MathUtils.lerp(0.7, 0.9, t);

    // Horizon-matched seamless ground skirt
    groundMaterial.uniforms.uInnerColor.value
      .copy(DAY_PALETTE.groundInner)
      .lerp(NIGHT_PALETTE.groundInner, t);
    groundMaterial.uniforms.uOuterColor.value
      .copy(DAY_PALETTE.groundOuter)
      .lerp(NIGHT_PALETTE.groundOuter, t);

    if (fogRef.current) {
      fogRef.current.color.copy(DAY_PALETTE.fog).lerp(NIGHT_PALETTE.fog, t);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(DAY_PALETTE.horizon).lerp(NIGHT_PALETTE.horizon, t);
    }

    // Subtle tone-mapping exposure adaptation for crisp highlights & open shadows
    gl.toneMappingExposure = THREE.MathUtils.lerp(1.04, 1.14, t);

    // Key sun/moon light
    if (keyLightRef.current) {
      keyLightRef.current.color.copy(DAY_PALETTE.key).lerp(NIGHT_PALETTE.key, t);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(2.55, 0.68, t);
      sunDirScratch.current.copy(DAY_PALETTE.sunDir).lerp(NIGHT_PALETTE.sunDir, t).normalize();
      keyLightRef.current.position.set(
        4.5 + sunDirScratch.current.x * 34,
        Math.max(12, sunDirScratch.current.y * 34),
        -4.0 + sunDirScratch.current.z * 34
      );
    }
    // Cool sky counter-fill
    if (fillLightRef.current) {
      fillLightRef.current.color.copy(DAY_PALETTE.fill).lerp(NIGHT_PALETTE.fill, t);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.72, 0.28, t);
    }
    // Subtle grazing rim light separating white stucco edges against the sky
    if (rimLightRef.current) {
      rimLightRef.current.color.copy(DAY_PALETTE.rim).lerp(NIGHT_PALETTE.rim, t);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(0.42, 0.35, t);
    }
    // Hemisphere sky-to-ground bounce
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(DAY_PALETTE.hemiSky).lerp(NIGHT_PALETTE.hemiSky, t);
      hemiLightRef.current.groundColor.copy(DAY_PALETTE.hemiGround).lerp(NIGHT_PALETTE.hemiGround, t);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.82, 0.24, t);
    }

    // Fade practical architectural lights in smoothly at twilight/night
    for (let i = 0; i < PRACTICAL_LIGHTS.length; i++) {
      const l = practicalRefs.current[i];
      if (l) {
        l.intensity = PRACTICAL_LIGHTS[i].intensity * t;
        l.visible = t > 0.02;
      }
    }
  });

  const isNight = lightingMode === 'night';
  const showInteriorAO = floorMode === 'ground' || floorMode === 'first' || exploded;

  return (
    <>
      <color attach="background" args={[isNight ? '#213457' : '#efe9de']} />
      <fog ref={fogRef} attach="fog" args={['#ebe5da', 44, 122]} />

      {/* Atmospheric sky dome with solar/lunar scattering glow */}
      <mesh material={skyMaterial} position={[4.5, 0, -4.0]} frustumCulled={false}>
        <sphereGeometry args={[128, 36, 22]} />
      </mesh>
      <NightStars factor={nightFactor} />

      {/* Procedural IBL environment (rich multi-panel lighting, zero external HDRI fetch) */}
      <Environment resolution={256} frames={1} environmentIntensity={isNight ? 0.25 : 0.78}>
        {/* Warm primary solar specular panel */}
        <Lightformer
          form="rect"
          intensity={isNight ? 0.5 : 2.3}
          color={isNight ? '#6889c4' : '#fff4e0'}
          scale={[26, 12, 1]}
          position={[20, 14, 16]}
          target={[0, 0, 0]}
        />
        {/* Crisp zenith sky ring */}
        <Lightformer
          form="ring"
          intensity={isNight ? 0.28 : 1.35}
          color={isNight ? '#203663' : '#b8d7f5'}
          scale={28}
          position={[0, 22, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Soft horizon architectural reflection strip */}
        <Lightformer
          form="rect"
          intensity={isNight ? 0.2 : 0.9}
          color={isNight ? '#2a3d61' : '#f2ede4'}
          scale={[42, 6, 1]}
          position={[0, 3, -24]}
          target={[0, 0, 0]}
        />
        {/* Cool shadow-side fill */}
        <Lightformer
          form="rect"
          intensity={isNight ? 0.2 : 0.85}
          color={isNight ? '#2f456e' : '#cfe0f5'}
          scale={[26, 10, 1]}
          position={[-18, 9, -10]}
          target={[0, 0, 0]}
        />
        {/* Warm ground bounce */}
        <Lightformer
          form="rect"
          intensity={isNight ? 0.08 : 0.48}
          color="#a8977e"
          scale={[46, 46, 1]}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Primary Sun / Moon directional light — tightly fitted soft shadow frustum for Intel UHD */}
      <directionalLight
        ref={keyLightRef}
        position={[24, 24, 16]}
        intensity={2.55}
        color="#fff2dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-15.5}
        shadow-camera-right={15.5}
        shadow-camera-top={15.5}
        shadow-camera-bottom={-15.5}
        shadow-camera-near={6}
        shadow-camera-far={68}
        shadow-bias={-0.00025}
        shadow-normalBias={0.025}
        shadow-radius={4}
      />

      {/* Cool sky counter-fill */}
      <directionalLight
        ref={fillLightRef}
        position={[-18, 14, -14]}
        intensity={0.72}
        color="#c8ddf5"
      />

      {/* Subtle architectural grazing rim light */}
      <directionalLight
        ref={rimLightRef}
        position={[-12, 9, 18]}
        intensity={0.42}
        color="#fff0d6"
      />

      {/* Hemisphere bounce */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#d2e6f9', '#9f917c', 0.82]}
      />

      {/* Practical interior & exterior architectural lights for Night mode */}
      {PRACTICAL_LIGHTS.map((pl, idx) => (
        <pointLight
          key={idx}
          ref={(el) => {
            practicalRefs.current[idx] = el;
          }}
          position={pl.pos}
          color={pl.color}
          intensity={0}
          distance={pl.distance}
          decay={2}
          visible={false}
        />
      ))}

      {/*
        Zero-per-frame-cost Ambient Occlusion via one-shot baked ContactShadows!
        Softly grounds the entire bungalow, porch, planters, bollards & trees onto the plot.
      */}
      <ContactShadows
        position={[4.5, 0.008, -4.0]}
        opacity={isNight ? 0.52 : 0.34}
        scale={32}
        blur={2.1}
        far={11}
        resolution={512}
        frames={1}
        color={isNight ? '#070b14' : '#2d2922'}
      />

      {/* One-shot Ground Floor interior ambient occlusion revealed cleanly in cutaways/exploded view */}
      {showInteriorAO && (
        <ContactShadows
          position={[4.5, 0.608, -4.0]}
          opacity={isNight ? 0.42 : 0.28}
          scale={18}
          blur={1.8}
          far={4.2}
          resolution={256}
          frames={1}
          color={isNight ? '#090c14' : '#3a332b'}
        />
      )}

      {/* Horizon-blended ground apron (eliminates stark plot silhouette edges) */}
      <mesh
        material={groundMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[4.5, -0.104, -4.0]}
        receiveShadow
      >
        <circleGeometry args={[124, 56]} />
      </mesh>
    </>
  );
}

'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import { CameraPreset, ViewMode } from '@/types/showcase';

interface CameraRigProps {
  cameraRequest: {
    preset: CameraPreset;
    duration?: number;
    seq: number;
  };
  viewMode: ViewMode;
  exploded: boolean;
  onUserInteract?: () => void;
}

/**
 * Cinematic camera rig with smooth spherical-arc exterior glides
 * (so orbits sweep gracefully around the bungalow instead of cutting straight through walls),
 * subtle idle architectural settle, and instant user-drag yield.
 */
export function CameraRig({
  cameraRequest,
  viewMode,
  exploded,
  onUserInteract,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activeTweens = useRef<gsap.core.Tween[]>([]);
  const isFirstMount = useRef(true);

  const killTweens = () => {
    activeTweens.current.forEach((tw) => tw.kill());
    activeTweens.current = [];
  };

  useEffect(() => {
    const controls = controlsRef.current;
    const { preset, duration = 1.55 } = cameraRequest;

    if (isFirstMount.current) {
      isFirstMount.current = false;
      camera.position.set(...preset.position);
      if (preset.fov && camera instanceof THREE.PerspectiveCamera) {
        camera.fov = preset.fov;
        camera.updateProjectionMatrix();
      }
      if (controls) {
        controls.target.set(...preset.target);
        controls.update();
      }
      return;
    }

    killTweens();

    const startTarget = controls
      ? controls.target.clone()
      : new THREE.Vector3(...preset.target);
    const endTarget = new THREE.Vector3(...preset.target);

    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...preset.position);

    // Use a gentle spherical arc for long exterior swings; direct smooth glide for interiors
    const startOffset = startPos.clone().sub(startTarget);
    const endOffset = endPos.clone().sub(endTarget);
    const distDelta = startPos.distanceTo(endPos);
    const useArc =
      viewMode === 'exterior' &&
      startOffset.length() > 6 &&
      endOffset.length() > 6 &&
      distDelta > 5;

    if (useArc) {
      const startSph = new THREE.Spherical().setFromVector3(startOffset);
      const endSph = new THREE.Spherical().setFromVector3(endOffset);
      // Shortest angular path around the house
      let dTheta = endSph.theta - startSph.theta;
      if (dTheta > Math.PI) dTheta -= Math.PI * 2;
      if (dTheta < -Math.PI) dTheta += Math.PI * 2;

      const state = { t: 0 };
      const curTarget = new THREE.Vector3();
      const curSph = new THREE.Spherical();
      const curOffset = new THREE.Vector3();

      const arcTween = gsap.to(state, {
        t: 1,
        duration: Math.max(duration, 1.35),
        ease: 'power3.inOut',
        onUpdate: () => {
          const t = state.t;
          // Gentle cinematic drone arc: subtle radial pullback & elevation crest mid-flight
          const crest = Math.sin(t * Math.PI);
          curTarget.lerpVectors(startTarget, endTarget, t);
          curSph.radius =
            THREE.MathUtils.lerp(startSph.radius, endSph.radius, t) + crest * Math.min(distDelta * 0.14, 3.2);
          curSph.phi = Math.max(
            0.14,
            Math.min(
              Math.PI / 2 - 0.05,
              THREE.MathUtils.lerp(startSph.phi, endSph.phi, t) - crest * 0.075
            )
          );
          curSph.theta = startSph.theta + dTheta * t;
          curOffset.setFromSpherical(curSph);
          camera.position.copy(curTarget).add(curOffset);
          if (controlsRef.current) {
            controlsRef.current.target.copy(curTarget);
            controlsRef.current.update();
          }
        },
      });
      activeTweens.current.push(arcTween);
    } else {
      const posTween = gsap.to(camera.position, {
        x: endPos.x,
        y: endPos.y,
        z: endPos.z,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => {
          controlsRef.current?.update();
        },
      });
      activeTweens.current.push(posTween);

      if (controls) {
        const targetTween = gsap.to(controls.target, {
          x: endTarget.x,
          y: endTarget.y,
          z: endTarget.z,
          duration,
          ease: 'power3.inOut',
          onUpdate: () => {
            controls.update();
          },
        });
        activeTweens.current.push(targetTween);
      }
    }

    if (preset.fov && camera instanceof THREE.PerspectiveCamera) {
      const fovTween = gsap.to(camera, {
        fov: preset.fov,
        duration: duration * 0.92,
        ease: 'power2.inOut',
        onUpdate: () => {
          camera.updateProjectionMatrix();
        },
      });
      activeTweens.current.push(fovTween);
    }
  }, [camera, cameraRequest, viewMode]);

  useEffect(() => () => killTweens(), []);

  const handleStart = () => {
    killTweens();
    onUserInteract?.();
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.68}
      zoomSpeed={0.85}
      panSpeed={0.75}
      screenSpacePanning
      minDistance={viewMode === 'interior' ? 0.65 : 2.5}
      maxDistance={exploded ? 62 : viewMode === 'interior' ? 18 : 50}
      minPolarAngle={0.08}
      maxPolarAngle={viewMode === 'interior' ? Math.PI * 0.86 : Math.PI / 2 - 0.03}
      onStart={handleStart}
    />
  );
}

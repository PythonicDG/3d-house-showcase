# Verdant Villa — Interactive 3D Architectural Showcase

An interactive real-time 3D architectural bungalow showcase built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, **Three.js**, **React Three Fiber**, **Drei**, and **GSAP**.

Powered by the self-contained optimized Blender export at [`public/models/house.glb`](public/models/house.glb) (6.66 MB, 222 draw-call–batched meshes, 25,852 triangles, 74 embedded PBR PNG textures, zero external dependencies or Draco decoders).

## Features

- **360° Orbit, Zoom & Pan** — damped `OrbitControls` with instant user-drag yield during camera animations
- **Interactive Floor Exploration** — switch between **All Levels**, **Ground Floor**, **First Floor**, and **Terrace** with automatic roof hiding (`GF_Slab_Above`, `TerraceFloor`, `TR_StairTower_Slab_Concrete`)
- **Exploded Floor View** — staggered GSAP vertical separation with architectural corner alignment guides
- **Interior / Exterior Modes** — smooth spherical-arc exterior glides and eye-level interior exploration
- **Clickable Rooms & Open Floors** — click directly on furniture, open floor slabs, floating room callouts, or the Rooms index drawer to inspect all 15 spaces (with exact dimensions, area, features, Step Inside, and Plan View)
- **Interactive Hinged Doors** — click any of the 17 hinged door leaves to swing them open or closed
- **Day / Night Lighting** — atmospheric GLSL sky dome with solar/lunar scattering, starry night mode, warm practical lights, and emissive fixtures
- **Guided Cinematic Walkthrough** — 8-stop automated camera tour with play/pause, skip, and progress dots
- **Optimized for Integrated GPUs** — one-shot baked `ContactShadows` ambient occlusion, procedural `<Lightformer>` IBL (no external HDRI fetch), 4× texture anisotropy, `dpr={[1, 1.5]}`, and tuned soft PCF shadows

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

## Deployment (Vercel)

This project is deployment-ready out of the box with [`vercel.json`](vercel.json) configured to serve `.glb` assets with `Content-Type: model/gltf-binary` and immutable caching.

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository in **Vercel** (framework preset: **Next.js**).
3. Keep default build command (`npm run build`) and output directory (`.next`).
4. Deploy — no environment variables required.

## Project Structure

```text
public/models/house.glb            # Self-contained optimized 3D bungalow model
src/
  app/                             # Next.js App Router layout, page, global CSS
  components/
    HouseShowcase.tsx              # Main interactive state orchestrator
    scene/                         # R3F canvas, sky/lighting/AO, GLB model, camera rig, hotspots
    ui/                            # TopBar, BottomDock, RoomsDrawer, RoomDetailCard, WalkthroughBar, LoadingOverlay
  data/houseData.ts                # Exact Y-up bounds, 15 rooms, camera presets, walkthrough stops
  types/showcase.ts                # Shared TypeScript types
vercel.json                        # GLB MIME type & caching headers
```

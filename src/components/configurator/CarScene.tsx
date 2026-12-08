"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import type { VehicleModel } from "@/data/mock/vehicles";
import type { VehicleCategory } from "@/types";
import { CarModel, type Look } from "./CarModel";
import { GltfVehicle } from "./GltfVehicle";

export type ViewPreset = { name: "front" | "side" | "rear" | "top" | "three-quarter"; nonce: number };

const PRESETS: Record<ViewPreset["name"], [number, number, number]> = {
  "three-quarter": [7.4, 2.7, 6.8],
  front: [10, 1.8, 0],
  rear: [-10, 2.0, 0],
  side: [0, 1.8, 10],
  top: [0.1, 11, 0.1],
};

let webglCache: boolean | null = null;
function detectWebGL() {
  if (webglCache === null) {
    try {
      const c = document.createElement("canvas");
      webglCache = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}
const noopSubscribe = () => () => {};

function PresetCamera({ preset }: { preset: ViewPreset | null }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { update: () => void; target: { set: (x: number, y: number, z: number) => void } } | null;
  useEffect(() => {
    if (!preset) return;
    const [x, y, z] = PRESETS[preset.name];
    camera.position.set(x, y, z);
    controls?.target.set(0, 0.75, 0);
    controls?.update();
  }, [preset, camera, controls]);
  return null;
}

/** Zooms out on narrow canvases (phones, small panes) so the whole car stays in frame. */
function FitCamera() {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  useEffect(() => {
    const cam = get().camera;
    cam.zoom = Math.min(1, size.width / size.height / 1.1);
    cam.updateProjectionMatrix();
  }, [get, size.width, size.height]);
  return null;
}

export default function CarScene({
  model,
  category,
  look,
  autoRotate = true,
  compact = false,
  preset = null,
  onInteract,
}: {
  model: VehicleModel;
  category: VehicleCategory;
  look: Look;
  autoRotate?: boolean;
  compact?: boolean;
  preset?: ViewPreset | null;
  onInteract?: () => void;
}) {
  const webgl = useSyncExternalStore(noopSubscribe, detectWebGL, () => null);

  if (webgl === null) return <div className="h-full w-full animate-pulse bg-charcoal" aria-busy />;
  if (!webgl) {
    return (
      <div role="alert" className="flex h-full items-center justify-center p-6 text-center text-sm text-muted">
        Brauzeriniz 3D (WebGL) dəstəkləmir. Başqa brauzerdə və ya cihazda yoxlayın.
      </div>
    );
  }

  return (
    <Canvas
      dpr={[1, compact ? 1.5 : 2]}
      camera={{ position: PRESETS["three-quarter"], fov: compact ? 38 : 34 }}
      shadows={false}
      gl={{ antialias: true, toneMapping: 4 /* ACESFilmic */ }}
    >
      <color attach="background" args={["#0b0b0d"]} />
      <fog attach="fog" args={["#0b0b0d", 14, 30]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 4]} intensity={1.6} />
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={1.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} />
          <Lightformer form="rect" intensity={2.4} position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={2.4} position={[0, 3, 8]} rotation-y={Math.PI} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={2.4} position={[0, 3, -8]} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={2.2} position={[-7, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={2.2} position={[7, 2, -3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[0, 1.5, -8]} scale={[12, 2, 1]} />
        </Environment>
        <group>
          {model.assetUrl ? <GltfVehicle url={model.assetUrl} look={look} /> : <CarModel model={model} look={look} category={category} />}
        </group>
        <ContactShadows position={[0, 0.001, 0]} opacity={0.6} scale={14} blur={2.4} far={3} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
          <ringGeometry args={[3.6, 3.64, 96]} />
          <meshBasicMaterial color="#c8a951" transparent opacity={0.55} />
        </mesh>
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={compact ? 7 : 5}
        maxDistance={compact ? 14 : 16}
        maxPolarAngle={Math.PI / 2 - 0.03}
        target={[0, 0.75, 0]}
        autoRotate={autoRotate}
        autoRotateSpeed={compact ? 1.2 : 0.8}
        onStart={onInteract}
      />
      <PresetCamera preset={preset} />
      <FitCamera />
    </Canvas>
  );
}

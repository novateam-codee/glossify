"use client";

/**
 * Loader for LICENSED real vehicle assets (GLB). NOT yet verified with a real file: no licensed model
 * exists in the project today. Conventions it expects are documented in docs/3D-ASSETS.md:
 *  - materials whose name starts with "Paint" receive the body colour,
 *  - "Rim*" materials receive the rim colour, "Glass*" materials receive the tint,
 *  - nodes named `Mod_<group>_<optionId>` are shown only when that option is selected.
 */
import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { Look } from "./CarModel";

export function GltfVehicle({ url, look }: { url: string; look: Look }) {
  const { scene } = useGLTF(url);
  const root = useMemo(() => scene.clone(true), [scene]);

  useMemo(() => {
    const wanted = new Set<string>([
      `Mod_wheelModel_${look.wheelModel}`,
      `Mod_headlight_${look.headlight}`,
      `Mod_taillight_${look.taillight}`,
      `Mod_frontBumper_${look.frontBumper}`,
      `Mod_rearBumper_${look.rearBumper}`,
      `Mod_spoiler_${look.spoiler}`,
      `Mod_mirrors_${look.mirrors}`,
      `Mod_bodyKit_${look.bodyKit}`,
      ...look.accessories.map((a) => `Mod_accessories_${a}`),
    ]);
    root.traverse((obj) => {
      if (obj.name.startsWith("Mod_")) obj.visible = wanted.has(obj.name);
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (!mesh.isMesh || !mat || Array.isArray(mat)) return;
      if (mat.name.startsWith("Paint")) mat.color.set(look.paint);
      else if (mat.name.startsWith("Rim")) mat.color.set(look.wheelColor);
      else if (mat.name.startsWith("Glass")) {
        mat.transparent = true;
        mat.opacity = look.tint === "none" ? 0.5 : look.tint === "35" ? 0.72 : look.tint === "20" ? 0.86 : 0.97;
      }
    });
  }, [root, look]);

  return <primitive object={root} />;
}

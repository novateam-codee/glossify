"use client";

/**
 * Procedural PLACEHOLDER vehicle (no licensed assets). One generic body per category
 * (sedan / crossover / SUV), lightly scaled per model. Every configurator option changes real
 * geometry or materials of this 3D object. Real brand models replace it via `assetUrl` (see GltfVehicle).
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { ModOption, Selection } from "@/lib/domain/configurator";
import type { VehicleModel } from "@/data/mock/vehicles";
import type { VehicleCategory } from "@/types";

export interface Look {
  paint: string;
  finish: "gloss" | "metallic" | "matte";
  wheelModel: string;
  wheelColor: string;
  headlight: string;
  taillight: string;
  frontBumper: string;
  rearBumper: string;
  spoiler: string;
  mirrors: string;
  tint: string;
  bodyKit: string;
  accessories: string[];
}

export function resolveLook(sel: Selection, catalog: ModOption[]): Look {
  const find = (g: string, id: string) => catalog.find((o) => o.group === g && o.id === id);
  const paint = find("bodyColor", sel.bodyColor);
  const wheel = find("wheelColor", sel.wheelColor);
  return {
    paint: paint?.hex ?? "#16171a",
    finish: paint?.finish ?? "gloss",
    wheelModel: sel.wheelModel,
    wheelColor: wheel?.hex ?? "#c3c6cc",
    headlight: sel.headlight,
    taillight: sel.taillight,
    frontBumper: sel.frontBumper,
    rearBumper: sel.rearBumper,
    spoiler: sel.spoiler,
    mirrors: sel.mirrors,
    tint: sel.tint,
    bodyKit: sel.bodyKit,
    accessories: sel.accessories,
  };
}

interface Profile {
  L: number;
  W: number;
  clearance: number;
  wheelR: number;
  wheelbase: number;
  belt: number;
  hoodFront: number;
  trunkRear: number;
  cabinRear: number;
  cabinFront: number;
  roofRear: number;
  roofFront: number;
  roofY: number;
}

const PROFILES: Record<VehicleCategory, Profile> = {
  sedan: { L: 4.8, W: 1.86, clearance: 0.16, wheelR: 0.35, wheelbase: 2.85, belt: 0.94, hoodFront: 0.8, trunkRear: 0.98, cabinRear: -1.2, cabinFront: 0.85, roofRear: -0.7, roofFront: 0.25, roofY: 1.42 },
  crossover: { L: 4.65, W: 1.88, clearance: 0.2, wheelR: 0.38, wheelbase: 2.75, belt: 1.02, hoodFront: 0.9, trunkRear: 1.1, cabinRear: -2.1, cabinFront: 0.8, roofRear: -1.8, roofFront: 0.2, roofY: 1.62 },
  suv: { L: 4.95, W: 2.0, clearance: 0.25, wheelR: 0.41, wheelbase: 2.95, belt: 1.1, hoodFront: 1.0, trunkRear: 1.22, cabinRear: -2.3, cabinFront: 0.9, roofRear: -2.15, roofFront: 0.35, roofY: 1.86 },
};

const glassMat = (tint: string) => {
  switch (tint) {
    case "35": return { color: "#101a22", opacity: 0.72 };
    case "20": return { color: "#0a1218", opacity: 0.86 };
    case "5": return { color: "#030607", opacity: 0.97 };
    default: return { color: "#26343f", opacity: 0.5 };
  }
};

function Paint({ look }: { look: Look }) {
  const m = look.finish;
  return (
    <meshPhysicalMaterial
      color={look.paint}
      metalness={m === "metallic" ? 0.85 : m === "matte" ? 0.15 : 0.35}
      roughness={m === "matte" ? 0.78 : m === "metallic" ? 0.28 : 0.2}
      clearcoat={m === "matte" ? 0 : 1}
      clearcoatRoughness={0.08}
    />
  );
}

const Black = ({ gloss = true }: { gloss?: boolean }) => (
  <meshStandardMaterial color="#070708" metalness={0.5} roughness={gloss ? 0.25 : 0.7} />
);

/** A bar between two points in the XY plane at a given z. */
function Bar({ a, b, t = 0.06, z, children }: { a: [number, number]; b: [number, number]; t?: number; z: number; children: React.ReactNode }) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]}>
      <boxGeometry args={[len, t, t]} />
      {children}
    </mesh>
  );
}

function Rim({ model, color, R, side }: { model: string; color: string; R: number; side: 1 | -1 }) {
  const r = R * 0.7;
  const spokes: { n: number; w: number; tilt: number } =
    model === "five-spoke" ? { n: 5, w: 0.085, tilt: 0 }
    : model === "multi-spoke" ? { n: 10, w: 0.04, tilt: 0 }
    : model === "turbine" ? { n: 12, w: 0.05, tilt: 0.55 }
    : model === "mesh" ? { n: 18, w: 0.022, tilt: 0 }
    : { n: 6, w: 0.065, tilt: 0 };
  const mat = <meshStandardMaterial color={color} metalness={0.85} roughness={0.3} envMapIntensity={1.4} />;
  return (
    <group position={[0, 0, side * 0.14]} rotation={[Math.PI / 2, 0, 0]}>
      {/* barrel / dark backing (axis = Z after rotation) */}
      <mesh rotation={[0, 0, 0]} position={[0, 0, 0]}>
        <cylinderGeometry args={[r, r, 0.03, 40]} />
        <meshStandardMaterial color="#050505" roughness={0.6} />
      </mesh>
      <mesh position={[0, side * 0.02, 0]}>
        <torusGeometry args={[r, 0.02, 12, 48]} />
        {mat}
      </mesh>
      {/* spokes drawn in the XZ plane of this rotated group */}
      {Array.from({ length: spokes.n }).map((_, i) => {
        const a = (i / spokes.n) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * r * 0.5, side * 0.02, Math.sin(a) * r * 0.5]} rotation={[0, -a, 0]}>
            <boxGeometry args={[r * 0.95, 0.02, spokes.w]} />
            {mat}
          </mesh>
        );
      })}
      {model === "mesh" &&
        [0.35, 0.65].map((k) => (
          <mesh key={k} position={[0, side * 0.02, 0]}>
            <torusGeometry args={[r * k, 0.01, 8, 40]} />
            {mat}
          </mesh>
        ))}
      {spokes.tilt > 0 && (
        <mesh position={[0, side * 0.022, 0]}>
          <torusGeometry args={[r * 0.55, 0.012, 8, 40]} />
          {mat}
        </mesh>
      )}
      <mesh position={[0, side * 0.03, 0]}>
        <cylinderGeometry args={[r * 0.16, r * 0.16, 0.025, 20]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Wheel({ x, z, R, look }: { x: number; z: number; R: number; look: Look }) {
  const side = z > 0 ? 1 : -1;
  return (
    <group position={[x, R, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[R, R, 0.27, 40]} />
        <meshStandardMaterial color="#0c0c0c" roughness={0.9} />
      </mesh>
      <Rim model={look.wheelModel} color={look.wheelColor} R={R} side={side as 1 | -1} />
    </group>
  );
}

export function CarModel({ model, look, category }: { model: VehicleModel; look: Look; category: VehicleCategory }) {
  const p = PROFILES[category];
  const { L, W, clearance: c, wheelR: R, belt, hoodFront, trunkRear } = p;

  const bodyGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-L / 2 + 0.08, c + 0.1);
    s.lineTo(-L / 2, trunkRear - 0.22);
    s.lineTo(-L / 2 + 0.06, trunkRear);
    s.lineTo(p.cabinRear, belt);
    s.lineTo(p.cabinFront, belt);
    s.lineTo(L / 2 - 0.55, hoodFront);
    s.lineTo(L / 2 - 0.12, hoodFront - 0.08);
    s.lineTo(L / 2, c + 0.42);
    s.lineTo(L / 2 - 0.08, c + 0.1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: W - 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -(W - 0.16) / 2);
    return g;
  }, [L, W, c, trunkRear, belt, hoodFront, p.cabinRear, p.cabinFront]);

  const glassGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(p.cabinRear + 0.05, belt - 0.02);
    s.lineTo(p.roofRear, p.roofY);
    s.lineTo(p.roofFront, p.roofY);
    s.lineTo(p.cabinFront - 0.02, belt - 0.02);
    s.closePath();
    const d = W * 0.84;
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    g.translate(0, 0, -d / 2);
    return g;
  }, [W, belt, p.cabinRear, p.cabinFront, p.roofRear, p.roofFront, p.roofY]);

  const gm = glassMat(look.tint);
  const sh = model.shape ?? {};
  const scale: [number, number, number] = [sh.length ?? 1, sh.height ?? 1, sh.width ?? 1];
  const zs = W / 2 - 0.1;
  const wx = p.wheelbase / 2;
  const zOut = W / 2 + 0.02;
  const roofMidX = (p.roofRear + p.roofFront) / 2;

  const spoilerAnchor: [number, number] = category === "sedan" ? [-L / 2 + 0.32, trunkRear] : [p.roofRear - 0.02, p.roofY - 0.03];
  const mirrorColor = look.mirrors === "carbon" ? "#0b0b0c" : look.mirrors === "chrome" ? "#d9dbe0" : look.mirrors === "black" ? "#050505" : null;

  const headStyle = look.headlight;
  const tailStyle = look.taillight;

  return (
    <group scale={scale}>
      {/* body */}
      <mesh geometry={bodyGeo} castShadow>
        <Paint look={look} />
      </mesh>
      {/* greenhouse glass */}
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial color={gm.color} transparent opacity={gm.opacity} metalness={0.2} roughness={0.05} clearcoat={1} />
      </mesh>
      {/* roof + pillars */}
      <mesh position={[roofMidX, p.roofY + 0.015, 0]}>
        <boxGeometry args={[p.roofFront - p.roofRear + 0.06, 0.05, W * 0.86]} />
        <Paint look={look} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <Bar a={[p.cabinFront - 0.02, belt]} b={[p.roofFront, p.roofY]} z={s * W * 0.42} t={0.07}><Paint look={look} /></Bar>
          <Bar a={[p.cabinRear + 0.05, belt]} b={[p.roofRear, p.roofY]} z={s * W * 0.42} t={0.09}><Paint look={look} /></Bar>
          <Bar a={[roofMidX - 0.1, belt]} b={[roofMidX - 0.1, p.roofY]} z={s * W * 0.42} t={0.06}><Paint look={look} /></Bar>
        </group>
      ))}

      {/* wheels + arches */}
      {[wx, -wx].flatMap((x) =>
        [zs, -zs].map((z) => (
          <group key={`${x}${z}`}>
            <Wheel x={x} z={z} R={R} look={look} />
            <mesh position={[x, R, z > 0 ? zOut : -zOut]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[R + 0.07, R + 0.07, 0.02, 36]} />
              <meshStandardMaterial color="#040404" roughness={1} />
            </mesh>
          </group>
        )),
      )}

      {/* headlights */}
      {[1, -1].map((s) => (
        <group key={`h${s}`} position={[L / 2 - 0.1, hoodFront - 0.11, s * W * 0.31]}>
          <mesh>
            <boxGeometry args={[0.14, 0.1, 0.4]} />
            <meshStandardMaterial
              color={headStyle === "smoked" ? "#0d0f12" : "#e9ecef"}
              emissive={headStyle === "smoked" ? "#222a33" : "#ffffff"}
              emissiveIntensity={headStyle === "smoked" ? 0.25 : 0.5}
              roughness={0.1}
            />
          </mesh>
          {headStyle === "led-strip" && (
            <mesh position={[0.075, 0.025, 0]}>
              <boxGeometry args={[0.01, 0.025, 0.42]} />
              <meshStandardMaterial color="#cfe9ff" emissive="#9fd2ff" emissiveIntensity={2.2} />
            </mesh>
          )}
          {headStyle === "angel-ring" && (
            <>
              <mesh position={[0.075, 0, -0.08]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.055, 0.011, 10, 28]} />
                <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2.2} />
              </mesh>
              <mesh position={[0.075, 0, 0.1]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.055, 0.011, 10, 28]} />
                <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2.2} />
              </mesh>
            </>
          )}
          {headStyle === "smoked" && (
            <mesh position={[0.075, 0.03, 0]}>
              <boxGeometry args={[0.01, 0.015, 0.3]} />
              <meshStandardMaterial color="#cfe9ff" emissive="#9fd2ff" emissiveIntensity={1.4} />
            </mesh>
          )}
        </group>
      ))}

      {/* tail lights */}
      {[1, -1].map((s) => (
        <mesh key={`t${s}`} position={[-L / 2 + 0.05, trunkRear - 0.16, s * W * 0.33]}>
          <boxGeometry args={[0.08, 0.1, 0.4]} />
          <meshStandardMaterial
            color={tailStyle === "smoked" ? "#2a0a0c" : "#c4141c"}
            emissive={tailStyle === "smoked" ? "#4a0508" : "#ff1a24"}
            emissiveIntensity={tailStyle === "smoked" ? 0.35 : 0.8}
            roughness={0.15}
          />
        </mesh>
      ))}
      {tailStyle === "led-bar" && (
        <mesh position={[-L / 2 + 0.035, trunkRear - 0.11, 0]}>
          <boxGeometry args={[0.03, 0.035, W * 0.8]} />
          <meshStandardMaterial color="#ff2a33" emissive="#ff1a24" emissiveIntensity={2.4} />
        </mesh>
      )}

      {/* front bumper variants */}
      {look.frontBumper !== "stock" && (
        <group>
          <mesh position={[L / 2 - 0.1, c + 0.1, 0]}>
            <boxGeometry args={[look.frontBumper === "aggressive" ? 0.5 : 0.3, 0.05, W * 0.92]} />
            <Black />
          </mesh>
          <mesh position={[L / 2 + 0.005, c + 0.3, 0]}>
            <boxGeometry args={[0.03, 0.16, W * 0.55]} />
            <Black gloss={false} />
          </mesh>
          {look.frontBumper === "aggressive" &&
            [1, -1].map((s) => (
              <mesh key={s} position={[L / 2 - 0.12, c + 0.28, s * (W / 2 - 0.1)]} rotation={[0.5 * s, 0, 0]}>
                <boxGeometry args={[0.22, 0.03, 0.14]} />
                <Black />
              </mesh>
            ))}
        </group>
      )}

      {/* rear diffuser */}
      {look.rearBumper === "sport-diffuser" && (
        <group>
          <mesh position={[-L / 2 + 0.1, c + 0.14, 0]}>
            <boxGeometry args={[0.28, 0.1, W * 0.72]} />
            <Black gloss={false} />
          </mesh>
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[-L / 2 - 0.03, c + 0.14, i * 0.17]}>
              <boxGeometry args={[0.12, 0.1, 0.018]} />
              <Black />
            </mesh>
          ))}
        </group>
      )}

      {/* spoiler */}
      {look.spoiler !== "none" && (
        <group position={[spoilerAnchor[0], spoilerAnchor[1], 0]}>
          {look.spoiler === "lip" && (
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.26, 0.045, W * 0.8]} />
              <Paint look={look} />
            </mesh>
          )}
          {look.spoiler === "ducktail" && (
            <mesh position={[-0.02, 0.06, 0]} rotation={[0, 0, 0.28]}>
              <boxGeometry args={[0.34, 0.04, W * 0.86]} />
              <Paint look={look} />
            </mesh>
          )}
          {look.spoiler === "gt-wing" && (
            <>
              <mesh position={[0, 0.3, 0]} rotation={[0, 0, -0.08]}>
                <boxGeometry args={[0.42, 0.04, W * 0.95]} />
                <Black />
              </mesh>
              {[0.5, -0.5].map((z) => (
                <mesh key={z} position={[0.02, 0.15, z]}>
                  <boxGeometry args={[0.05, 0.3, 0.05]} />
                  <Black />
                </mesh>
              ))}
            </>
          )}
        </group>
      )}

      {/* mirrors */}
      {[1, -1].map((s) => (
        <mesh key={`m${s}`} position={[p.cabinFront - 0.2, belt + 0.14, s * (W / 2 + 0.04)]}>
          <boxGeometry args={[0.18, 0.12, 0.1]} />
          {mirrorColor ? (
            <meshStandardMaterial color={mirrorColor} metalness={look.mirrors === "chrome" ? 1 : 0.6} roughness={look.mirrors === "chrome" ? 0.1 : 0.35} />
          ) : (
            <Paint look={look} />
          )}
        </mesh>
      ))}

      {/* body kit */}
      {look.bodyKit !== "none" && (
        <group>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, c + 0.13, s * (W / 2 + 0.005)]}>
              <boxGeometry args={[p.wheelbase - 0.55, 0.12, 0.07]} />
              <Black />
            </mesh>
          ))}
          <mesh position={[-L / 2 + 0.02, c + 0.3, 0]}>
            <boxGeometry args={[0.06, 0.05, W * 0.9]} />
            <Black />
          </mesh>
          {look.bodyKit === "wide" &&
            [wx, -wx].flatMap((x) =>
              [1, -1].map((s) => (
                <RoundedBox key={`${x}${s}`} args={[1.0, 0.3, 0.12]} radius={0.05} position={[x, R + 0.1, s * (W / 2 + 0.03)]}>
                  <Paint look={look} />
                </RoundedBox>
              )),
            )}
        </group>
      )}

      {/* accessories */}
      {look.accessories.includes("roof-rack") && category !== "sedan" && (
        <group position={[roofMidX, p.roofY + 0.09, 0]}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, 0, s * W * 0.36]}>
              <boxGeometry args={[p.roofFront - p.roofRear - 0.2, 0.04, 0.05]} />
              <Black gloss={false} />
            </mesh>
          ))}
          {[-0.5, 0.5].map((x) => (
            <mesh key={x} position={[x * (p.roofFront - p.roofRear) * 0.6, 0.04, 0]}>
              <boxGeometry args={[0.05, 0.035, W * 0.76]} />
              <Black gloss={false} />
            </mesh>
          ))}
        </group>
      )}
      {look.accessories.includes("side-steps") &&
        [1, -1].map((s) => (
          <mesh key={s} position={[0, c - 0.02, s * (W / 2 + 0.1)]}>
            <boxGeometry args={[p.wheelbase - 0.4, 0.05, 0.18]} />
            <meshStandardMaterial color="#9a9da3" metalness={1} roughness={0.25} />
          </mesh>
        ))}
      {look.accessories.includes("exhaust-tips") &&
        [0.5, -0.5].map((z) => (
          <mesh key={z} position={[-L / 2 - 0.02, c + 0.12, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 20]} />
            <meshStandardMaterial color="#e3e5ea" metalness={1} roughness={0.12} />
          </mesh>
        ))}
    </group>
  );
}

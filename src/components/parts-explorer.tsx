"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  buildBottomShell,
  buildIoInsert,
  buildSpeakerLid,
  buildTopShell,
  ioInsertPose,
} from "@/lib/body-geometry";
import {
  BATTERY,
  DEFAULT_BODY,
  FM1_OUTER,
  PCB,
  SCREEN,
  SPEAKER,
  stackHeights,
  toOuter,
} from "@/lib/fm1-spec";
import { PARTS_TABLE, type PartId } from "@/lib/parts";

const COLORS: Record<PartId, string> = {
  A: "#ff6a1a",
  B: "#ff6a1a",
  C: "#3a3a3a",
  G: "#2c2c2c",
  D: "#0b1220",
  E: "#4a5160",
  F: "#8a8f98",
};

/** Layer index per part: z offset = layer × explode distance. */
const LAYER: Record<PartId | "PCB", number> = {
  B: 0,
  E: 1,
  F: 1,
  C: 2,
  PCB: 3,
  D: 4,
  A: 5,
  G: 6,
};

type VisibilityId = PartId | "PCB";

const ALL_VISIBLE: Record<VisibilityId, boolean> = {
  A: true,
  B: true,
  C: true,
  D: true,
  E: true,
  F: true,
  G: true,
  PCB: true,
};

type Geoms = Partial<Record<"A" | "B" | "C" | "G", THREE.BufferGeometry>>;

function useGeometries(): Geoms {
  const [g, setG] = useState<Geoms>({});
  useEffect(() => {
    let dead = false;
    const id = window.setTimeout(() => {
      const next: Geoms = {
        A: buildTopShell(DEFAULT_BODY),
        B: buildBottomShell(DEFAULT_BODY),
        C: buildSpeakerLid(DEFAULT_BODY),
        G: buildIoInsert(DEFAULT_BODY),
      };
      if (dead) Object.values(next).forEach((x) => x?.dispose());
      else setG(next);
    }, 30);
    return () => {
      dead = true;
      window.clearTimeout(id);
    };
  }, []);
  useEffect(
    () => () => {
      Object.values(g).forEach((x) => x?.dispose());
    },
    [g],
  );
  return g;
}

type PartProps = {
  id: PartId;
  selected: PartId | null;
  hovered: PartId | null;
  onSelect: (id: PartId) => void;
  onHover: (id: PartId | null) => void;
  z: number;
  position?: [number, number, number];
  opacity?: number;
  children: (mat: THREE.Material) => React.ReactNode;
};

function Part({
  id,
  selected,
  hovered,
  onSelect,
  onHover,
  z,
  position = [0, 0, 0],
  opacity = 1,
  children,
}: PartProps) {
  const active = selected === id || hovered === id;
  const dim = selected !== null && selected !== id;
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: COLORS[id],
        roughness: 0.5,
        emissive: active ? "#ffb347" : "#000000",
        emissiveIntensity: active ? 0.45 : 0,
        transparent: dim || opacity < 1,
        opacity: dim ? Math.min(0.25, opacity) : opacity,
      }),
    [id, active, dim, opacity],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <group
      position={[position[0], position[1], position[2] + z]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      {children(mat)}
    </group>
  );
}

function Scene({
  selected,
  hovered,
  onSelect,
  onHover,
  explode,
  visible,
}: {
  selected: PartId | null;
  hovered: PartId | null;
  onSelect: (id: PartId) => void;
  onHover: (id: PartId | null) => void;
  explode: number;
  visible: Record<VisibilityId, boolean>;
}) {
  const geoms = useGeometries();
  const { pcbTopFromBottomOuter } = stackHeights(DEFAULT_BODY);
  const z = (k: PartId | "PCB") => LAYER[k] * explode;
  const common = { selected, hovered, onSelect, onHover };

  const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
  const scr = toOuter(SCREEN.cx, SCREEN.cy);
  const bat = toOuter(
    BATTERY.xMin + BATTERY.w / 2,
    BATTERY.yMin + BATTERY.d / 2,
  );
  const pcb = toOuter(PCB.xMin + PCB.width / 2, PCB.yMin + PCB.depth / 2);
  const insert = ioInsertPose(DEFAULT_BODY);

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={[-FM1_OUTER.width / 2, 0, FM1_OUTER.depth / 2]}
    >
      {visible.B && geoms.B ? (
        <Part id="B" z={z("B")} opacity={0.9} {...common}>
          {(m) => <mesh geometry={geoms.B} material={m} />}
        </Part>
      ) : null}
      {visible.A && geoms.A ? (
        <Part id="A" z={z("A")} opacity={0.9} {...common}>
          {(m) => <mesh geometry={geoms.A} material={m} />}
        </Part>
      ) : null}
      {visible.C && geoms.C ? (
        <Part
          id="C"
          z={z("C")}
          position={[spk.x, spk.y, DEFAULT_BODY.bottom + 0.9]}
          {...common}
        >
          {(m) => <mesh geometry={geoms.C} material={m} />}
        </Part>
      ) : null}
      {visible.G && geoms.G ? (
        <Part
          id="G"
          z={z("G")}
          position={[insert.x, insert.y, insert.z]}
          {...common}
        >
          {(m) => (
            <mesh
              geometry={geoms.G}
              material={m}
              rotation={insert.rotation}
            />
          )}
        </Part>
      ) : null}
      {visible.F ? (
        <Part
          id="F"
          z={z("F")}
          position={[spk.x, spk.y, DEFAULT_BODY.bottom + SPEAKER.h / 2]}
          {...common}
        >
          {(m) => (
            <mesh rotation={[Math.PI / 2, 0, 0]} material={m}>
              <cylinderGeometry
                args={[SPEAKER.d / 2, SPEAKER.d / 2, SPEAKER.h, 40]}
              />
            </mesh>
          )}
        </Part>
      ) : null}
      {visible.E ? (
        <Part
          id="E"
          z={z("E")}
          position={[
            bat.x,
            bat.y,
            pcbTopFromBottomOuter - PCB.thick - BATTERY.h / 2,
          ]}
          {...common}
        >
          {(m) => (
            <mesh material={m}>
              <boxGeometry args={[BATTERY.w, BATTERY.d, BATTERY.h]} />
            </mesh>
          )}
        </Part>
      ) : null}
      {visible.D ? (
        <Part
          id="D"
          z={z("D")}
          position={[
            scr.x,
            scr.y,
            pcbTopFromBottomOuter + SCREEN.thick / 2 + 0.2,
          ]}
          {...common}
        >
          {(m) => (
            <mesh material={m}>
              <boxGeometry
                args={[SCREEN.moduleW, SCREEN.moduleH, SCREEN.thick]}
              />
            </mesh>
          )}
        </Part>
      ) : null}
      {visible.PCB ? (
        <mesh
          position={[
            pcb.x,
            pcb.y,
            pcbTopFromBottomOuter - PCB.thick + z("PCB"),
          ]}
        >
          <extrudeGeometry
            args={[
              (() => {
                const s = new THREE.Shape();
                const w = PCB.width;
                const h = PCB.depth;
                const r = PCB.cornerR;
                s.moveTo(-w / 2 + r, -h / 2);
                s.lineTo(w / 2 - r, -h / 2);
                s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
                s.lineTo(w / 2, h / 2 - r);
                s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
                s.lineTo(-w / 2 + r, h / 2);
                s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
                s.lineTo(-w / 2, -h / 2 + r);
                s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
                return s;
              })(),
              { depth: PCB.thick, bevelEnabled: false, curveSegments: 12 },
            ]}
          />
          <meshStandardMaterial
            color="#1f7a45"
            roughness={0.55}
            transparent
            opacity={selected ? 0.25 : 1}
          />
        </mesh>
      ) : null}
    </group>
  );
}

export function PartsExplorer() {
  const [selected, setSelected] = useState<PartId | null>(null);
  const [hovered, setHovered] = useState<PartId | null>(null);
  const [explode, setExplode] = useState(12);
  const [visible, setVisible] =
    useState<Record<VisibilityId, boolean>>(ALL_VISIBLE);
  const info = PARTS_TABLE.find((p) => p.id === selected) ?? null;

  const toggle = (id: VisibilityId) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_15rem]">
      <div className="relative h-[min(82vh,820px)] min-h-[520px] overflow-hidden rounded-3xl border border-[#e4e0da] bg-[#f1eee9]">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0.16, 0.14, 0.2], fov: 32, near: 0.01, far: 20 }}
          onPointerMissed={() => setSelected(null)}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[0.4, 0.6, 0.35]} intensity={1.3} />
          <group scale={0.001} position={[0, -0.03, 0]}>
            <Scene
              selected={selected}
              hovered={hovered}
              onSelect={setSelected}
              onHover={setHovered}
              explode={explode}
              visible={visible}
            />
          </group>
          <ContactShadows
            position={[0, -0.03, 0]}
            opacity={0.3}
            scale={0.4}
            blur={2.2}
            far={0.3}
          />
          <Environment preset="city" />
          <OrbitControls
            makeDefault
            enablePan
            target={[0, 0.025, 0]}
            minDistance={0.1}
            maxDistance={0.7}
          />
        </Canvas>
        <label className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs text-neutral-600">
          Explode
          <input
            type="range"
            min={0}
            max={24}
            value={explode}
            onChange={(e) => setExplode(Number(e.target.value))}
          />
        </label>
        <p className="pointer-events-none absolute right-4 top-3 text-xs text-neutral-400">
          Drag rotate · right-drag pan · scroll zoom
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <ul className="overflow-hidden rounded-2xl border border-[#e4e0da] bg-white text-sm">
          {PARTS_TABLE.map((p) => (
            <li key={p.id}>
              <div
                className={`flex w-full items-center gap-2 border-b border-[#eeebe5] px-3 py-2 last:border-b-0 ${
                  selected === p.id ? "bg-[#ffe9d9] text-neutral-900" : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="size-3.5 shrink-0 accent-[#ff6a1a]"
                  checked={visible[p.id]}
                  aria-label={`Show ${p.name}`}
                  onChange={() => toggle(p.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <button
                  type="button"
                  onClick={() => setSelected(selected === p.id ? null : p.id)}
                  onMouseEnter={() => setHovered(p.id)}
                  onMouseLeave={() => setHovered(null)}
                  className="flex min-w-0 flex-1 gap-2 text-left hover:opacity-80"
                >
                  <span className="w-4 text-neutral-400">{p.id}</span>
                  <span className="truncate">{p.name}</span>
                </button>
              </div>
            </li>
          ))}
          <li>
            <div className="flex w-full items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                className="size-3.5 shrink-0 accent-[#1f7a45]"
                checked={visible.PCB}
                aria-label="Show PCB"
                onChange={() => toggle("PCB")}
              />
              <span className="w-4 text-neutral-400">·</span>
              <span className="text-neutral-600">PCB</span>
            </div>
          </li>
        </ul>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-xl border border-[#e4e0da] bg-white px-2 py-1.5 text-xs text-neutral-600 hover:bg-[#f7f5f1]"
            onClick={() => setVisible({ ...ALL_VISIBLE })}
          >
            Show all
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl border border-[#e4e0da] bg-white px-2 py-1.5 text-xs text-neutral-600 hover:bg-[#f7f5f1]"
            onClick={() =>
              setVisible({
                A: false,
                B: false,
                C: false,
                D: false,
                E: false,
                F: false,
                G: false,
                PCB: false,
              })
            }
          >
            Hide all
          </button>
        </div>
        <div className="min-h-24 rounded-2xl border border-[#e4e0da] bg-white p-4 text-sm">
          {info ? (
            <>
              <p className="text-xs text-neutral-400">
                {info.id} · {info.name}
              </p>
              <p className="mt-1 font-medium">{info.partNo}</p>
              <p className="mt-1 text-neutral-500">{info.note}</p>
            </>
          ) : (
            <p className="text-neutral-500">
              Toggle parts on the left. Click a name to select.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

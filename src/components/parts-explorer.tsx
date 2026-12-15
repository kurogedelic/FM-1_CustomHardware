"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  buildBottomShell,
  buildScrewJig,
  buildSpeakerLid,
  buildTopShell,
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
import { PARTS_TABLE } from "@/components/parts-diagram";

type PartId = (typeof PARTS_TABLE)[number]["id"];

const COLORS: Record<PartId, string> = {
  A: "#ff6a1a",
  B: "#ff6a1a",
  C: "#3a3a3a",
  D: "#2a6f8f",
  E: "#0b1220",
  F: "#4a5160",
  G: "#8a8f98",
};

/** Layer index per part: z offset = layer × explode distance. */
const LAYER: Record<PartId | "PCB", number> = {
  B: 0,
  F: 1,
  G: 1,
  C: 2,
  PCB: 3,
  E: 4,
  A: 5,
  D: 6.5,
};

type Geoms = Partial<
  Record<"A" | "B" | "C" | "D", THREE.BufferGeometry>
>;

function useGeometries(): Geoms {
  const [g, setG] = useState<Geoms>({});
  useEffect(() => {
    let dead = false;
    const id = window.setTimeout(() => {
      const next: Geoms = {
        A: buildTopShell(DEFAULT_BODY),
        B: buildBottomShell(DEFAULT_BODY),
        C: buildSpeakerLid(DEFAULT_BODY),
        D: buildScrewJig(DEFAULT_BODY),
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
}: {
  selected: PartId | null;
  hovered: PartId | null;
  onSelect: (id: PartId) => void;
  onHover: (id: PartId | null) => void;
  explode: number;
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

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={[-FM1_OUTER.width / 2, 0, FM1_OUTER.depth / 2]}
    >
      {geoms.B && (
        <Part id="B" z={z("B")} opacity={0.9} {...common}>
          {(m) => (
          <mesh geometry={geoms.B} material={m} />
          )}
        </Part>
      )}
      {geoms.A && (
        <Part id="A" z={z("A")} opacity={0.9} {...common}>
          {(m) => (
          <mesh geometry={geoms.A} material={m} />
          )}
        </Part>
      )}
      {geoms.C && (
        <Part
          id="C"
          z={z("C")}
          position={[spk.x, spk.y, DEFAULT_BODY.bottom + 0.9]}
          {...common}
        >
          {(m) => (
          <mesh geometry={geoms.C} material={m} />
          )}
        </Part>
      )}
      {geoms.D && (
        <Part id="D" z={z("D")} {...common}>
          {(m) => (
          <mesh geometry={geoms.D} material={m} />
          )}
        </Part>
      )}
      <Part
        id="G"
        z={z("G")}
        position={[spk.x, spk.y, DEFAULT_BODY.bottom + SPEAKER.h / 2]}
        {...common}
      >
        {(m) => (
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m}>
          <cylinderGeometry args={[SPEAKER.d / 2, SPEAKER.d / 2, SPEAKER.h, 40]} />
        </mesh>
        )}
      </Part>
      <Part
        id="F"
        z={z("F")}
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
      <Part
        id="E"
        z={z("E")}
        position={[scr.x, scr.y, pcbTopFromBottomOuter + SCREEN.thick / 2 + 0.2]}
        {...common}
      >
        {(m) => (
        <mesh material={m}>
          <boxGeometry args={[SCREEN.moduleW, SCREEN.moduleH, SCREEN.thick]} />
        </mesh>
        )}
      </Part>
      {/* PCB: context only, not part of the parts list */}
      <mesh
        position={[pcb.x, pcb.y, pcbTopFromBottomOuter - PCB.thick / 2 + z("PCB")]}
      >
        <boxGeometry args={[PCB.width, PCB.depth, PCB.thick]} />
        <meshStandardMaterial
          color="#1f7a45"
          roughness={0.55}
          transparent
          opacity={selected ? 0.25 : 1}
        />
      </mesh>
    </group>
  );
}

export function PartsExplorer() {
  const [selected, setSelected] = useState<PartId | null>(null);
  const [hovered, setHovered] = useState<PartId | null>(null);
  const [explode, setExplode] = useState(12);
  const info = PARTS_TABLE.find((p) => p.id === selected) ?? null;

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
      <div className="relative h-[420px] overflow-hidden border border-neutral-300 bg-neutral-100">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0.2, 0.17, 0.24], fov: 35, near: 0.01, far: 20 }}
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
            enablePan={false}
            target={[0, 0.03, 0]}
            minDistance={0.12}
            maxDistance={0.7}
          />
        </Canvas>
        <label className="absolute bottom-2 left-2 flex items-center gap-2 bg-white/80 px-2 py-1 font-mono text-xs text-neutral-700">
          分解
          <input
            type="range"
            min={0}
            max={24}
            value={explode}
            onChange={(e) => setExplode(Number(e.target.value))}
          />
        </label>
        <p className="pointer-events-none absolute right-2 top-2 font-mono text-[0.65rem] text-neutral-500">
          ドラッグで回転 · クリックで選択
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <ul className="border border-neutral-300 font-mono text-sm">
          {PARTS_TABLE.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setSelected(selected === p.id ? null : p.id)}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
                className={`flex w-full gap-2 border-b border-neutral-200 px-2 py-1 text-left last:border-b-0 ${
                  selected === p.id ? "bg-neutral-900 text-white" : "hover:bg-neutral-100"
                }`}
              >
                <span className="w-4">{p.id}</span>
                <span>{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-24 border border-neutral-300 p-3 text-sm">
          {info ? (
            <>
              <p className="font-mono text-xs text-neutral-500">
                {info.id} · {info.name}
              </p>
              <p className="mt-1 font-mono text-xs">{info.file}</p>
              <p className="mt-1 text-neutral-600">{info.note}</p>
            </>
          ) : (
            <p className="text-neutral-500">パーツを選ぶと品番と仕様が出ます。</p>
          )}
        </div>
      </div>
    </div>
  );
}

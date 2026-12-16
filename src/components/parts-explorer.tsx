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
import { buildPreviewPart, disposePreview } from "@/lib/preview-parts";
import { isPrintPart, usePrintColors, type PrintColors } from "@/lib/print-colors";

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
  G: 1, // rear insert belongs to the bottom assembly, not the top shell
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
  colors: PrintColors;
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
  colors,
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
        color: isPrintPart(id) ? colors[id] : COLORS[id],
        roughness: 0.5,
        emissive: active ? "#ffb347" : "#000000",
        emissiveIntensity: active ? 0.45 : 0,
        transparent: dim || opacity < 1,
        depthWrite: !dim && opacity === 1,
        opacity: dim ? Math.min(0.25, opacity) : opacity,
      }),
    [id, active, dim, opacity, colors],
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

function PhotoPart({kind,dim,active}: {kind: Parameters<typeof buildPreviewPart>[0]; dim:boolean; active:boolean}) {
  const model = useMemo(() => buildPreviewPart(kind), [kind]);
  useEffect(() => () => disposePreview(model), [model]);
  useEffect(() => {
    model.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.transparent = dim;
            mat.opacity = dim ? 0.25 : 1;
            mat.depthWrite = !dim;
            mat.emissive.set(active ? "#ffb347" : "#000000");
            mat.emissiveIntensity = active ? 0.15 : 0;
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [model, dim, active]);
  return <primitive object={model} />;
}

function Scene({
  selected,
  hovered,
  onSelect,
  onHover,
  explode,
  visible,
  colors,
}: {
  selected: PartId | null;
  hovered: PartId | null;
  onSelect: (id: PartId) => void;
  onHover: (id: PartId | null) => void;
  explode: number;
  visible: Record<VisibilityId, boolean>;
  colors: PrintColors;
}) {
  const geoms = useGeometries();
  const { pcbTopFromBottomOuter } = stackHeights(DEFAULT_BODY);
  const z = (k: PartId | "PCB") => LAYER[k] * explode;
  const common = { selected, hovered, onSelect, onHover, colors };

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
        <Part id="B" z={z("B")} {...common}>
          {(m) => <mesh geometry={geoms.B} material={m} />}
        </Part>
      ) : null}
      {visible.A && geoms.A ? (
        <Part id="A" z={z("A")} {...common}>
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
      {visible.F && <Part id="F" z={z("F")} position={[spk.x, spk.y, DEFAULT_BODY.bottom + SPEAKER.h / 2]} {...common}>
        {() => <PhotoPart kind="speaker" dim={selected !== null && selected !== "F"} active={selected === "F" || hovered === "F"} />}
      </Part>}
      {visible.E && <Part id="E" z={z("E")} position={[bat.x, bat.y, pcbTopFromBottomOuter - PCB.thick - BATTERY.h / 2]} {...common}>
        {() => <PhotoPart kind="battery" dim={selected !== null && selected !== "E"} active={selected === "E" || hovered === "E"} />}
      </Part>}
      {visible.D && <Part id="D" z={z("D")} position={[scr.x, scr.y, pcbTopFromBottomOuter + SCREEN.thick / 2 + 0.2]} {...common}>
        {() => <PhotoPart kind="lcd" dim={selected !== null && selected !== "D"} active={selected === "D" || hovered === "D"} />}
      </Part>}
      {visible.PCB && <group position={[pcb.x, pcb.y, pcbTopFromBottomOuter + z("PCB")]}>
        <PhotoPart kind="pcb" dim={selected !== null} active={false} />
      </group>}
    </group>
  );
}

export function PartsExplorer() {
  const {colors, setColor, resetColors} = usePrintColors();
  const [selected, setSelected] = useState<PartId | null>(null);
  const [hovered, setHovered] = useState<PartId | null>(null);
  const [explode, setExplode] = useState(12);
  const [visible, setVisible] =
    useState<Record<VisibilityId, boolean>>(ALL_VISIBLE);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const info = PARTS_TABLE.find((p) => p.id === selected) ?? null;

  const toggle = (id: VisibilityId) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-label="Parts workspace" className={`grid lg:min-h-[calc(100dvh-100px)] ${inspectorOpen ? "lg:grid-cols-[minmax(0,1fr)_17rem]" : ""}`}>
      <div className="flex min-w-0 flex-col">
      <div className="canvas-surface relative min-h-[300px] h-[55dvh] lg:h-auto lg:flex-1 overflow-hidden">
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
              colors={colors}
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
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-border bg-background px-3 py-2">
        <label className="flex min-w-0 items-center gap-2 text-sm">
          Explode
          <input type="range" min={0} max={24} value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="w-24 sm:w-36" />
          <output className="min-w-12 text-xs tabular-nums">{explode} mm</output>
        </label>
        <button type="button" className="tool-button" onClick={() => setExplode(0)}>Assemble</button>
        <button type="button" className="tool-button" aria-expanded={inspectorOpen} aria-controls={inspectorOpen ? "parts-inspector" : undefined} onClick={() => setInspectorOpen(!inspectorOpen)}>Parts panel</button>
        <details className="relative ml-auto text-xs">
          <summary className="cursor-pointer">View help</summary>
          <div className="absolute right-0 bottom-full z-10 mb-2 w-56 border border-border bg-popover p-3 text-popover-foreground">Drag to rotate. Right-drag to pan. Scroll or pinch to zoom. Select a part in the list or the model.</div>
        </details>
      </div>
      <div className="status-bar"><span>FM-1 · {FM1_OUTER.width} × {FM1_OUTER.depth} × {FM1_OUTER.height} mm</span><span aria-live="polite">{info ? info.name : "No part selected"}</span></div>
      </div>
      {inspectorOpen && <aside id="parts-inspector" aria-label="Parts inspector" className="min-w-0 border-t border-border bg-card lg:border-l lg:border-t-0">
        <h2 className="section-label inspector-row">Parts</h2>
        <ul className="text-sm">
          {PARTS_TABLE.map((p) => (
            <li key={p.id}>
              <div
                className={`flex w-full items-center gap-2 border-b border-border px-3 py-2 ${
                  selected === p.id ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="size-4 shrink-0"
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
                  aria-pressed={selected === p.id}
                  className="flex min-h-8 min-w-0 flex-1 items-center gap-2 text-left hover:underline"
                >
                  <span className="w-4 text-muted-foreground">{p.id}</span>
                  <span className="break-words">{p.name}</span>
                </button>
                {isPrintPart(p.id) && <input type="color" aria-label={`${p.name} print color`} title={`${p.name} print color`} value={colors[p.id]} onChange={e => { if (isPrintPart(p.id)) setColor(p.id,e.target.value); }} className="h-8 w-9 shrink-0 cursor-pointer rounded-sm border border-input bg-background p-0.5" />}
              </div>
            </li>
          ))}
          <li>
            <div className="flex w-full items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                className="size-3.5 shrink-0 "
                checked={visible.PCB}
                aria-label="Show PCB"
                onChange={() => toggle("PCB")}
              />
              <span className="w-4 text-muted-foreground">·</span>
              <span className="text-muted-foreground">PCB</span>
            </div>
          </li>
        </ul>
        <div className="flex gap-2 border-b border-border p-3">
          <button
            type="button"
            className="tool-button flex-1"
            onClick={() => setVisible({ ...ALL_VISIBLE })}
          >
            Show all
          </button>
          <button
            type="button"
            className="tool-button flex-1"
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
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2"><span className="text-xs text-muted-foreground">Print colors</span><button type="button" className="tool-button" onClick={resetColors}>Reset</button></div>
        <div className="p-3 text-sm">
          {info ? (
            <>
              <p className="text-xs text-muted-foreground">
                {info.id} · {info.name}
              </p>
              <p className="mt-1 font-medium">{info.partNo}</p>
              <p className="mt-1 text-muted-foreground">{info.note}</p>
            </>
          ) : (
            <p className="text-muted-foreground">
              Select a part to see its sourcing information.
            </p>
          )}
        </div>
      </aside>}
    </section>
  );
}

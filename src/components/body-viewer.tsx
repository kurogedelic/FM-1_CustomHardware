"use client";

import { Canvas } from "@react-three/fiber";
import { Center, ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  buildBottomShell,
  buildIoInsert,
  buildSpeakerLid,
  buildTopShell,
  ioInsertPose,
} from "@/lib/body-geometry";
import { BodyParams, FM1_OUTER, SPEAKER, toOuter } from "@/lib/fm1-spec";
import { buildPhotoInternalPreview, disposePreview } from "@/lib/preview-parts";
import type { PrintColors } from "@/lib/print-colors";

function ShellMeshes({ params, colors }: { params: BodyParams; colors: PrintColors }) {
  const [top, setTop] = useState<THREE.BufferGeometry | null>(null);
  const [bottom, setBottom] = useState<THREE.BufferGeometry | null>(null);
  const [lid, setLid] = useState<THREE.BufferGeometry | null>(null);
  const [insert, setInsert] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = () => {
      const clearShells = () => {
        setTop((prev) => {
          prev?.dispose();
          return null;
        });
        setBottom((prev) => {
          prev?.dispose();
          return null;
        });
      };

      if (params.part === "spkLid") {
        const nextLid = buildSpeakerLid(params);
        if (cancelled) {
          nextLid.dispose();
          return;
        }
        clearShells();
        setInsert((prev) => {
          prev?.dispose();
          return null;
        });
        setLid((prev) => {
          prev?.dispose();
          return nextLid;
        });
        return;
      }

      if (params.part === "ioInsert") {
        const nextInsert = buildIoInsert(params);
        if (cancelled) {
          nextInsert.dispose();
          return;
        }
        clearShells();
        setLid((prev) => {
          prev?.dispose();
          return null;
        });
        setInsert((prev) => {
          prev?.dispose();
          return nextInsert;
        });
        return;
      }

      const nextTop = params.part === "bottom" ? null : buildTopShell(params);
      const nextBottom = params.part === "top" ? null : buildBottomShell(params);
      const showLid = params.part === "bottom" || params.part === "both";
      const nextLid = showLid ? buildSpeakerLid(params) : null;
      const showInsert = params.part === "both" || params.part === "bottom";
      const nextInsert = showInsert ? buildIoInsert(params) : null;
      if (cancelled) {
        nextTop?.dispose();
        nextBottom?.dispose();
        nextLid?.dispose();
        nextInsert?.dispose();
        return;
      }
      setTop((prev) => {
        prev?.dispose();
        return nextTop;
      });
      setBottom((prev) => {
        prev?.dispose();
        return nextBottom;
      });
      setLid((prev) => {
        prev?.dispose();
        return nextLid;
      });
      setInsert((prev) => {
        prev?.dispose();
        return nextInsert;
      });
    };
    const id = window.setTimeout(run, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [params]);

  const materials = useMemo(() => {
    const shell = (color:string) => new THREE.MeshStandardMaterial({ color, roughness:0.48, metalness:0.08, transparent:params.showInternals, opacity:params.showInternals ? 0.82 : 1 });
    return { A:shell(colors.A), B:shell(colors.B), C:new THREE.MeshStandardMaterial({color:colors.C,roughness:0.75}), G:new THREE.MeshStandardMaterial({color:colors.G,roughness:0.7}) };
  }, [colors.A, colors.B, colors.C, colors.G, params.showInternals]);
  useEffect(() => () => { Object.values(materials).forEach(m=>m.dispose()); }, [materials]);

  const internals = useMemo(() => {
    if (
      !params.showInternals ||
      params.part === "spkLid" ||
      params.part === "ioInsert"
    ) {
      return null;
    }
    return buildPhotoInternalPreview(params);
  }, [params]);

  const lidPose = useMemo(() => {
    const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
    // Open mouth on the well rim; chamber + flange rise toward the PCB
    const z = params.bottom + 0.9;
    return { x: spk.x, y: spk.y, z };
  }, [params]);

  const insertPose = useMemo(() => ioInsertPose(params), [params]);

  useEffect(() => () => { if (internals) disposePreview(internals); }, [internals]);

  const aloneLid = params.part === "spkLid";
  const aloneInsert = params.part === "ioInsert";
  const alone = aloneLid || aloneInsert;

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={
        alone ? [0, 0, 0] : [-FM1_OUTER.width / 2, 0, FM1_OUTER.depth / 2]
      }
    >
      {bottom ? (
        <mesh geometry={bottom} material={materials.B} castShadow receiveShadow />
      ) : null}
      {top ? (
        <mesh geometry={top} material={materials.A} castShadow receiveShadow />
      ) : null}
      {lid ? (
        <mesh
          geometry={lid}
          material={materials.C}
          position={
            aloneLid ? [0, 0, 0] : [lidPose.x, lidPose.y, lidPose.z]
          }
          castShadow
          receiveShadow
        />
      ) : null}
      {insert ? (
        <mesh
          geometry={insert}
          material={materials.G}
          position={
            aloneInsert
              ? [0, 0, 0]
              : [insertPose.x, insertPose.y, insertPose.z]
          }
          rotation={aloneInsert ? [0, 0, 0] : insertPose.rotation}
          castShadow
          receiveShadow
        />
      ) : null}
      {internals ? <primitive object={internals} /> : null}
    </group>
  );
}

export function BodyViewer({ params, colors }: { params: BodyParams; colors: PrintColors }) {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0.16, 0.19, 0.2], fov: 35, near: 0.01, far: 20 }}
        gl={{ antialias: true }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight
          castShadow
          position={[0.4, 0.6, 0.35]}
          intensity={1.35}
          shadow-mapSize={[1024, 1024]}
        />
        <group scale={0.001}>
          <Center>
            <ShellMeshes params={params} colors={colors} />
          </Center>
        </group>
        <ContactShadows
          position={[0, -0.05, 0]}
          opacity={0.35}
          scale={0.4}
          blur={2.2}
          far={0.4}
        />
        <Environment preset="city" />
        {/* Manual look only — no auto-spin */}
        <OrbitControls
          makeDefault
          enablePan
          minDistance={0.1}
          maxDistance={0.6}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}

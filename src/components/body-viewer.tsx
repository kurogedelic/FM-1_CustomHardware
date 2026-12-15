"use client";

import { Canvas } from "@react-three/fiber";
import { Center, ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  buildBottomShell,
  buildInternalPreview,
  buildIoInsert,
  buildSpeakerLid,
  buildTopShell,
  ioInsertPose,
} from "@/lib/body-geometry";
import { BodyParams, FM1_OUTER, SPEAKER, toOuter } from "@/lib/fm1-spec";

function ShellMeshes({ params }: { params: BodyParams }) {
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

  const shellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ff6a1a",
        roughness: 0.48,
        metalness: 0.08,
        transparent: true,
        opacity: params.showInternals ? 0.82 : 1,
      }),
    [params.showInternals],
  );

  const lidMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#3a3a3a",
        roughness: 0.75,
        metalness: 0.05,
      }),
    [],
  );

  const insertMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2c2c2c",
        roughness: 0.7,
        metalness: 0.06,
      }),
    [],
  );

  const internals = useMemo(() => {
    if (
      !params.showInternals ||
      params.part === "spkLid" ||
      params.part === "ioInsert"
    ) {
      return null;
    }
    return buildInternalPreview(params);
  }, [params]);

  const lidPose = useMemo(() => {
    const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
    // Open mouth on the well rim; chamber + flange rise toward the PCB
    const z = params.bottom + 0.9;
    return { x: spk.x, y: spk.y, z };
  }, [params]);

  const insertPose = useMemo(() => ioInsertPose(params), [params]);

  useEffect(() => {
    return () => {
      shellMat.dispose();
      lidMat.dispose();
      insertMat.dispose();
      internals?.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
    };
  }, [shellMat, lidMat, insertMat, internals]);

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
        <mesh geometry={bottom} material={shellMat} castShadow receiveShadow />
      ) : null}
      {top ? (
        <mesh geometry={top} material={shellMat} castShadow receiveShadow />
      ) : null}
      {lid ? (
        <mesh
          geometry={lid}
          material={lidMat}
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
          material={insertMat}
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

export function BodyViewer({ params }: { params: BodyParams }) {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0.16, 0.19, 0.2], fov: 35, near: 0.01, far: 20 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#f1eee9"]} />
        <ambientLight intensity={0.55} />
        <directionalLight
          castShadow
          position={[0.4, 0.6, 0.35]}
          intensity={1.35}
          shadow-mapSize={[1024, 1024]}
        />
        <group scale={0.001}>
          <Center>
            <ShellMeshes params={params} />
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
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 text-[0.7rem] text-neutral-400 sm:p-4">
        Drag rotate · right-drag pan · scroll zoom · settings at top right
      </div>
    </div>
  );
}

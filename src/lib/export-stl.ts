import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";

export function geometryToStl(geometry: THREE.BufferGeometry, name: string) {
  const mesh = new THREE.Mesh(geometry);
  const exporter = new STLExporter();
  const data = exporter.parse(mesh, { binary: true });
  return new Blob([data], { type: "model/stl" });
}

export function downloadStl(geometry: THREE.BufferGeometry, filename: string) {
  const blob = geometryToStl(geometry, filename);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function estimateTriangles(geometry: THREE.BufferGeometry) {
  const index = geometry.getIndex();
  if (index) return index.count / 3;
  const pos = geometry.getAttribute("position");
  return pos ? pos.count / 3 : 0;
}

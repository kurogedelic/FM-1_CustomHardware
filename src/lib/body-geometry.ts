import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import {
  BATTERY,
  BodyParams,
  FM1_OUTER,
  KEYS,
  KNOB_PROTRUSION,
  KNOBS,
  OCT,
  OPTIONS,
  PCB,
  REAR,
  SCREEN,
  SILICONE,
  SPEAKER,
  FEET,
  cavityCornerR,
  footCenters,
  rearPortLocalX,
  stackHeights,
  toOuter,
} from "./fm1-spec";

const portEvaluator = new Evaluator();
portEvaluator.attributes = ["position", "normal"];

function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0) {
  const shape = new THREE.Shape();
  const rad = Math.max(0.01, Math.min(r, w / 2, h / 2));
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  shape.moveTo(x0 + rad, y0);
  shape.lineTo(x0 + w - rad, y0);
  shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + rad);
  shape.lineTo(x0 + w, y0 + h - rad);
  shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - rad, y0 + h);
  shape.lineTo(x0 + rad, y0 + h);
  shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - rad);
  shape.lineTo(x0, y0 + rad);
  shape.quadraticCurveTo(x0, y0, x0 + rad, y0);
  return shape;
}

function holePath(w: number, h: number, r: number, cx: number, cy: number) {
  const path = new THREE.Path();
  const rad = Math.max(0.01, Math.min(r, w / 2, h / 2));
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  path.moveTo(x0 + rad, y0);
  path.lineTo(x0 + w - rad, y0);
  path.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + rad);
  path.lineTo(x0 + w, y0 + h - rad);
  path.quadraticCurveTo(x0 + w, y0 + h, x0 + w - rad, y0 + h);
  path.lineTo(x0 + rad, y0 + h);
  path.quadraticCurveTo(x0, y0 + h, x0, y0 + h - rad);
  path.lineTo(x0, y0 + rad);
  path.quadraticCurveTo(x0, y0, x0 + rad, y0);
  return path;
}

function circlePath(d: number, cx: number, cy: number) {
  const path = new THREE.Path();
  path.absarc(cx, cy, d / 2, 0, Math.PI * 2, false);
  return path;
}

/**
 * Braun / Dieter Rams grille: center + rings of 6·n equal dots, even pitch.
 */
function addRamsGrille(
  shape: THREE.Shape,
  cx: number,
  cy: number,
  apertureD: number,
) {
  const holeD = 1.55;
  const pitch = 2.35;
  const maxR = apertureD / 2 - holeD / 2 - 0.45;
  shape.holes.push(circlePath(holeD, cx, cy));
  for (let ring = 1; ring * pitch <= maxR + 0.01; ring++) {
    const r = ring * pitch;
    const n = ring * 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      shape.holes.push(
        circlePath(holeD, cx + Math.cos(a) * r, cy + Math.sin(a) * r),
      );
    }
  }
}

function extrude(
  shape: THREE.Shape,
  depth: number,
  z0: number,
  curveSegments = 12,
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments,
  });
  geo.translate(0, 0, z0);
  return geo;
}

/** Gap from housing boss OD to lid flat (mm). Tight — push the cutout closer. */
const HOUSING_BOSS_GAP = 0.35;

/** Nearest PCB housing boss relative to the speaker center (lid local XY). */
function nearestHousingBoss(bossOd: number) {
  const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
  let best: { dist: number; angle: number; clearR: number } | null = null;
  for (const [sx, sy] of PCB.screws) {
    const p = toOuter(sx, sy);
    const dist = Math.hypot(p.x - spk.x, p.y - spk.y);
    const clearR = dist - bossOd / 2 - HOUSING_BOSS_GAP;
    if (!best || dist < best.dist) {
      best = {
        dist,
        angle: Math.atan2(p.y - spk.y, p.x - spk.x),
        clearR,
      };
    }
  }
  return best;
}

/**
 * Disc that stays clear of the nearby housing boss via a flat chord
 * (sealed — not a hole into the chamber).
 */
function discClearingBoss(r: number, bossOd: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hit = nearestHousingBoss(bossOd);
  if (!hit || hit.clearR >= r - 0.05) {
    shape.absarc(0, 0, r, 0, Math.PI * 2, false);
    return shape;
  }
  const chordDist = Math.max(8, Math.min(r - 0.2, hit.clearR));
  const half = Math.acos(Math.min(0.999, Math.max(0.05, chordDist / r)));
  const t1 = hit.angle - half;
  const t2 = hit.angle + half;
  // Chord on the boss side, then the *major* arc the long way around
  // (CCW from t2 → t1+2π). The previous winding kept the boss-side cap.
  shape.moveTo(Math.cos(t1) * r, Math.sin(t1) * r);
  shape.lineTo(Math.cos(t2) * r, Math.sin(t2) * r);
  shape.absarc(0, 0, r, t2, t1 + Math.PI * 2, false);
  return shape;
}

function tubeBoss(
  od: number,
  id: number,
  h: number,
  x: number,
  y: number,
  z0: number,
): THREE.BufferGeometry | null {
  if (h <= 0.2) return null;
  const shape = new THREE.Shape();
  shape.absarc(x, y, od / 2, 0, Math.PI * 2, false);
  shape.holes.push(circlePath(id, x, y));
  return extrude(shape, h, z0);
}

function finalize(parts: (THREE.BufferGeometry | null)[]) {
  const list = parts.filter(Boolean) as THREE.BufferGeometry[];
  const merged = mergeGeometries(list, false);
  list.forEach((g) => g.dispose());
  if (!merged) {
    return new THREE.BoxGeometry(1, 1, 1);
  }
  merged.computeVertexNormals();
  return merged;
}

function addFaceCutouts(shape: THREE.Shape, p: BodyParams) {
  const tol = p.cutoutTol;

  // Square view hole (240×240 AA) — module pocket under the face is taller
  const screen = toOuter(SCREEN.cx, SCREEN.cy);
  const win = SCREEN.faceWindow + 2 * tol;
  shape.holes.push(
    holePath(win, win, SCREEN.windowR, screen.x, screen.y),
  );

  const keys = toOuter(KEYS.cx, KEYS.cy);
  shape.holes.push(
    holePath(KEYS.w + 2 * tol, KEYS.h + 2 * tol, KEYS.r, keys.x, keys.y),
  );

  const options = toOuter(OPTIONS.cx, OPTIONS.cy);
  shape.holes.push(
    holePath(
      OPTIONS.w + 2 * tol,
      OPTIONS.h + 2 * tol,
      OPTIONS.r,
      options.x,
      options.y,
    ),
  );

  const oct = toOuter(OCT.cx, OCT.cy);
  shape.holes.push(
    holePath(OCT.w + 2 * tol, OCT.h + 2 * tol, OCT.r, oct.x, oct.y),
  );

  for (const [kx, ky] of KNOBS) {
    const { x, y } = toOuter(kx, ky);
    shape.holes.push(circlePath(p.knobHoleD, x, y));
  }

  // No face LED — status LED is on the rear I/O insert only.
}

export function buildTopShell(p: BodyParams): THREE.BufferGeometry {
  const { width: W, depth: D, height: H } = FM1_OUTER;
  const { splitZ } = stackHeights(p);
  const wallH = H - splitZ - p.face;
  const parts: (THREE.BufferGeometry | null)[] = [];

  // Faceplate with control cutouts
  const face = roundedRect(W, D, p.cornerRadius, W / 2, D / 2);
  addFaceCutouts(face, p);
  parts.push(extrude(face, p.face, H - p.face));

  // Side walls (ring)
  if (wallH > 0.2) {
    const wall = roundedRect(W, D, p.cornerRadius, W / 2, D / 2);
    const cavR = cavityCornerR(p.cornerRadius, p.wall);
    wall.holes.push(
      holePath(W - 2 * p.wall, D - 2 * p.wall, cavR, W / 2, D / 2),
    );
    parts.push(extrude(wall, wallH, splitZ));
  }

  // Screw bosses from underside of face
  const bossH = Math.max(3.2, p.pcbToFace - 0.3);
  for (const [sx, sy] of PCB.screws) {
    const { x, y } = toOuter(sx, sy);
    parts.push(tubeBoss(p.bossOd, p.bossId, bossH, x, y, H - p.face - bossH));
  }

  let geo = finalize(parts);
  geo = carveLcdPocket(geo, p, H);
  geo = carveSiliconeSeats(geo, p, H);
  // Top is the lid over the open-top bottom I/O pocket
  geo = carveRearInsertLidClearance(geo, p);
  return geo;
}

/**
 * Underside seats for silicone key / options / OCT pads — flange pocket
 * slightly larger than each face window.
 */
function carveSiliconeSeats(
  geo: THREE.BufferGeometry,
  p: BodyParams,
  H: number,
): THREE.BufferGeometry {
  const depth = Math.min(SILICONE.seatDepth, p.face - 0.5);
  if (depth < 0.35) return geo;
  const f = SILICONE.flange;
  const windows = [
    { pos: toOuter(KEYS.cx, KEYS.cy), w: KEYS.w, h: KEYS.h, r: KEYS.r },
    { pos: toOuter(OPTIONS.cx, OPTIONS.cy), w: OPTIONS.w, h: OPTIONS.h, r: OPTIONS.r },
    { pos: toOuter(OCT.cx, OCT.cy), w: OCT.w, h: OCT.h, r: OCT.r },
  ];

  let brush = new Brush(geo);
  for (const win of windows) {
    const shape = roundedRect(
      win.w + 2 * f,
      win.h + 2 * f,
      win.r + f * 0.45,
      win.pos.x,
      win.pos.y,
    );
    const cutter = extrude(shape, depth + 0.08, H - p.face);
    brush = portEvaluator.evaluate(brush, new Brush(cutter), SUBTRACTION);
    cutter.dispose();
  }
  brush.prepareGeometry();
  const out = brush.geometry.clone();
  out.computeVertexNormals();
  return out;
}

/**
 * Underside of the face: shallow seat for the compat LCD module + FPC channel
 * toward the keyboard (-Y). Module is taped into the pocket.
 */
function carveLcdPocket(
  geo: THREE.BufferGeometry,
  p: BodyParams,
  H: number,
): THREE.BufferGeometry {
  const screen = toOuter(SCREEN.cx, SCREEN.cy);
  const clear = 0.35;
  const pocketW = SCREEN.moduleW + 2 * clear;
  const pocketH = SCREEN.moduleH + 2 * clear;
  // Leave a thin lip at the outer face; rest of the 1.93 mm module sits in free space
  const pocketDepth = Math.min(p.face - 0.55, SCREEN.panelThick + 0.15);
  if (pocketDepth < 0.4) return geo;

  let brush = new Brush(geo);
  // Rounded pocket matching the face window language
  const pocketShape = roundedRect(
    pocketW,
    pocketH,
    Math.min(SCREEN.windowR + 0.4, pocketW / 2 - 0.2, pocketH / 2 - 0.2),
    screen.x,
    screen.y,
  );
  const pocket = extrude(pocketShape, pocketDepth + 0.08, H - p.face);
  brush = portEvaluator.evaluate(brush, new Brush(pocket), SUBTRACTION);
  pocket.dispose();

  // FPC exits the module “bottom” → keyboard side (−Y in outer frame)
  const fpcW = SCREEN.fpcTipW + 1.2;
  const fpcLen = SCREEN.fpcLen + 2.0;
  const fpcDepth = Math.min(pocketDepth, 0.9);
  const fpc = new THREE.BoxGeometry(fpcW, fpcLen, fpcDepth + 0.08);
  const fpcY =
    screen.y - SCREEN.moduleH / 2 - clear - fpcLen / 2 + 0.6;
  fpc.translate(screen.x, fpcY, H - p.face + fpcDepth / 2);
  brush = portEvaluator.evaluate(brush, new Brush(fpc), SUBTRACTION);
  fpc.dispose();

  brush.prepareGeometry();
  const out = brush.geometry.clone();
  out.computeVertexNormals();
  return out;
}

/** Slit height including cutout tolerance. */
function rearSlitH(p: BodyParams) {
  return p.bayH + 2 * p.cutoutTol;
}

/**
 * Bay centre Z — open-top U in the bottom up to the split.
 * No bridge in the bottom (avoids supports); top shell is the lid.
 */
function rearBayZ(p: BodyParams) {
  const { splitZ } = stackHeights(p);
  return splitZ - rearSlitH(p) / 2;
}

/**
 * Bottom rear wall: open-top rounded U + rebate.
 * Cut through the rim so FDM needs no support bridge.
 */
function carveRearInsertPocketBottom(geo: THREE.BufferGeometry, p: BodyParams) {
  const { depth: D } = FM1_OUTER;
  const { splitZ } = stackHeights(p);
  const slitW = p.bayW + 2 * p.cutoutTol;
  const slitH = rearSlitH(p);
  const z0 = splitZ - slitH;
  const cutH = slitH + 0.8;
  const cutZ = z0 + cutH / 2 - 0.15;
  const { x: bayX } = toOuter(REAR.bayCx, 0);
  let brush = new Brush(geo);

  const slitR = Math.min(p.bayCornerR, slitW / 2, cutH / 2);
  const slitShape = roundedRect(slitW, cutH, slitR);
  const slitDepth = p.wall + 2.4;
  const slit = extrude(slitShape, slitDepth, 0, 20);
  slit.rotateX(Math.PI / 2);
  slit.translate(bayX, D + 0.4, cutZ);
  brush = portEvaluator.evaluate(brush, new Brush(slit), SUBTRACTION);

  const rebateD = Math.max(1.2, p.bayDepth);
  const rw = slitW + 2.4;
  const rz0 = Math.max(0.35, z0 - 0.6);
  const rz1 = splitZ + 0.4;
  const rebateH = Math.max(0.5, rz1 - rz0);
  const rebateShape = roundedRect(
    rw,
    rebateH,
    Math.min(p.bayCornerR + 0.6, rw / 2, rebateH / 2),
  );
  const rebate = extrude(rebateShape, rebateD + 0.4, 0, 20);
  rebate.rotateX(Math.PI / 2);
  rebate.translate(bayX, D - p.wall + 0.2, (rz0 + rz1) / 2);
  brush = portEvaluator.evaluate(brush, new Brush(rebate), SUBTRACTION);

  brush.prepareGeometry();
  const out = brush.geometry.clone();
  out.computeVertexNormals();
  return out;
}

/** Top underside clearance at the rear — flange seats; outer wall stays the lid. */
function carveRearInsertLidClearance(
  geo: THREE.BufferGeometry,
  p: BodyParams,
) {
  const { depth: D } = FM1_OUTER;
  const { splitZ } = stackHeights(p);
  const { x: bayX } = toOuter(REAR.bayCx, 0);
  const rw = p.bayW + 2 * p.cutoutTol + 2.4;
  const rebateD = Math.max(1.2, p.bayDepth);
  const clearH = 1.0;
  let brush = new Brush(geo);
  const cutter = new THREE.BoxGeometry(rw, p.wall + rebateD + 0.8, clearH);
  cutter.translate(
    bayX,
    D - p.wall / 2 - rebateD / 2,
    splitZ + clearH / 2 - 0.02,
  );
  brush = portEvaluator.evaluate(brush, new Brush(cutter), SUBTRACTION);
  brush.prepareGeometry();
  const out = brush.geometry.clone();
  out.computeVertexNormals();
  return out;
}

/** Outside foot wells — shallow blind pockets, no through-holes. */
function carveFootPockets(geo: THREE.BufferGeometry, p: BodyParams) {
  let brush = new Brush(geo);
  const depth = Math.min(1.0, Math.max(0.5, p.bottom - 0.55));
  const r = FEET.d / 2 + 0.25;
  for (const [fx, fy] of footCenters(p.cornerRadius)) {
    const cutter = new THREE.CylinderGeometry(r, r, depth + 0.05, 28);
    cutter.rotateX(Math.PI / 2);
    cutter.translate(fx, fy, depth / 2);
    brush = portEvaluator.evaluate(brush, new Brush(cutter), SUBTRACTION);
  }
  brush.prepareGeometry();
  const out = brush.geometry.clone();
  out.computeVertexNormals();
  return out;
}

export function buildBottomShell(p: BodyParams): THREE.BufferGeometry {
  const { width: W, depth: D } = FM1_OUTER;
  const { splitZ } = stackHeights(p);
  const wallH = splitZ - p.bottom;
  const parts: (THREE.BufferGeometry | null)[] = [];

  // Floor: Dieter Rams–style concentric grille + screw holes
  const floor = roundedRect(W, D, p.cornerRadius, W / 2, D / 2);
  const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
  addRamsGrille(floor, spk.x, spk.y, SPEAKER.d);
  for (const [sx, sy] of PCB.screws) {
    const { x, y } = toOuter(sx, sy);
    floor.holes.push(circlePath(p.bossId + 0.3, x, y));
  }
  parts.push(extrude(floor, p.bottom, 0));

  // Side walls — cavity R sized for PCB corners (not outerR−wall)
  if (wallH > 0.2) {
    const wall = roundedRect(W, D, p.cornerRadius, W / 2, D / 2);
    const cavR = cavityCornerR(p.cornerRadius, p.wall);
    wall.holes.push(
      holePath(W - 2 * p.wall, D - 2 * p.wall, cavR, W / 2, D / 2),
    );
    parts.push(extrude(wall, wallH, p.bottom));
  }

  // Housing screw posts
  const postH = Math.max(2, splitZ - 0.4);
  for (const [sx, sy] of PCB.screws) {
    const { x, y } = toOuter(sx, sy);
    parts.push(tubeBoss(p.bossOd, p.bossId + 0.2, postH, x, y, 0.2));
  }

  // Speaker well: Ø28 seat (tight OD so it clears the nearby housing boss) + 2 lid posts
  {
    const capsuleH = Math.min(SPEAKER.h + 0.5, wallH - 1.0);
    // Keep well outside edge shy of the nearest PCB post.
    const outerR = SPEAKER.d / 2 + 0.8;
    const ring = new THREE.Shape();
    ring.absarc(spk.x, spk.y, outerR, 0, Math.PI * 2, false);
    ring.holes.push(circlePath(SPEAKER.d + 0.25, spk.x, spk.y));
    parts.push(extrude(ring, capsuleH, p.bottom));

    const bossH = Math.min(
      SPEAKER.chamberH + SPEAKER.lidThick + 1.4,
      Math.max(5.5, wallH * 0.75),
    );
    for (const deg of SPEAKER.bossAnglesDeg) {
      const a = (deg * Math.PI) / 180;
      const bx = spk.x + Math.cos(a) * SPEAKER.bossRingR;
      const by = spk.y + Math.sin(a) * SPEAKER.bossRingR;
      if (bx < 4 || bx > W - 4 || by < 4 || by > D - 4) continue;
      parts.push(tubeBoss(4.0, 1.7, bossH, bx, by, p.bottom));
    }
  }

  // Mating lip step on rim
  if (wallH > 1.2) {
    const cavR = cavityCornerR(p.cornerRadius, p.wall);
    const lip = roundedRect(
      W - 1.2,
      D - 1.2,
      Math.max(0.2, p.cornerRadius - 0.6),
      W / 2,
      D / 2,
    );
    lip.holes.push(
      holePath(
        W - 2 * p.wall - 1.1,
        D - 2 * p.wall - 1.1,
        Math.max(0.2, cavR - 0.55),
        W / 2,
        D / 2,
      ),
    );
    parts.push(extrude(lip, 0.8, splitZ - 0.8));
  }

  let geo = finalize(parts);
  geo = carveFootPockets(geo, p);
  geo = carveRearInsertPocketBottom(geo, p);
  return geo;
}

/**
 * Stock-like speaker lid: sealed Ø30 disc + 2 screw tabs.
 * Solid back (no vent) — louder path is out the floor grille.
 * Right-mid housing boss sits ~17 mm away, so the Ø30 rim gets a flat
 * chord on that side only (chamber stays closed).
 */
export function buildSpeakerLid(p: BodyParams): THREE.BufferGeometry {
  const thick = SPEAKER.lidThick;
  const chamberH = SPEAKER.chamberH;
  const lidR = SPEAKER.lidD / 2;
  const hit = nearestHousingBoss(p.bossOd);
  // Chamber stays inside the flat; leave a hair so the wall doesn’t recreate the clash
  const rimLimit = hit ? Math.min(lidR - 0.35, hit.clearR - 0.1) : lidR - 0.35;
  const wallOuterR = Math.min(rimLimit, SPEAKER.d / 2 + 0.2);
  const innerR = Math.max(10.2, wallOuterR - 1.25);
  const earR = SPEAKER.earOd / 2;
  const parts: (THREE.BufferGeometry | null)[] = [];
  const seg = 48;

  // Sealed Ø30 back with flat clearance toward the housing boss
  parts.push(extrude(discClearingBoss(lidR, p.bossOd), thick, chamberH, seg));

  // Two screw tabs (stock is 2 places)
  for (const deg of SPEAKER.bossAnglesDeg) {
    const a = (deg * Math.PI) / 180;
    const ex = Math.cos(a) * SPEAKER.bossRingR;
    const ey = Math.sin(a) * SPEAKER.bossRingR;
    const ear = new THREE.Shape();
    ear.absarc(ex, ey, earR, 0, Math.PI * 2, false);
    ear.holes.push(circlePath(SPEAKER.lidHoleD, ex, ey));
    parts.push(extrude(ear, thick, chamberH, seg));
  }

  // Chamber wall only — no bottom lip sticking past the cup
  const wall = discClearingBoss(wallOuterR, p.bossOd);
  wall.holes.push(circlePath(innerR * 2, 0, 0));
  parts.push(extrude(wall, chamberH + 0.02, 0, seg));

  return finalize(parts);
}

/** Punch LED / power / USB-C / MIDI / headphone openings into an insert face. */
function addRearPortHoles(shape: THREE.Shape) {
  const ledX = rearPortLocalX(REAR.ledX);
  const powerX = rearPortLocalX(REAR.powerX);
  const usbX = rearPortLocalX(REAR.usbX);
  const midiX = rearPortLocalX(REAR.midiX);
  const audioX = rearPortLocalX(REAR.audioX);
  shape.holes.push(circlePath(REAR.ledD, ledX, 0));
  shape.holes.push(
    holePath(REAR.powerW, REAR.powerH, REAR.powerR, powerX, 0),
  );
  shape.holes.push(holePath(REAR.usbW, REAR.usbH, REAR.usbR, usbX, 0));
  shape.holes.push(circlePath(REAR.midiD, midiX, 0));
  shape.holes.push(circlePath(REAR.audioD, audioX, 0));
}

/**
 * Separately printed rear I/O insert.
 * Local coords: XY = bay face (X along width, Y along height), Z = 0 at outer
 * face, +Z toward the inside (flange). Seat into the shell slit + rebate.
 */
export function buildIoInsert(p: BodyParams): THREE.BufferGeometry {
  const faceW = p.bayW;
  const faceH = p.bayH;
  const faceR = p.bayCornerR;
  const faceT = p.wall;
  const flangeT = Math.max(1.0, p.bayDepth);
  const oh = REAR.flangeOverhang;
  const flangeW = faceW + 2 * oh;
  const flangeH = faceH + 2 * oh;
  const flangeR = faceR + oh * 0.4;
  const parts: (THREE.BufferGeometry | null)[] = [];
  const seg = 28;

  const face = roundedRect(faceW, faceH, faceR);
  addRearPortHoles(face);
  parts.push(extrude(face, faceT, 0, seg));

  const flange = roundedRect(flangeW, flangeH, flangeR);
  addRearPortHoles(flange);
  parts.push(extrude(flange, flangeT, faceT, seg));

  // Headphone boss on the outer face (beyond bay floor)
  const audioX = rearPortLocalX(REAR.audioX);
  const bossH = REAR.headphoneBoss;
  const bossOd = REAR.audioBossOd;
  const boss = new THREE.Shape();
  boss.absarc(audioX, 0, bossOd / 2, 0, Math.PI * 2, false);
  boss.holes.push(circlePath(REAR.audioD, audioX, 0));
  parts.push(extrude(boss, bossH, -bossH, seg));

  return finalize(parts);
}

/** World pose for the insert seated in the bottom rear pocket (outer face flush). */
export function ioInsertPose(p: BodyParams) {
  const { depth: D } = FM1_OUTER;
  const { x: bayX } = toOuter(REAR.bayCx, 0);
  return {
    x: bayX,
    y: D,
    z: rearBayZ(p),
    /** Map local Z (into housing) → shell −Y. */
    rotation: [Math.PI / 2, 0, 0] as [number, number, number],
  };
}

export function buildInternalPreview(p: BodyParams): THREE.Group {
  const g = new THREE.Group();
  const { pcbTopFromBottomOuter } = stackHeights(p);

  const pcbMat = new THREE.MeshStandardMaterial({
    color: "#1f7a45",
    roughness: 0.55,
    metalness: 0.08,
  });
  const siliconeMat = new THREE.MeshStandardMaterial({
    color: "#c45c38",
    roughness: 0.88,
  });
  const knobMat = new THREE.MeshStandardMaterial({
    color: "#222",
    roughness: 0.35,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: "#0b1220",
    roughness: 0.25,
    metalness: 0.25,
  });
  const batMat = new THREE.MeshStandardMaterial({
    color: "#30343c",
    roughness: 0.7,
  });

  const pcbShape = roundedRect(PCB.width, PCB.depth, PCB.cornerR);
  const pcbGeo = extrude(pcbShape, PCB.thick, 0, 16);
  const pcb = new THREE.Mesh(pcbGeo, pcbMat);
  const pcbPos = toOuter(PCB.xMin + PCB.width / 2, PCB.yMin + PCB.depth / 2);
  pcb.position.set(pcbPos.x, pcbPos.y, pcbTopFromBottomOuter - PCB.thick);
  g.add(pcb);

  const keys = new THREE.Mesh(
    new THREE.BoxGeometry(KEYS.w, KEYS.h, 5.8),
    siliconeMat,
  );
  const keysPos = toOuter(KEYS.cx, KEYS.cy);
  keys.position.set(keysPos.x, keysPos.y, pcbTopFromBottomOuter + 5.8 / 2);
  g.add(keys);

  const options = new THREE.Mesh(
    new THREE.BoxGeometry(OPTIONS.w, OPTIONS.h, 5.0),
    siliconeMat,
  );
  const optPos = toOuter(OPTIONS.cx, OPTIONS.cy);
  options.position.set(optPos.x, optPos.y, pcbTopFromBottomOuter + 2.5);
  g.add(options);

  for (const [kx, ky] of KNOBS) {
    const { x, y } = toOuter(kx, ky);
    const faceTop = FM1_OUTER.height;
    const knobTop = faceTop + KNOB_PROTRUSION;
    const knobH = knobTop - pcbTopFromBottomOuter;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3, knobH, 18),
      knobMat,
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(x, y, pcbTopFromBottomOuter + knobH / 2);
    g.add(shaft);
  }

  // Compat LCD module outline (not the outer cover window)
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(SCREEN.moduleW, SCREEN.moduleH, SCREEN.thick),
    screenMat,
  );
  const screenPos = toOuter(SCREEN.cx, SCREEN.cy);
  screen.position.set(
    screenPos.x,
    screenPos.y,
    pcbTopFromBottomOuter + SCREEN.thick / 2 + 0.2,
  );
  g.add(screen);

  const bat = new THREE.Mesh(
    new THREE.BoxGeometry(BATTERY.w, BATTERY.d, BATTERY.h),
    batMat,
  );
  const batPos = toOuter(
    BATTERY.xMin + BATTERY.w / 2,
    BATTERY.yMin + BATTERY.d / 2,
  );
  bat.position.set(
    batPos.x,
    batPos.y,
    pcbTopFromBottomOuter - PCB.thick - BATTERY.h / 2,
  );
  g.add(bat);

  return g;
}

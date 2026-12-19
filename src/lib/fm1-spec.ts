/**
 * FM-1 Custom Hardware — calibrated FM-1 body / PCB coordinates (mm).
 *
 * Open clone / maintenance / drop-in shell for the M-VAVE FM-1.
 * Outer size: owner calipers on the plastic shell only
 * (no knobs / feet / protruding buttons). Published marketing size
 * 161.5 × 96.5 × 28.6 includes those protrusions.
 * Panel XY / cutouts / screw map: adapted from the CC BY-SA 4.0 measurements in
 * sgmk/FM-1-Parametric-Vintage-Case-for-Lasercutting and the FM-1 Developers’ Wiki teardown.
 * Not affiliated with M-VAVE / Cuvave.
 */

export const FM1_OUTER = {
  width: 160.5,
  depth: 96.7,
  height: 17.3,
} as const;

/**
 * Outer corner R. Owner said ~2× the first 6mm guess (=12).
 * Tracker photos still look a bit fuller than R12 arcs → use 14 for now.
 */
export const OUTER_CORNER_R = 14;

/** Community faceplate reference frame used for cutout centers. */
export const FM1_REF = {
  width: 162,
  depth: 97,
} as const;

export const PCB = {
  /** PCB origin in FM1_REF (community absolute frame). */
  xMin: 2.75,
  yMin: 3.0,
  width: 156.5,
  depth: 91.0,
  thick: 1.6,
  /** Board corner radius — square tips will not clear a large inner fillet. */
  cornerR: 5.5,
  holeD: 2.6,
  /**
   * Mounting holes in FM1_REF absolute XY (same frame as knobs/cutouts).
   * NOT PCB-local — subtract xMin/yMin for board-relative coords.
   */
  screws: [
    [7.3, 89.0],
    [83.0, 89.0],
    [154.5, 89.0],
    [7.3, 44.5],
    [83.0, 44.5],
    [154.5, 44.5],
  ] as const,
};

/** Screw centers in PCB-local XY (origin = PCB front-left / keyboard-left). */
export function pcbScrewLocals() {
  return PCB.screws.map(
    ([x, y]) => [x - PCB.xMin, y - PCB.yMin] as [number, number],
  );
}

/**
 * Face window center still from community map.
 * Compat module (owner find): 1.54″ 240×240 “A11” — overall 31.50×33.72,
 * glass 30.12×33.12, AA 27.72², thick 1.93 (panel 1.43), FPC bottom 15+4 mm / 10-pin.
 * Outer cover opening stays owner-measured 38.5² on the stock shell look.
 *
 * Face through-hole is **square** (AA is 240×240) — do not use the tall glass
 * outline or the window looks portrait. Module pocket under the face stays
 * 31.50×33.72 so the board seats on a lip.
 */
export const SCREEN = {
  cx: 61.1,
  cy: 70.2,
  /** Owner: LCD cover outer, measured on assembled shell. */
  bezelW: 38.5,
  bezelH: 38.5,
  /** Compat module overall (W×H). FPC exits the H- bottom edge. */
  moduleW: 31.5,
  moduleH: 33.72,
  glassW: 30.12,
  glassH: 33.12,
  /**
   * Face view cutout (square). AA 27.72 + ~1.2 mm margin; sits inside glass.
   */
  faceWindow: 30.0,
  /** Face window corner R (rounded opening). */
  windowR: 3.5,
  /** Active area (square). */
  lcdW: 27.72,
  lcdH: 27.72,
  /** AA inset from module top / left edges. */
  aaInsetTop: 1.31,
  aaInsetLeft: 1.89,
  thick: 1.93,
  panelThick: 1.43,
  fpcLen: 15.0,
  fpcTip: 4.0,
  fpcTipW: 5.5,
  pins: 10,
  partHint: "HD154026C10 · 1.54″ 240×240 A11 · 31.50×33.72×1.93",
};

/** Knob shaft / cap protrusion above the outer face (owner calipers). */
export const KNOB_PROTRUSION = 7.4;

/** Owner exterior: key window 148.6 × 34.5, R5.2. Centers still from community map. */
export const KEYS = {
  cx: 81.0,
  cy: 24.25,
  w: 148.6,
  h: 34.5,
  r: 5.2,
};

/** Owner: 12 function buttons 63 × 23, R2.7. */
export const OPTIONS = {
  cx: 118.15,
  cy: 58.65,
  w: 63.0,
  h: 23.0,
  r: 2.7,
};

/** Owner: OCT 24.5 × 8.6, R1.2. */
export const OCT = {
  cx: 22.6,
  cy: 51.3,
  w: 24.5,
  h: 8.6,
  r: 1.2,
};

/**
 * Silicone pad seats under the face (flange around each window).
 * Depth leaves a thin outer lip; flange overhang is approximate until the
 * real pad is measured.
 */
export const SILICONE = {
  /** Extra XY beyond each face window for the pad flange. */
  flange: 1.6,
  /** Pocket depth into the face underside (mm). */
  seatDepth: 1.15,
} as const;

export const KNOBS = [
  [14.0, 81.0],
  [31.0, 81.0],
  [14.0, 64.0],
  [31.0, 64.0],
  [91.0, 81.0],
  [109.0, 81.0],
  [127.0, 81.0],
  [145.0, 81.0],
] as const;

/**
 * Rear I/O — looking at the back face, right → left:
 * LED window, power switch, USB-C, TRS MIDI, headphone.
 * Bay size from owner calipers on the recessed pocket.
 * Open-bottom U in the **top shell's** rear wall (the ports live in the top on
 * the real unit); printed face-down it opens upward — no bridge / no supports.
 * Drop the insert in from the seam, flange → rebate; the flat bottom lid closes it.
 * Port openings — tune after a fit print against a real PCB.
 */
export const REAR = {
  powerX: 37.85,
  /** Power: 7 × 4.5 stadium (pill). */
  powerW: 7.0,
  powerH: 4.5,
  powerR: 2.25,
  /**
   * Indicator: 4 mm from the LED-side edge of the power hole
   * (powerX − powerW/2 − 4 = 30.35).
   */
  ledX: 37.85 - 7.0 / 2 - 4.0,
  usbX: 50.0,
  midiX: 63.25,
  audioX: 75.0,
  portFaceY: 94.6,
  bayW: 54.1,
  bayH: 8.7,
  bayDepth: 2.0,
  bayCornerR: 1.7,
  /** Raised ring around headphone — just enough to feel (~0.2 mm). */
  headphoneBoss: 0.2,
  /** Approximate bay center in FM1_REF X (mid of port cluster). */
  bayCx: (33.8 + 75.0) / 2,
  /**
   * Flange overhang beyond face (mm each side).
   * Rebate is slit+2.4; with cutoutTol 0.5 that leaves ≈0.7/side around the flange.
   */
  flangeOverhang: 1.0,
  /** Port openings in the printed insert. */
  ledD: 1.5,
  usbW: 9.0,
  usbH: 3.4,
  usbR: 1.0,
  /** 3.5 mm jack panel holes. */
  midiD: 4.0,
  audioD: 4.0,
  /** Boss OD around headphone (beyond audioD). */
  audioBossOd: 6.0,
};

/**
 * Stock-compatible: SAMESKY CMS-28588N-L152A family, Ø28 mm.
 * Owner calipers on the swirl grille read ~27.7 (opening); pocket uses 28.
 * Position: 23.4 from the right short edge viewed from the underside;
 * in front/PCB coordinates this is the left edge. Tracker photo suggests
 * Y ≈ 34 from the keyboard edge (provisional, verify with calipers).
 *
 * Inner lid matches stock: sealed Ø30 disc, 2 screws (not 3). Solid back —
 * sound exits the floor grille. No PCB-boss scallop (that looked “chipped”).
 */
export const SPEAKER = {
  /** REF X so toOuter = 23.4 (left in front/PCB view). */
  cx: 23.4 - (FM1_OUTER.width - FM1_REF.width) / 2,
  cy: 34.0,
  d: 28.0,
  h: 4.2,
  fromRightShortEdge: 23.4, // underside view
  partHint: "SAMESKY CMS-28588N-L152A compat Ø28",
  /** Stock retainer / chamber lid OD. */
  lidD: 30.0,
  lidThick: 1.4,
  /** Sealed rear chamber depth over the capsule (mm). */
  chamberH: 3.8,
  /** Screw holes in lid (match bottom well bosses). */
  lidHoleD: 2.3,
  /** Small tabs around the 2 lid screws (outside the Ø30 disc). */
  earOd: 7.0,
  /**
   * Two bosses like stock. Angles clear the right-mid PCB screw (~−12°).
   * Ring sits just outside the Ø30 disc so screws don’t pierce the capsule.
   */
  bossAnglesDeg: [90, 270] as const,
  bossRingR: 16.5,
};

/**
 * Owner: rubber feet Ø13.1, ~17.8 from outer edge to center.
 * Tracker photo of the closed bottom confirms ~18–22 mm from edges
 * (not R-center offset — that reading made feet too far out).
 */
export const FEET = {
  d: 13.1,
  /** Axis-aligned inset from each outer edge to foot center (mm). */
  insetFromEdge: 18.5,
} as const;

/** Foot centers in outer XY. */
export function footCenters(_cornerRadius?: number) {
  const inset = FEET.insetFromEdge;
  const { width: W, depth: D } = FM1_OUTER;
  return [
    [inset, inset],
    [W - inset, inset],
    [inset, D - inset],
    [W - inset, D - inset],
  ] as const;
}

/**
 * Owner pack: DTP704060 pouch · 3.7 V · 2000 mAh.
 * Naming ≈ 7.0 × 40 × 60 mm. Mounted on the PCB underside with double-sided
 * tape. Lead order from the pack: NTC · − · + (three-wire).
 * XY still from community battery bay — refine when the pack is on the board.
 */
export const BATTERY = {
  xMin: 94.3,
  yMin: 9.0,
  /** Pack length (mm). */
  w: 60.0,
  /** Pack width (mm). */
  d: 40.0,
  /** Pack thickness (mm). */
  h: 7.0,
  volts: 3.7,
  mah: 2000,
  part: "DTP704060",
  /** Wire order at the connector / pad side. */
  leadOrder: ["NTC", "−", "+"] as const,
  mount: "pcb-underside-double-sided-tape",
  partHint: "DTP704060 · 3.7V 2000mAh · NTC/−/+ · under the PCB, double-sided tape",
};

export type BodyPart = "top" | "bottom" | "both" | "spkLid" | "ioInsert";

export type BodyParams = {
  wall: number;
  face: number;
  bottom: number;
  cornerRadius: number;
  cutoutTol: number;
  knobHoleD: number;
  /** LCD cover opening (owner: 38.5). */
  lcdCover: number;
  /** Rear bay width / height / depth (owner: 54.1 × 8.7 × 2). */
  bayW: number;
  bayH: number;
  bayDepth: number;
  bayCornerR: number;
  bossId: number;
  bossOd: number;
  /** Extra Z clearance under the top face for silicone / knobs. */
  pcbToFace: number;
  /**
   * Top shell height, face to seam (owner-measured 15 mm on the real unit).
   * The bottom half is only a shallow lid (outer height − topHeight).
   */
  topHeight: number;
  part: BodyPart;
  showInternals: boolean;
};

export const DEFAULT_BODY: BodyParams = {
  wall: 1.6,
  face: 1.6,
  bottom: 1.6,
  cornerRadius: OUTER_CORNER_R, // synced with OUTER_CORNER_R
  /** Loose enough for FDM + rear insert drop-in. */
  cutoutTol: 0.5,
  knobHoleD: 7.0,
  lcdCover: 38.5,
  bayW: 54.1,
  bayH: 8.7,
  bayDepth: 2.0,
  bayCornerR: 1.7,
  bossId: 2.2,
  bossOd: 5.4,
  /** Encoder body clearance under the face; knobs themselves stick out. */
  pcbToFace: 4.2,
  topHeight: 15,
  /** Start on bottom — current prototype focus. */
  part: "bottom",
  /** Outer-first workflow: hide PCB/silicone until insides are measured. */
  showInternals: false,
};

/** Remaining exterior measurements still useful from outside. */
export const OUTER_TODO = [
  "Tune speaker-lid chamber depth by ear",
  "Confirm grille hole diameter and pitch with a real print",
  "Confirm knob hole pitch (PCB photo suggests right edge ≈146 mm)",
  "Measure PCB mounting holes (currently community values)",
  "Fine-tune the LiPo position (currently community XY)",
  "Fit-check I/O insert openings against a real PCB (USB / MIDI / HP)",
] as const;

export function clampBody(partial: Partial<BodyParams>): BodyParams {
  const n = { ...DEFAULT_BODY, ...partial };
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  return {
    ...n,
    wall: clamp(n.wall, 1.2, 3.2),
    face: clamp(n.face, 1.2, 3.2),
    bottom: clamp(n.bottom, 1.2, 3.2),
    cornerRadius: clamp(n.cornerRadius, 2, 20),
    cutoutTol: clamp(n.cutoutTol, 0.1, 1.0),
    knobHoleD: clamp(n.knobHoleD, 5.5, 9),
    lcdCover: clamp(n.lcdCover, 34, 42),
    bayW: clamp(n.bayW, 40, 70),
    bayH: clamp(n.bayH, 6, 14),
    bayDepth: clamp(n.bayDepth, 0.8, 4),
    bayCornerR: clamp(n.bayCornerR, 0.5, 4),
    bossId: clamp(n.bossId, 1.6, 3.2),
    bossOd: clamp(n.bossOd, 4.5, 8),
    pcbToFace: clamp(n.pcbToFace, 3.0, 8),
    topHeight: clamp(n.topHeight, 6, 17),
    part:
      n.part === "top" ||
      n.part === "bottom" ||
      n.part === "spkLid" ||
      n.part === "ioInsert"
        ? n.part
        : "both",
    showInternals: Boolean(n.showInternals),
  };
}

/** Local X of a rear port relative to bay center (insert / face coords). */
export function rearPortLocalX(refX: number) {
  return refX - REAR.bayCx;
}

/**
 * Inner cavity corner R: concentric with the outer corner (outerR − wall) so
 * the corner keeps a full-thickness rounded wall. A smaller R pokes through the
 * outer corner and leaves the shell open at all four corners.
 */
export function cavityCornerR(outerCornerR: number, wall: number) {
  return Math.max(0.2, outerCornerR - wall);
}

/** Map community FM1_REF XY into our outer footprint. */
export function toOuter(x: number, y: number) {
  return {
    x: x + (FM1_OUTER.width - FM1_REF.width) / 2,
    y: y + (FM1_OUTER.depth - FM1_REF.depth) / 2,
  };
}

export function stackHeights(p: BodyParams) {
  const interior = FM1_OUTER.height - p.face - p.bottom;
  const pcbTopFromBottomOuter = p.bottom + (interior - p.pcbToFace);
  // Real unit: the top shell is the deep half (topHeight from the face), the
  // bottom is a shallow lid. Seam height is measured, not derived from the PCB.
  const splitZ = FM1_OUTER.height - p.topHeight;
  return {
    interior,
    pcbTopFromBottomOuter,
    /** Mating plane between top and bottom halves (from outer bottom). */
    splitZ,
  };
}

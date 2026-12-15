import {
  FEET,
  FM1_OUTER,
  KEYS,
  KNOBS,
  OCT,
  OPTIONS,
  OUTER_CORNER_R,
  PCB,
  REAR,
  SCREEN,
  SPEAKER,
  footCenters,
  toOuter,
} from "./fm1-spec";

/** Paper coords: X right, Y down; front (keys) at bottom of page for overlay. */
function sy(y: number) {
  return FM1_OUTER.depth - y;
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function roundRectPath(cx: number, cy: number, w: number, h: number, r: number) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `M ${x + rr} ${y}`,
    `H ${x + w - rr}`,
    `Q ${x + w} ${y} ${x + w} ${y + rr}`,
    `V ${y + h - rr}`,
    `Q ${x + w} ${y + h} ${x + w - rr} ${y + h}`,
    `H ${x + rr}`,
    `Q ${x} ${y + h} ${x} ${y + h - rr}`,
    `V ${y + rr}`,
    `Q ${x} ${y} ${x + rr} ${y}`,
    "Z",
  ].join(" ");
}

function outerPath(r = OUTER_CORNER_R) {
  const w = FM1_OUTER.width;
  const h = FM1_OUTER.depth;
  return [
    `M ${r} 0`,
    `H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    `V ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    `H ${r}`,
    `A ${r} ${r} 0 0 1 0 ${h - r}`,
    `V ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    "Z",
  ].join(" ");
}

function scaleBar(x: number, y: number, len: number, label: string) {
  return `
  <g class="scale">
    <line x1="${x}" y1="${y}" x2="${x + len}" y2="${y}" stroke="#111" stroke-width="0.35"/>
    <line x1="${x}" y1="${y - 1.5}" x2="${x}" y2="${y + 1.5}" stroke="#111" stroke-width="0.35"/>
    <line x1="${x + len}" y1="${y - 1.5}" x2="${x + len}" y2="${y + 1.5}" stroke="#111" stroke-width="0.35"/>
    <text x="${x + len / 2}" y="${y - 2.2}" text-anchor="middle" font-size="2.4" fill="#111">${esc(label)}</text>
  </g>`;
}

function label(x: number, y: number, text: string, anchor = "middle") {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="2.2" fill="#333">${esc(text)}</text>`;
}

export function buildTopFaceSvg() {
  const W = FM1_OUTER.width;
  const D = FM1_OUTER.depth;
  const parts: string[] = [];

  parts.push(`<path d="${outerPath()}" fill="none" stroke="#111" stroke-width="0.45"/>`);

  const keys = toOuter(KEYS.cx, KEYS.cy);
  parts.push(
    `<path d="${roundRectPath(keys.x, sy(keys.y), KEYS.w, KEYS.h, KEYS.r)}" fill="none" stroke="#c45c38" stroke-width="0.4"/>`,
  );
  parts.push(label(keys.x, sy(keys.y) + 1, `KEYS ${KEYS.w}×${KEYS.h} R${KEYS.r}`));

  const opt = toOuter(OPTIONS.cx, OPTIONS.cy);
  parts.push(
    `<path d="${roundRectPath(opt.x, sy(opt.y), OPTIONS.w, OPTIONS.h, OPTIONS.r)}" fill="none" stroke="#1f5f74" stroke-width="0.4"/>`,
  );
  parts.push(label(opt.x, sy(opt.y) + 0.8, `12BTN ${OPTIONS.w}×${OPTIONS.h}`));

  const oct = toOuter(OCT.cx, OCT.cy);
  parts.push(
    `<path d="${roundRectPath(oct.x, sy(oct.y), OCT.w, OCT.h, OCT.r)}" fill="none" stroke="#1f5f74" stroke-width="0.4"/>`,
  );
  parts.push(label(oct.x, sy(oct.y) - 1.5, `OCT ${OCT.w}×${OCT.h}`));

  const scr = toOuter(SCREEN.cx, SCREEN.cy);
  parts.push(
    `<path d="${roundRectPath(scr.x, sy(scr.y), SCREEN.glassW, SCREEN.glassH, SCREEN.windowR)}" fill="none" stroke="#ff6a1a" stroke-width="0.45"/>`,
  );
  parts.push(
    `<path d="${roundRectPath(scr.x, sy(scr.y), SCREEN.moduleW, SCREEN.moduleH, SCREEN.windowR + 0.4)}" fill="none" stroke="#1f5f74" stroke-width="0.3" stroke-dasharray="1.2 0.8"/>`,
  );
  parts.push(
    label(
      scr.x,
      sy(scr.y) + 1,
      `LCDガラス ${SCREEN.glassW}×${SCREEN.glassH} · 座 ${SCREEN.moduleW}×${SCREEN.moduleH}`,
    ),
  );

  for (const [i, [kx, ky]] of KNOBS.entries()) {
    const { x, y } = toOuter(kx, ky);
    parts.push(
      `<circle cx="${x}" cy="${sy(y)}" r="3.5" fill="none" stroke="#111" stroke-width="0.35"/>`,
    );
    parts.push(label(x, sy(y) + 5.2, `K${i + 1}`, "middle"));
  }

  const bay = toOuter(REAR.bayCx, 0);
  const bayY = 1.2;
  parts.push(
    `<rect x="${bay.x - REAR.bayW / 2}" y="${bayY}" width="${REAR.bayW}" height="3.2" rx="${REAR.bayCornerR}" fill="none" stroke="#666" stroke-width="0.3" stroke-dasharray="1.2 0.8"/>`,
  );
  parts.push(label(bay.x, bayY + 5.2, `REAR BAY ${REAR.bayW}×${REAR.bayH} (edge)`));

  parts.push(scaleBar(8, D - 8, 50, "50 mm"));
  parts.push(scaleBar(8, D - 14, 10, "10 mm"));
  parts.push(label(W / 2, 6, "Doppel-1 TOP 1:1 — 印刷は「実際のサイズ / 100%」", "middle"));
  parts.push(label(W / 2, D - 3, "↓ 鍵盤側（手前）", "middle"));
  parts.push(label(4, 10, `外R=${OUTER_CORNER_R}`, "start"));

  return wrapSvg(W, D, "Doppel-1 top face 1:1 test template", parts.join("\n"));
}

/**
 * 裏蓋ビス穴だけ — outer footprint, yellow hole marks for 1:1 paper print.
 * Align sheet to the bottom shell outside edges.
 */
export function buildBottomScrewSheetSvg(holeD = 2.8) {
  const W = FM1_OUTER.width;
  const D = FM1_OUTER.depth;
  const parts: string[] = [];
  const YELLOW = "#f5c400";
  const YELLOW_STROKE = "#c9a000";

  // Faint outer outline for registering to 裏蓋
  parts.push(
    `<path d="${outerPath()}" fill="none" stroke="#bbb" stroke-width="0.35"/>`,
  );

  PCB.screws.forEach(([sx, syCad], i) => {
    const { x, y } = toOuter(sx, syCad);
    const yPaper = sy(y);
    parts.push(
      `<circle cx="${x}" cy="${yPaper}" r="${holeD / 2}" fill="${YELLOW}" stroke="${YELLOW_STROKE}" stroke-width="0.35"/>`,
    );
    parts.push(
      `<text x="${x}" y="${yPaper + 0.9}" text-anchor="middle" font-size="2.4" font-weight="700" fill="#5a4500">S${i + 1}</text>`,
    );
  });

  // Front marker (keyboard) — small yellow notch mark
  parts.push(
    `<circle cx="${W / 2}" cy="${sy(5)}" r="1.8" fill="${YELLOW}" stroke="${YELLOW_STROKE}" stroke-width="0.3"/>`,
  );
  parts.push(label(W / 2, sy(5) + 5, "鍵盤側", "middle"));

  parts.push(scaleBar(8, 10, 50, "50 mm"));
  parts.push(
    label(
      W / 2,
      D - 4,
      `裏蓋ビス穴のみ · 外装 ${W}×${D} · 穴φ${holeD} · 100%印刷`,
      "middle",
    ),
  );

  return wrapSvg(W, D, "Doppel-1 bottom lid screw holes (yellow)", parts.join("\n"));
}

/** Paper overlay sized to the PCB — drop on the green board to check holes. */
export function buildScrewJigSvg(holeD = 2.8) {
  const W = PCB.width;
  const D = PCB.depth;
  const r = PCB.cornerR;
  const parts: string[] = [];
  const py = (yCad: number) => D - yCad; // front (keys) at bottom of page

  parts.push(
    `<path d="M ${r} 0 H ${W - r} A ${r} ${r} 0 0 1 ${W} ${r} V ${D - r} A ${r} ${r} 0 0 1 ${W - r} ${D} H ${r} A ${r} ${r} 0 0 1 0 ${D - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z" fill="none" stroke="#111" stroke-width="0.45"/>`,
  );
  PCB.screws.forEach(([sx, syCad], i) => {
    const x = sx - PCB.xMin;
    const y = syCad - PCB.yMin;
    const yPaper = py(y);
    parts.push(
      `<circle cx="${x}" cy="${yPaper}" r="${holeD / 2}" fill="none" stroke="#1f5f74" stroke-width="0.45"/>`,
    );
    parts.push(`<circle cx="${x}" cy="${yPaper}" r="0.5" fill="#1f5f74"/>`);
    parts.push(label(x, yPaper - holeD / 2 - 1.2, `S${i + 1}`));
  });
  parts.push(
    `<circle cx="${W / 2}" cy="${py(5)}" r="1.6" fill="none" stroke="#111" stroke-width="0.35"/>`,
  );
  parts.push(label(W / 2, py(5) + 4.5, "FRONT"));
  parts.push(scaleBar(8, D - 8, 50, "50 mm"));
  parts.push(
    label(W / 2, 6, "Doppel-1 SCREW JIG 1:1 — PCBサイズ · 基盤に重ねる", "middle"),
  );
  parts.push(label(W / 2, D - 3, "↓ 鍵盤側", "middle"));

  return wrapSvg(W, D, "Doppel-1 PCB screw hole jig 1:1", parts.join("\n"));
}

export function buildBottomFaceSvg() {
  const W = FM1_OUTER.width;
  const D = FM1_OUTER.depth;
  const parts: string[] = [];

  parts.push(`<path d="${outerPath()}" fill="none" stroke="#111" stroke-width="0.45"/>`);

  const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
  parts.push(
    `<circle cx="${spk.x}" cy="${sy(spk.y)}" r="${SPEAKER.d / 2}" fill="none" stroke="#1f5f74" stroke-width="0.4"/>`,
  );
  {
    const holeR = 1.55 / 2;
    const pitch = 2.35;
    const maxR = SPEAKER.d / 2 - holeR - 0.45;
    parts.push(
      `<circle cx="${spk.x}" cy="${sy(spk.y)}" r="${holeR}" fill="none" stroke="#1f5f74" stroke-width="0.25"/>`,
    );
    for (let ring = 1; ring * pitch <= maxR + 0.01; ring++) {
      const rr = ring * pitch;
      const n = ring * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        parts.push(
          `<circle cx="${spk.x + Math.cos(a) * rr}" cy="${sy(spk.y) + Math.sin(a) * rr}" r="${holeR}" fill="none" stroke="#1f5f74" stroke-width="0.2"/>`,
        );
      }
    }
  }
  parts.push(
    label(
      spk.x,
      sy(spk.y) + SPEAKER.d / 2 + 4,
      `SPK Ø${SPEAKER.d} · Ramsグリル · 右短辺から${SPEAKER.fromRightShortEdge}`,
    ),
  );

  for (const [fx, fy] of footCenters(OUTER_CORNER_R)) {
    parts.push(
      `<circle cx="${fx}" cy="${sy(fy)}" r="${FEET.d / 2}" fill="none" stroke="#888" stroke-width="0.35" stroke-dasharray="1.5 1"/>`,
    );
    parts.push(`<circle cx="${fx}" cy="${sy(fy)}" r="0.6" fill="#888"/>`);
  }
  parts.push(
    label(
      W / 2,
      18,
      `FEET Ø${FEET.d} · 端から${FEET.insetFromEdge}mm · 浅いへこみのみ（貫通なし）`,
    ),
  );
  // Rear insert slit mark
  {
    const bay = toOuter(REAR.bayCx, 0);
    const bayY = 2.5;
    parts.push(
      `<rect x="${bay.x - REAR.bayW / 2}" y="${bayY}" width="${REAR.bayW}" height="3.2" fill="none" stroke="#1f5f74" stroke-width="0.4"/>`,
    );
    parts.push(label(bay.x, bayY + 6.5, `背面スリット ${REAR.bayW}×${REAR.bayH}（はめ込み）`));
  }

  parts.push(scaleBar(8, D - 8, 50, "50 mm"));
  parts.push(scaleBar(8, D - 14, 10, "10 mm"));
  parts.push(label(W / 2, 6, "Doppel-1 BOTTOM 1:1 — 印刷は「実際のサイズ / 100%」", "middle"));
  parts.push(label(W / 2, D - 3, "↓ 鍵盤側（本体を裏返して合わせる）", "middle"));

  return wrapSvg(W, D, "Doppel-1 bottom face 1:1 test template", parts.join("\n"));
}

/**
 * A3 photo tracker: place the flipped FM-1 ON the sheet and shoot from above.
 * All critical marks sit OUTSIDE the body so they stay visible in the photo.
 */
export function buildTrackerSheetSvg() {
  // A3 landscape mm
  const PAGE_W = 420;
  const PAGE_H = 297;
  const W = FM1_OUTER.width;
  const D = FM1_OUTER.depth;
  const r = OUTER_CORNER_R;
  const ox = (PAGE_W - W) / 2;
  const oy = (PAGE_H - D) / 2;
  const gap = 8; // clear gap outside body for L-brackets
  const parts: string[] = [];

  const tx = (x: number) => ox + x;
  const ty = (yCad: number) => oy + sy(yCad);

  // Page border + fiducials (never covered)
  parts.push(
    `<rect x="8" y="8" width="${PAGE_W - 16}" height="${PAGE_H - 16}" fill="none" stroke="#222" stroke-width="0.4"/>`,
  );
  for (const [fx, fy] of [
    [18, 18],
    [PAGE_W - 18, 18],
    [18, PAGE_H - 18],
    [PAGE_W - 18, PAGE_H - 18],
  ] as const) {
    parts.push(`<circle cx="${fx}" cy="${fy}" r="4" fill="none" stroke="#111" stroke-width="0.5"/>`);
    parts.push(`<circle cx="${fx}" cy="${fy}" r="1.2" fill="#111"/>`);
    parts.push(
      `<text x="${fx}" y="${fy + 8}" text-anchor="middle" font-size="3" fill="#333">FID</text>`,
    );
  }

  parts.push(
    `<text x="${PAGE_W / 2}" y="16" text-anchor="middle" font-size="5" font-weight="700" fill="#111">Doppel-1 PHOTO TRACKER · A3 · 1:1</text>`,
  );
  parts.push(
    `<text x="${PAGE_W / 2}" y="22" text-anchor="middle" font-size="3.2" fill="#444">本体を点線枠の上に置く → 周りのL字・矢印・スケールが写るように真上から撮る → 送る</text>`,
  );

  // Ghost outline UNDER the device (will be hidden — intentional)
  parts.push(
    `<g transform="translate(${ox},${oy})"><path d="${outerPath(r)}" fill="none" stroke="#ccc" stroke-width="0.35" stroke-dasharray="2 1.5"/></g>`,
  );

  // Outer L-brackets (visible around the device)
  const brackets: [number, number, number, number][] = [
    // front-left (paper bottom-left of device)
    [tx(0) - gap, ty(0) + gap, -1, 1],
    [tx(W) + gap, ty(0) + gap, 1, 1],
    [tx(0) - gap, ty(D) - gap, -1, -1],
    [tx(W) + gap, ty(D) - gap, 1, -1],
  ];
  // L shapes at each corner outside
  const L = 18;
  const corners = [
    { x: ox - gap, y: oy + D + gap, hx: 1, hy: -1 }, // front-left paper
    { x: ox + W + gap, y: oy + D + gap, hx: -1, hy: -1 },
    { x: ox - gap, y: oy - gap, hx: 1, hy: 1 },
    { x: ox + W + gap, y: oy - gap, hx: -1, hy: 1 },
  ];
  for (const c of corners) {
    parts.push(
      `<path d="M ${c.x} ${c.y + c.hy * L} L ${c.x} ${c.y} L ${c.x + c.hx * L} ${c.y}" fill="none" stroke="#111" stroke-width="1.1" stroke-linecap="square"/>`,
    );
  }
  void brackets;

  // Edge tick rulers (outside, visible) every 10mm along long sides
  for (let x = 0; x <= W; x += 10) {
    const major = x % 50 === 0;
    const len = major ? 6 : 3;
    parts.push(
      `<line x1="${tx(x)}" y1="${oy + D + gap + 1}" x2="${tx(x)}" y2="${oy + D + gap + 1 + len}" stroke="#111" stroke-width="${major ? 0.5 : 0.3}"/>`,
    );
    parts.push(
      `<line x1="${tx(x)}" y1="${oy - gap - 1}" x2="${tx(x)}" y2="${oy - gap - 1 - len}" stroke="#111" stroke-width="${major ? 0.5 : 0.3}"/>`,
    );
    if (major) {
      parts.push(
        `<text x="${tx(x)}" y="${oy + D + gap + 12}" text-anchor="middle" font-size="2.8" fill="#333">${x}</text>`,
      );
    }
  }
  for (let yCad = 0; yCad <= D; yCad += 10) {
    const major = yCad % 50 === 0;
    const len = major ? 6 : 3;
    const py = ty(yCad);
    parts.push(
      `<line x1="${ox - gap - 1}" y1="${py}" x2="${ox - gap - 1 - len}" y2="${py}" stroke="#111" stroke-width="${major ? 0.5 : 0.3}"/>`,
    );
    parts.push(
      `<line x1="${ox + W + gap + 1}" y1="${py}" x2="${ox + W + gap + 1 + len}" y2="${py}" stroke="#111" stroke-width="${major ? 0.5 : 0.3}"/>`,
    );
  }

  // R gauges OUTSIDE front-left corner
  {
    const ax = ox - gap - 2;
    const ay = oy + D + gap + 2;
    for (const rr of [12, 14, 16]) {
      parts.push(
        `<path d="M ${ax - rr} ${ay} A ${rr} ${rr} 0 0 0 ${ax} ${ay + rr}" fill="none" stroke="${rr === OUTER_CORNER_R ? "#ff6a1a" : "#666"}" stroke-width="${rr === OUTER_CORNER_R ? 0.7 : 0.35}"/>`,
      );
      parts.push(
        `<text x="${ax - rr - 1}" y="${ay + rr + 4}" font-size="3" fill="${rr === OUTER_CORNER_R ? "#ff6a1a" : "#555"}">R${rr}</text>`,
      );
    }
    parts.push(
      `<text x="${ax - 22}" y="${ay + 28}" font-size="3" fill="#444">角をこの弧に合わせて見る</text>`,
    );
  }

  // Foot callouts: arrows from OUTSIDE pointing toward guessed centers (under device)
  const guessed = footCenters(OUTER_CORNER_R);
  guessed.forEach(([fx, fy], i) => {
    const px = tx(fx);
    const py = ty(fy);
    // Anchor outside nearest corner
    const outX = fx < W / 2 ? ox - gap - 14 : ox + W + gap + 14;
    const outY = fy < D / 2 ? oy + D + gap + 14 : oy - gap - 14;
    parts.push(
      `<line x1="${outX}" y1="${outY}" x2="${px}" y2="${py}" stroke="#ff6a1a" stroke-width="0.45" stroke-dasharray="2 1.5"/>`,
    );
    parts.push(
      `<circle cx="${outX}" cy="${outY}" r="5.5" fill="#fff" stroke="#ff6a1a" stroke-width="0.7"/>`,
    );
    parts.push(
      `<text x="${outX}" y="${outY + 1.2}" text-anchor="middle" font-size="3.2" font-weight="700" fill="#ff6a1a">足${i + 1}</text>`,
    );
    parts.push(
      `<text x="${outX}" y="${outY + 12}" text-anchor="middle" font-size="2.6" fill="#555">端+${FEET.insetFromEdge}</text>`,
    );
  });

  // Speaker callout from outside (right short edge — bottom photo confirmed)
  {
    const spk = toOuter(SPEAKER.cx, SPEAKER.cy);
    const px = tx(spk.x);
    const py = ty(spk.y);
    const onLeft = spk.x < W / 2;
    const outX = onLeft ? ox - gap - 20 : ox + W + gap + 20;
    const outY = py;
    parts.push(
      `<line x1="${outX}" y1="${outY}" x2="${px}" y2="${py}" stroke="#1f5f74" stroke-width="0.45" stroke-dasharray="2 1.5"/>`,
    );
    parts.push(
      `<circle cx="${outX}" cy="${outY}" r="7" fill="#fff" stroke="#1f5f74" stroke-width="0.7"/>`,
    );
    parts.push(
      `<text x="${outX}" y="${outY + 1.2}" text-anchor="middle" font-size="2.8" fill="#1f5f74">SPK</text>`,
    );
  }

  // Big scale bars in clear zones
  parts.push(
    `<g transform="translate(40, ${PAGE_H - 28})">${scaleBar(0, 0, 100, "100 mm").replace(/font-size="2.4"/g, 'font-size="3.5"')}</g>`,
  );
  parts.push(
    `<g transform="translate(${PAGE_W - 160}, ${PAGE_H - 28})">${scaleBar(0, 0, 50, "50 mm").replace(/font-size="2.4"/g, 'font-size="3.5"')}</g>`,
  );

  // How-to block (clear of device)
  parts.push(
    `<rect x="${PAGE_W - 130}" y="30" width="110" height="48" rx="2" fill="#fff" stroke="#222" stroke-width="0.4"/>`,
  );
  parts.push(
    `<text x="${PAGE_W - 75}" y="40" text-anchor="middle" font-size="3.2" font-weight="700" fill="#111">撮り方</text>`,
  );
  const howto = [
    "1. A3を100%印刷",
    "2. 本体を裏返し点線枠に置く",
    "3. 四隅L字が全部写るよう真上から",
    "4. 影を避けて写真を送る",
    "5. 足ズレは矢印との差で読む",
  ];
  howto.forEach((t, i) => {
    parts.push(
      `<text x="${PAGE_W - 122}" y="${48 + i * 5.5}" font-size="2.8" fill="#333">${esc(t)}</text>`,
    );
  });

  parts.push(
    `<text x="${PAGE_W / 2}" y="${PAGE_H - 10}" text-anchor="middle" font-size="3.5" fill="#111">↓ 鍵盤側（手前） · 外R仮=${r} · 足=端から${FEET.insetFromEdge}mm</text>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
  width="${PAGE_W}mm" height="${PAGE_H}mm"
  viewBox="0 0 ${PAGE_W} ${PAGE_H}"
  version="1.1">
  <title>Doppel-1 A3 photo tracker</title>
  <desc>Place device on sheet; marks outside remain visible for photo calibration.</desc>
  <rect width="${PAGE_W}" height="${PAGE_H}" fill="#fff"/>
  <g font-family="Helvetica, Arial, sans-serif">
${parts.join("\n")}
  </g>
</svg>
`;
}

function wrapSvg(w: number, h: number, title: string, body: string) {
  const pad = 12;
  const pw = w + pad * 2;
  const ph = h + pad * 2;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
  width="${pw}mm" height="${ph}mm"
  viewBox="${-pad} ${-pad} ${pw} ${ph}"
  version="1.1">
  <title>${esc(title)}</title>
  <desc>1:1 print template. Print at 100% / actual size. No fit-to-page.</desc>
  <rect x="${-pad}" y="${-pad}" width="${pw}" height="${ph}" fill="#fff"/>
  <g font-family="Helvetica, Arial, sans-serif">
${body}
  </g>
  <g stroke="#000" stroke-width="0.2" fill="none">
    <path d="M -6 0 H -1 M 0 -6 V -1"/>
    <path d="M ${w + 1} 0 H ${w + 6} M ${w} -6 V -1"/>
    <path d="M -6 ${h} H -1 M 0 ${h + 1} V ${h + 6}"/>
    <path d="M ${w + 1} ${h} H ${w + 6} M ${w} ${h + 1} V ${h + 6}"/>
  </g>
</svg>
`;
}

export function downloadTextFile(filename: string, contents: string, mime: string) {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

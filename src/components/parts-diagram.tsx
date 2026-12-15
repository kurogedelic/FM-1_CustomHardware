/**
 * Line-only exploded parts index for Doppel-1.
 * No fills, no shadows — just strokes and labels.
 */

const stroke = "#111";
const muted = "#555";

export function PartsDiagram() {
  return (
    <svg
      viewBox="0 0 640 420"
      className="h-auto w-full max-w-3xl"
      role="img"
      aria-label="Doppel-1 パーツ一覧の線図"
    >
      <title>Doppel-1 parts</title>

      {/* Top shell (A) */}
      <rect
        x="40"
        y="36"
        width="280"
        height="72"
        rx="10"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
      />
      <rect
        x="88"
        y="52"
        width="36"
        height="40"
        rx="4"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
      />
      <rect
        x="140"
        y="58"
        width="150"
        height="28"
        rx="5"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
      />
      <text x="40" y="28" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        A  top shell
      </text>

      {/* Leader A */}
      <line x1="320" y1="72" x2="400" y2="72" stroke={muted} strokeWidth="1" />
      <text x="408" y="76" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        トップシェル
      </text>

      {/* LCD (E) callout */}
      <line x1="106" y1="52" x2="106" y2="20" stroke={muted} strokeWidth="1" />
      <text x="112" y="18" fontSize="10" fontFamily="ui-monospace, monospace" fill={stroke}>
        E LCD
      </text>

      {/* Bottom shell (B) */}
      <rect
        x="40"
        y="200"
        width="280"
        height="88"
        rx="10"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
      />
      <circle
        cx="270"
        cy="244"
        r="22"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
      />
      <circle cx="270" cy="244" r="3" fill="none" stroke={stroke} strokeWidth="1" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const r = 12;
        return (
          <circle
            key={deg}
            cx={270 + Math.cos(a) * r}
            cy={244 + Math.sin(a) * r}
            r="1.6"
            fill="none"
            stroke={stroke}
            strokeWidth="0.9"
          />
        );
      })}
      <rect
        x="120"
        y="268"
        width="100"
        height="8"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
      />
      <text x="40" y="192" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        B  bottom shell
      </text>
      <line x1="320" y1="244" x2="400" y2="244" stroke={muted} strokeWidth="1" />
      <text x="408" y="248" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        ボトムシェル
      </text>
      <line x1="292" y1="244" x2="340" y2="310" stroke={muted} strokeWidth="1" />
      <text x="346" y="314" fontSize="10" fontFamily="ui-monospace, monospace" fill={stroke}>
        G Ø28 SPK
      </text>

      {/* Speaker lid (C) */}
      <circle
        cx="480"
        cy="160"
        r="28"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
      />
      <circle cx="480" cy="132" r="5" fill="none" stroke={stroke} strokeWidth="1" />
      <circle cx="480" cy="188" r="5" fill="none" stroke={stroke} strokeWidth="1" />
      <text x="448" y="118" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        C  speaker lid
      </text>
      <text x="520" y="164" fontSize="10" fontFamily="ui-monospace, monospace" fill={stroke}>
        Ø30 · ビス2
      </text>

      {/* Battery (F) */}
      <rect
        x="40"
        y="330"
        width="100"
        height="48"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
      />
      <text x="40" y="322" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        F  LiPo
      </text>
      <text x="52" y="352" fontSize="10" fontFamily="ui-monospace, monospace" fill={muted}>
        DTP704060
      </text>
      <text x="52" y="366" fontSize="9" fontFamily="ui-monospace, monospace" fill={muted}>
        NTC / − / +
      </text>
      <line x1="140" y1="354" x2="200" y2="354" stroke={muted} strokeWidth="1" />
      <text x="208" y="358" fontSize="10" fontFamily="ui-monospace, monospace" fill={stroke}>
        基板裏・両面テープ
      </text>

      {/* Screw jig (D) */}
      <rect
        x="400"
        y="330"
        width="120"
        height="55"
        rx="4"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
      />
      {[28, 60, 92].map((x) =>
        [16, 38].map((y) => (
          <circle
            key={`${x}-${y}`}
            cx={400 + x}
            cy={330 + y}
            r="3"
            fill="none"
            stroke={stroke}
            strokeWidth="1"
          />
        )),
      )}
      <text x="400" y="322" fontSize="11" fontFamily="ui-monospace, monospace" fill={stroke}>
        D  screw jig
      </text>

      {/* Stack dashed guides */}
      <line
        x1="60"
        y1="116"
        x2="60"
        y2="192"
        stroke={muted}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <line
        x1="300"
        y1="116"
        x2="300"
        y2="192"
        stroke={muted}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export const PARTS_TABLE = [
  { id: "A", name: "トップシェル", file: "cad/fm1_body.scad → top", note: "LCD座・シリコン座" },
  { id: "B", name: "ボトムシェル", file: "cad/fm1_body.scad → bottom", note: "SPK・足・背面スリット" },
  { id: "C", name: "スピーカー蓋", file: "cad/fm1_body.scad → spk_lid", note: "Ø30・ビス2・密閉" },
  { id: "D", name: "ビス穴ジグ", file: "cad/fm1_body.scad → screws", note: "PCBサイズ" },
  { id: "E", name: "LCD", file: "HD154026C10 (1.54″ A11)", note: "31.5×33.72×1.93" },
  { id: "F", name: "LiPo", file: "DTP704060", note: "3.7V 2000mAh · NTC/−/+" },
  { id: "G", name: "スピーカー", file: "SAMESKY CMS-28588N-L152A 互換 Ø28", note: "右短辺から 23.4" },
] as const;

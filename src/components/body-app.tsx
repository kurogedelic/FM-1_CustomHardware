"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
  Printer,
  Settings2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildBottomShell,
  buildScrewJig,
  buildSpeakerLid,
  buildTopShell,
} from "@/lib/body-geometry";
import { downloadStl } from "@/lib/export-stl";
import {
  BodyParams,
  DEFAULT_BODY,
  FM1_OUTER,
  KNOB_PROTRUSION,
  OUTER_TODO,
  PCB,
  BATTERY,
  SCREEN,
  SPEAKER,
  clampBody,
  stackHeights,
} from "@/lib/fm1-spec";

const BodyViewer = dynamic(
  () => import("@/components/body-viewer").then((m) => m.BodyViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[320px] items-center justify-center bg-[oklch(0.88_0.02_230)] text-sm text-muted-foreground">
        3Dモデルを準備中…
      </div>
    ),
  },
);

function Field({
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label className="text-[0.8rem]">{label}</Label>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {value.toFixed(2)}
          {unit}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(v) => {
          const next = Array.isArray(v) ? v[0] : v;
          onChange(Number(next));
        }}
      />
    </div>
  );
}

export function BodyApp() {
  const [params, setParams] = useState<BodyParams>(DEFAULT_BODY);
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  /** Tools / sliders stay out of the way until opened. */
  const [settingsOpen, setSettingsOpen] = useState(false);

  const dims = useMemo(() => stackHeights(params), [params]);

  const update = (patch: Partial<BodyParams>) => {
    startTransition(() => {
      setParams((prev) => clampBody({ ...prev, ...patch }));
    });
  };

  const exportPart = async (
    part: "top" | "bottom" | "screws" | "spkLid",
  ) => {
    setBusy(part);
    try {
      await new Promise((r) => setTimeout(r, 40));
      const geo =
        part === "top"
          ? buildTopShell(params)
          : part === "bottom"
            ? buildBottomShell(params)
            : part === "spkLid"
              ? buildSpeakerLid(params)
              : buildScrewJig(params);
      const name =
        part === "screws"
          ? "fm1-screw-jig.stl"
          : part === "spkLid"
            ? "fm1-speaker-lid.stl"
            : `fm1-body-${part}.stl`;
      downloadStl(geo, name);
      geo.dispose();
    } finally {
      setBusy(null);
    }
  };

  const partLabel =
    params.part === "both"
      ? "トップ + ボトム"
      : params.part === "top"
        ? "トップ"
        : params.part === "bottom"
          ? "ボトム"
          : params.part === "spkLid"
            ? "スピーカー蓋"
            : "ビス穴ジグ";

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#d7e0e8]">
      {/* Full-bleed 3D — the main thing */}
      <div className="absolute inset-0">
        <BodyViewer params={params} />
      </div>

      {/* Minimal chrome */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto rounded-xl border border-[#1c2a36]/10 bg-white/80 px-3 py-2 shadow-sm backdrop-blur-md">
          <p className="font-mono text-base font-semibold leading-none text-neutral-900">
            <a href="/" className="hover:underline">
              Doppel-1
            </a>
          </p>
          <p className="mt-1 font-mono text-[0.65rem] tracking-wide text-neutral-500">
            /viewer · {partLabel}
            {pending ? " · …" : ""}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <Select
            value={params.part}
            onValueChange={(v) =>
              update({ part: (v || "both") as BodyParams["part"] })
            }
          >
            <SelectTrigger className="h-10 w-[9.5rem] border-[#1c2a36]/10 bg-white/80 backdrop-blur-md sm:w-[11rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="both">トップ + ボトム</SelectItem>
              <SelectItem value="top">トップのみ</SelectItem>
              <SelectItem value="bottom">ボトムのみ</SelectItem>
              <SelectItem value="spkLid">スピーカー蓋</SelectItem>
              <SelectItem value="screws">ビス穴ジグ</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant={settingsOpen ? "default" : "outline"}
            size="icon"
            className={
              settingsOpen
                ? "bg-[#142029] text-white hover:bg-[#243542]"
                : "border-[#1c2a36]/10 bg-white/80 backdrop-blur-md"
            }
            aria-expanded={settingsOpen}
            aria-label={settingsOpen ? "設定を閉じる" : "設定を開く"}
            onClick={() => setSettingsOpen((o) => !o)}
          >
            {settingsOpen ? <X /> : <Settings2 />}
          </Button>
        </div>
      </div>

      {/* Backdrop when settings open (mobile / focus) */}
      {settingsOpen ? (
        <button
          type="button"
          className="absolute inset-0 z-30 bg-[#0f1a24]/25 lg:bg-transparent"
          aria-label="設定を閉じる"
          onClick={() => setSettingsOpen(false)}
        />
      ) : null}

      {/* Collapsible tools / settings */}
      <aside
        className={`absolute top-0 right-0 z-40 flex h-full w-full max-w-[22rem] flex-col border-l border-[#1c2a36]/10 bg-white/95 shadow-[-12px_0_40px_-24px_rgba(20,32,41,0.45)] backdrop-blur-md transition-transform duration-300 ease-out sm:max-w-[24rem] ${
          settingsOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!settingsOpen}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#1c2a36]/8 px-4 py-3">
          <div>
            <h2 className="font-mono text-base font-semibold text-neutral-900">
              設定・ツール
            </h2>
            <p className="font-mono text-[0.7rem] text-neutral-500">
              確認用。正本は cad/fm1_body.scad
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="閉じる"
            onClick={() => setSettingsOpen(false)}
          >
            <ChevronRight />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {params.part === "spkLid" ? (
            <p className="rounded-lg border border-[#3a3a3a]/25 bg-[#3a3a3a]/08 px-3 py-2 text-xs leading-relaxed text-[#1c2a36]">
              Ø{SPEAKER.lidD}・ビス2・密閉。ボス側は平面逃げ（寄せ気味）。
            </p>
          ) : null}

          {params.part === "screws" ? (
            <>
              <p className="rounded-lg border border-[#1f5f74]/25 bg-[#1f5f74]/08 px-3 py-2 text-xs leading-relaxed text-[#1c2a36]">
                基盤サイズの薄い板＋6穴。PCBに重ねて穴ズレ確認。
              </p>
              <Field
                label="ジグ厚"
                value={params.screwJigThick}
                unit="mm"
                min={0.8}
                max={2.4}
                step={0.1}
                onChange={(screwJigThick) => update({ screwJigThick })}
              />
              <Field
                label="ビス穴径"
                value={params.screwJigHoleD}
                unit="mm"
                min={2.2}
                max={3.6}
                step={0.1}
                onChange={(screwJigHoleD) => update({ screwJigHoleD })}
              />
            </>
          ) : null}

          {params.part === "bottom" ? (
            <p className="rounded-lg border border-[#ff6a1a]/30 bg-[#ff6a1a]/08 px-3 py-2 text-xs leading-relaxed text-[#1c2a36]">
              足は浅いへこみ。背面スリット。SPK Ø{SPEAKER.d}・Ramsグリル＋内側フタ。
            </p>
          ) : null}

          {params.part !== "screws" && params.part !== "spkLid" ? (
            <>
              <Field
                label="外R"
                value={params.cornerRadius}
                unit="mm"
                min={2}
                max={20}
                step={0.5}
                onChange={(cornerRadius) => update({ cornerRadius })}
              />
              <Field
                label="ノブ穴径"
                value={params.knobHoleD}
                unit="mm"
                min={6}
                max={8.5}
                step={0.1}
                onChange={(knobHoleD) => update({ knobHoleD })}
              />
              <p className="rounded-lg border border-[#1c2a36]/10 bg-white/60 px-3 py-2 text-xs leading-relaxed text-[#314554]">
                LCD座: {SCREEN.moduleW}×{SCREEN.moduleH} · 窓{" "}
                {SCREEN.glassW}×{SCREEN.glassH} · FPC逃げあり（両面テープ止め）
                <br />
                LiPo: {BATTERY.part} {BATTERY.volts}V {BATTERY.mah}mAh ·{" "}
                {BATTERY.leadOrder.join("·")} · 基板裏・両面
              </p>
              <Field
                label="背面スリット幅"
                value={params.bayW}
                unit="mm"
                min={48}
                max={60}
                step={0.1}
                onChange={(bayW) => update({ bayW })}
              />
              <Field
                label="背面スリット高さ"
                value={params.bayH}
                unit="mm"
                min={6}
                max={12}
                step={0.1}
                onChange={(bayH) => update({ bayH })}
              />
              <Field
                label="挿入口座ぐり深さ"
                value={params.bayDepth}
                unit="mm"
                min={1}
                max={3.5}
                step={0.1}
                onChange={(bayDepth) => update({ bayDepth })}
              />
              <Field
                label="カットアウト公差"
                value={params.cutoutTol}
                unit="mm"
                min={0.15}
                max={0.9}
                step={0.05}
                onChange={(cutoutTol) => update({ cutoutTol })}
              />

              <Separator />

              <p className="text-[0.7rem] font-medium tracking-wide text-[#5a6b78] uppercase">
                壁厚
              </p>
              <Field
                label="壁厚"
                value={params.wall}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(wall) => update({ wall })}
              />
              <Field
                label="天面厚"
                value={params.face}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(face) => update({ face })}
              />
              <Field
                label="底面厚"
                value={params.bottom}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(bottom) => update({ bottom })}
              />

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#1c2a36]/10 bg-white/60 px-3 py-2 text-sm">
                <span>内部パーツ表示</span>
                <input
                  type="checkbox"
                  className="size-4 accent-[#ff6a1a]"
                  checked={params.showInternals}
                  onChange={(e) =>
                    update({ showInternals: e.target.checked })
                  }
                />
              </label>
            </>
          ) : null}

          <Separator />

          <p className="text-[0.7rem] font-medium tracking-wide text-[#5a6b78] uppercase">
            書き出し
          </p>

          {params.part === "screws" ? (
            <Button
              className="w-full bg-[#1f5f74] text-white hover:bg-[#184a5c]"
              disabled={busy !== null}
              onClick={() => exportPart("screws")}
            >
              <Download />
              {busy === "screws" ? "生成中…" : "ビス穴ジグ STL"}
            </Button>
          ) : params.part === "spkLid" ? (
            <Button
              className="w-full bg-[#3a3a3a] text-white hover:bg-[#2a2a2a]"
              disabled={busy !== null}
              onClick={() => exportPart("spkLid")}
            >
              <Download />
              {busy === "spkLid" ? "生成中…" : "スピーカー蓋 STL"}
            </Button>
          ) : params.part === "bottom" ? (
            <div className="grid gap-2">
              <Button
                className="w-full bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
                disabled={busy !== null}
                onClick={() => exportPart("bottom")}
              >
                <Download />
                {busy === "bottom" ? "生成中…" : "ボトム STL"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={busy !== null}
                onClick={() => exportPart("spkLid")}
              >
                <Download />
                {busy === "spkLid" ? "生成中…" : "スピーカー蓋 STL"}
              </Button>
            </div>
          ) : params.part === "top" ? (
            <Button
              className="w-full bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
              disabled={busy !== null}
              onClick={() => exportPart("top")}
            >
              <Download />
              {busy === "top" ? "生成中…" : "トップ STL"}
            </Button>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                className="bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
                disabled={busy !== null}
                onClick={() => exportPart("top")}
              >
                <Download />
                {busy === "top" ? "生成中…" : "トップ"}
              </Button>
              <Button
                variant="outline"
                disabled={busy !== null}
                onClick={() => exportPart("bottom")}
              >
                <Download />
                {busy === "bottom" ? "生成中…" : "ボトム"}
              </Button>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full border-[#c9a000]/40 bg-[#f5c400]/15"
            nativeButton={false}
            render={<Link href="/print/bottom-screws" />}
          >
            <Printer />
            裏蓋ビス穴シート（黄）
          </Button>
          <Button
            variant="outline"
            className="w-full"
            nativeButton={false}
            render={<Link href="/print" />}
          >
            <Printer />
            1:1 印刷テスト
          </Button>

          <div className="rounded-lg bg-[#142029] px-3 py-3 text-xs leading-relaxed text-[#d7e0e8]">
            <p className="mb-2 font-medium text-white">寸法メモ</p>
            <ul className="space-y-1 text-white/75">
              <li>
                外装 {FM1_OUTER.width} × {FM1_OUTER.depth} ×{" "}
                {FM1_OUTER.height} mm
              </li>
              {params.part === "screws" ? (
                <>
                  <li>
                    ジグ {params.screwJigThick} mm · 穴 φ
                    {params.screwJigHoleD}
                  </li>
                  <li>穴 {PCB.screws.length}本 · PCBローカル</li>
                </>
              ) : params.part === "spkLid" ? (
                <>
                  <li>
                    蓋 Ø{SPEAKER.lidD} · ビス2 · チャンバー{" "}
                    {SPEAKER.chamberH}
                  </li>
                  <li>ユニット Ø{SPEAKER.d}</li>
                </>
              ) : (
                <>
                  <li>
                    ノブ φ{params.knobHoleD} · 突起 {KNOB_PROTRUSION} mm
                  </li>
                  <li>
                    LCD座 {SCREEN.moduleW}×{SCREEN.moduleH} · 分割 Z≈
                    {dims.splitZ.toFixed(1)}
                  </li>
                  <li>
                    LiPo {BATTERY.part} {BATTERY.w}×{BATTERY.d}×{BATTERY.h}
                  </li>
                  <li>
                    SPK Ø{SPEAKER.d} · 蓋 Ø{SPEAKER.lidD}・ビス2
                  </li>
                </>
              )}
            </ul>
          </div>

          <details className="rounded-lg border border-[#1c2a36]/8 bg-white/50 px-3 py-2 text-sm text-[#314554]">
            <summary className="cursor-pointer font-medium text-[#142029]">
              採寸メモ
            </summary>
            <ul className="mt-2 space-y-1 text-xs">
              <li>✓ 外寸 160.5 × 96.7 × 17.3</li>
              <li>✓ SPK Ø28 · 内側フタ Ø30・ビス2</li>
              <li>✓ LCD互換 31.5×33.72 · 座ぐり＋FPC逃げ · 窓R3.5</li>
              <li>✓ シリコンキー／12BTN／OCT フランジ座</li>
              <li>✓ LiPo DTP704060 3.7V 2000mAh · NTC/−/+ · 基板裏</li>
              <li>✓ 足は浅いへこみのみ</li>
            </ul>
            <p className="mt-2 text-[0.65rem] text-[#5a6b78]">
              まだ: {OUTER_TODO[0]}
            </p>
          </details>
        </div>
      </aside>
    </div>
  );
}

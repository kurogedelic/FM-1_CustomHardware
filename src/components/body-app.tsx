"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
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
  buildIoInsert,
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
  BATTERY,
  REAR,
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
        Preparing 3D model…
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
        <span className="text-xs tabular-nums text-muted-foreground">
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
    part: "top" | "bottom" | "spkLid" | "ioInsert",
  ) => {
    setBusy(part);
    try {
      await new Promise((r) => setTimeout(r, 40));
      const geo =
        part === "top"
          ? buildTopShell(params)
          : part === "bottom"
            ? buildBottomShell(params)
            : part === "ioInsert"
              ? buildIoInsert(params)
              : buildSpeakerLid(params);
      const name =
        part === "spkLid"
          ? "fm1-speaker-lid.stl"
          : part === "ioInsert"
            ? "fm1-io-insert.stl"
            : `fm1-body-${part}.stl`;
      downloadStl(geo, name);
      geo.dispose();
    } finally {
      setBusy(null);
    }
  };

  const partLabel =
    params.part === "both"
      ? "Top + bottom"
      : params.part === "top"
        ? "Top"
        : params.part === "bottom"
          ? "Bottom"
          : params.part === "spkLid"
            ? "Speaker lid"
            : params.part === "ioInsert"
              ? "I/O insert"
              : "";

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#f1eee9]">
      {/* Full-bleed 3D — the main thing */}
      <div className="absolute inset-0">
        <BodyViewer params={params} />
      </div>

      {/* Minimal chrome */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto rounded-2xl border border-[#e4e0da] bg-white/85 px-3 py-2 shadow-sm backdrop-blur-md">
          <p className="text-base font-semibold leading-none text-neutral-900">
            <a href="/" className="hover:underline">
              FM-1 Custom Hardware
            </a>
          </p>
          <p className="mt-1 text-[0.65rem] tracking-wide text-neutral-500">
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
            <SelectTrigger className="h-10 w-[9.5rem] rounded-xl border-[#e4e0da] bg-white/85 backdrop-blur-md sm:w-[11rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="both">Top + bottom</SelectItem>
              <SelectItem value="top">Top only</SelectItem>
              <SelectItem value="bottom">Bottom only</SelectItem>
              <SelectItem value="spkLid">Speaker lid</SelectItem>
              <SelectItem value="ioInsert">I/O insert</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant={settingsOpen ? "default" : "outline"}
            size="icon"
            className={
              settingsOpen
                ? "bg-[#3b3a37] text-white hover:bg-[#524f4b]"
                : "border-[#e4e0da] bg-white/85 backdrop-blur-md"
            }
            aria-expanded={settingsOpen}
            aria-label={settingsOpen ? "Close settings" : "Open settings"}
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
          className="absolute inset-0 z-30 bg-[#3b3a37]/20 lg:bg-transparent"
          aria-label="Close settings"
          onClick={() => setSettingsOpen(false)}
        />
      ) : null}

      {/* Collapsible tools / settings */}
      <aside
        className={`absolute top-0 right-0 z-40 flex h-full w-full max-w-[22rem] flex-col border-l border-[#e4e0da] bg-[#fbfaf8]/95 shadow-[-12px_0_40px_-24px_rgba(59,58,55,0.3)] backdrop-blur-md transition-transform duration-300 ease-out sm:max-w-[24rem] ${
          settingsOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!settingsOpen}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e4e0da] px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Settings and tools
            </h2>
            <p className="text-[0.7rem] text-neutral-500">
              For checking only. Source of truth: cad/fm1_body.scad
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close"
            onClick={() => setSettingsOpen(false)}
          >
            <ChevronRight />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {params.part === "spkLid" ? (
            <p className="rounded-2xl border border-[#3a3a3a]/25 bg-[#3a3a3a]/08 px-3 py-2 text-xs leading-relaxed text-neutral-700">
              Ø{SPEAKER.lidD}, 2 screws, sealed. Flat relief on the boss side.
            </p>
          ) : null}

          {params.part === "ioInsert" ? (
            <p className="rounded-2xl border border-[#2c2c2c]/25 bg-[#2c2c2c]/08 px-3 py-2 text-xs leading-relaxed text-neutral-700">
              Seats in the rear slit. Right→left: LED Ø{REAR.ledD}, power{" "}
              {REAR.powerW}×{REAR.powerH}, USB-C {REAR.usbW}×{REAR.usbH}, MIDI
              Ø{REAR.midiD}, headphone Ø{REAR.audioD} (+{REAR.headphoneBoss}{" "}
              boss). Openings estimated — fit-check against the PCB.
            </p>
          ) : null}

          {params.part === "bottom" ? (
            <p className="rounded-2xl border border-[#ff6a1a]/30 bg-[#ff6a1a]/08 px-3 py-2 text-xs leading-relaxed text-neutral-700">
              Shallow foot recesses, rear I/O pocket (insert plugs in from inside). Speaker Ø{SPEAKER.d}, grille plus inner lid.
            </p>
          ) : null}

          {params.part === "ioInsert" ? (
            <>
              <Field
                label="Bay width"
                value={params.bayW}
                unit="mm"
                min={48}
                max={60}
                step={0.1}
                onChange={(bayW) => update({ bayW })}
              />
              <Field
                label="Bay height"
                value={params.bayH}
                unit="mm"
                min={6}
                max={12}
                step={0.1}
                onChange={(bayH) => update({ bayH })}
              />
              <Field
                label="Flange depth"
                value={params.bayDepth}
                unit="mm"
                min={1}
                max={3.5}
                step={0.1}
                onChange={(bayDepth) => update({ bayDepth })}
              />
              <Field
                label="Face thickness (wall)"
                value={params.wall}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(wall) => update({ wall })}
              />
              <Field
                label="Cutout tolerance"
                value={params.cutoutTol}
                unit="mm"
                min={0.15}
                max={0.9}
                step={0.05}
                onChange={(cutoutTol) => update({ cutoutTol })}
              />
            </>
          ) : null}

          {params.part !== "spkLid" && params.part !== "ioInsert" ? (
            <>
              <Field
                label="Outer R"
                value={params.cornerRadius}
                unit="mm"
                min={2}
                max={20}
                step={0.5}
                onChange={(cornerRadius) => update({ cornerRadius })}
              />
              <Field
                label="Knob hole Ø"
                value={params.knobHoleD}
                unit="mm"
                min={6}
                max={8.5}
                step={0.1}
                onChange={(knobHoleD) => update({ knobHoleD })}
              />
              <p className="rounded-2xl border border-[#e4e0da] bg-white/60 px-3 py-2 text-xs leading-relaxed text-neutral-600">
                LCD seat: {SCREEN.moduleW}×{SCREEN.moduleH} · window{" "}
                {SCREEN.glassW}×{SCREEN.glassH} · FPC relief (double-sided tape)
                <br />
                LiPo: {BATTERY.part} {BATTERY.volts}V {BATTERY.mah}mAh ·{" "}
                {BATTERY.leadOrder.join("·")} · under the PCB, taped
              </p>
              <Field
                label="Rear slit width"
                value={params.bayW}
                unit="mm"
                min={48}
                max={60}
                step={0.1}
                onChange={(bayW) => update({ bayW })}
              />
              <Field
                label="Rear slit height"
                value={params.bayH}
                unit="mm"
                min={6}
                max={12}
                step={0.1}
                onChange={(bayH) => update({ bayH })}
              />
              <Field
                label="Insert counterbore depth"
                value={params.bayDepth}
                unit="mm"
                min={1}
                max={3.5}
                step={0.1}
                onChange={(bayDepth) => update({ bayDepth })}
              />
              <Field
                label="Cutout tolerance"
                value={params.cutoutTol}
                unit="mm"
                min={0.15}
                max={0.9}
                step={0.05}
                onChange={(cutoutTol) => update({ cutoutTol })}
              />

              <Separator />

              <p className="text-[0.7rem] font-medium tracking-wide text-neutral-400 uppercase">
                Wall thickness
              </p>
              <Field
                label="Wall"
                value={params.wall}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(wall) => update({ wall })}
              />
              <Field
                label="Top face"
                value={params.face}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(face) => update({ face })}
              />
              <Field
                label="Bottom"
                value={params.bottom}
                unit="mm"
                min={1.4}
                max={2.8}
                step={0.1}
                onChange={(bottom) => update({ bottom })}
              />

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#e4e0da] bg-white/60 px-3 py-2 text-sm">
                <span>Show internal parts</span>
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

          <p className="text-[0.7rem] font-medium tracking-wide text-neutral-400 uppercase">
            Export
          </p>

          {params.part === "spkLid" ? (
            <Button
              className="w-full bg-[#3a3a3a] text-white hover:bg-[#2a2a2a]"
              disabled={busy !== null}
              onClick={() => exportPart("spkLid")}
            >
              <Download />
              {busy === "spkLid" ? "Generating…" : "Speaker lid STL"}
            </Button>
          ) : params.part === "ioInsert" ? (
            <Button
              className="w-full bg-[#2c2c2c] text-white hover:bg-[#1a1a1a]"
              disabled={busy !== null}
              onClick={() => exportPart("ioInsert")}
            >
              <Download />
              {busy === "ioInsert" ? "Generating…" : "I/O insert STL"}
            </Button>
          ) : params.part === "bottom" ? (
            <div className="grid gap-2">
              <Button
                className="w-full bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
                disabled={busy !== null}
                onClick={() => exportPart("bottom")}
              >
                <Download />
                {busy === "bottom" ? "Generating…" : "Bottom STL"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={busy !== null}
                onClick={() => exportPart("spkLid")}
              >
                <Download />
                {busy === "spkLid" ? "Generating…" : "Speaker lid STL"}
              </Button>
            </div>
          ) : params.part === "top" ? (
            <Button
              className="w-full bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
              disabled={busy !== null}
              onClick={() => exportPart("top")}
            >
              <Download />
              {busy === "top" ? "Generating…" : "Top STL"}
            </Button>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                className="bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
                disabled={busy !== null}
                onClick={() => exportPart("top")}
              >
                <Download />
                {busy === "top" ? "Generating…" : "Top"}
              </Button>
              <Button
                variant="outline"
                disabled={busy !== null}
                onClick={() => exportPart("bottom")}
              >
                <Download />
                {busy === "bottom" ? "Generating…" : "Bottom"}
              </Button>
              <Button
                variant="outline"
                className="sm:col-span-2"
                disabled={busy !== null}
                onClick={() => exportPart("ioInsert")}
              >
                <Download />
                {busy === "ioInsert" ? "Generating…" : "I/O insert"}
              </Button>
            </div>
          )}

          <div className="rounded-2xl bg-[#f1eee9] px-4 py-3 text-xs leading-relaxed text-neutral-600">
            <p className="mb-2 font-medium text-neutral-800">Dimensions</p>
            <ul className="space-y-1 text-neutral-500">
              <li>
                Outer {FM1_OUTER.width} × {FM1_OUTER.depth} ×{" "}
                {FM1_OUTER.height} mm
              </li>
              {params.part === "spkLid" ? (
                <>
                  <li>
                    Lid Ø{SPEAKER.lidD} · 2 screws · chamber{" "}
                    {SPEAKER.chamberH}
                  </li>
                  <li>Driver Ø{SPEAKER.d}</li>
                </>
              ) : params.part === "ioInsert" ? (
                <>
                  <li>
                    Face {params.bayW} × {params.bayH} · R{params.bayCornerR}
                  </li>
                  <li>
                    Flange +{REAR.flangeOverhang * 2} · depth {params.bayDepth}
                  </li>
                  <li>
                    Headphone boss Ø{REAR.audioBossOd} × {REAR.headphoneBoss}
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Knob Ø{params.knobHoleD} · protrusion {KNOB_PROTRUSION} mm
                  </li>
                  <li>
                    LCD seat {SCREEN.moduleW}×{SCREEN.moduleH} · split Z≈
                    {dims.splitZ.toFixed(1)}
                  </li>
                  <li>
                    LiPo {BATTERY.part} {BATTERY.w}×{BATTERY.d}×{BATTERY.h}
                  </li>
                  <li>
                    Speaker Ø{SPEAKER.d} · lid Ø{SPEAKER.lidD}, 2 screws
                  </li>
                </>
              )}
            </ul>
          </div>

          <details className="rounded-2xl border border-[#e4e0da] bg-white/50 px-3 py-2 text-sm text-neutral-600">
            <summary className="cursor-pointer font-medium text-neutral-800">
              Measurement notes
            </summary>
            <ul className="mt-2 space-y-1 text-xs">
              <li>✓ Outer 160.5 × 96.7 × 17.3</li>
              <li>✓ Speaker Ø28 · inner lid Ø30, 2 screws</li>
              <li>✓ LCD 31.5×33.72 · counterbore + FPC relief · window R3.5</li>
              <li>✓ Silicone keys / 12 buttons / OCT flange seat</li>
              <li>✓ LiPo DTP704060 3.7V 2000mAh · NTC/−/+ · under the PCB</li>
              <li>✓ Feet: shallow recesses only</li>
            </ul>
            <p className="mt-2 text-[0.65rem] text-neutral-400">
              Open: {OUTER_TODO[0]}
            </p>
          </details>
        </div>
      </aside>
    </div>
  );
}

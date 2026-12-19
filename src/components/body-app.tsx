"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { usePrintColors, PRINT_PART_NAMES, type PrintPart } from "@/lib/print-colors";
import { WorkspaceHeader } from "@/components/workspace-header";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
      <div className="flex h-full min-h-[320px] items-center justify-center canvas-surface text-sm text-muted-foreground">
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
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState(false);
  function commit() {
    if (draft === null) return;
    const next = Number(draft);
    if (draft.trim() === "" || !Number.isFinite(next) || next < min || next > max) {
      setError(true);
      return;
    }
    setDraft(null);
    setError(false);
    onChange(next);
  }
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm">{label}</label>
        <div className="flex shrink-0 items-center gap-1">
          <input id={id} type="number" min={min} max={max} step={step}
            value={draft ?? value.toFixed(2)}
            onChange={(e) => { setDraft(e.target.value); setError(false); }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") { e.preventDefault(); setDraft(null); setError(false); }
            }}
            aria-invalid={error}
            aria-describedby={error ? id + "-error" : undefined}
            className="w-20 rounded-sm border border-input bg-background px-2 py-1 text-right text-sm tabular-nums"
          />
          <span className="text-xs text-muted-foreground">{unit}</span>
        </div>
      </div>
      <input aria-label={label + " slider"} type="range" min={min} max={max} step={step}
        value={value} onChange={(e) => { setDraft(null); setError(false); onChange(Number(e.target.value)); }} className="w-full" />
      {error && <p id={id + "-error"} role="alert" className="text-xs text-destructive">Enter {min}–{max} {unit}.</p>}
    </div>
  );
}

export function BodyApp() {
  const {colors, setColor, resetColors} = usePrintColors();
  const [colorsOpen, setColorsOpen] = useState(false);
  const [params, setParams] = useState<BodyParams>(DEFAULT_BODY);
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  /** Tools / sliders stay out of the way until opened. */
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);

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
    setExportError(null);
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
      try { downloadStl(geo, name); } finally { geo.dispose(); }
    } catch {
      setExportError("STL generation failed. Check the dimensions and try again.");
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

  const exportOptions: { part: "top" | "bottom" | "spkLid" | "ioInsert"; label: string }[] =
    params.part === "spkLid" ? [{ part: "spkLid", label: "Speaker lid STL" }] :
    params.part === "ioInsert" ? [{ part: "ioInsert", label: "I/O insert STL" }] :
    params.part === "bottom" ? [{ part: "bottom", label: "Bottom STL" }, { part: "spkLid", label: "Speaker lid STL" }] :
    params.part === "top" ? [{ part: "top", label: "Top STL" }] :
    [{ part: "top", label: "Top STL" }, { part: "bottom", label: "Bottom STL" }, { part: "ioInsert", label: "I/O insert STL" }];

  return (
    <main className="flex min-h-dvh flex-col">
      <WorkspaceHeader page="shell" />
      <div className={`grid flex-1 ${settingsOpen ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : ""}`}>
        <section aria-label="Shell preview" className="flex min-w-0 flex-col">
          <div className="canvas-surface relative h-[55dvh] min-h-[320px] flex-1 lg:min-h-[calc(100dvh-160px)]">
            <BodyViewer params={params} colors={colors} />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border bg-background px-3 py-2">
            <label className="flex items-center gap-2 text-sm">
              Part
              <select className="tool-select" value={params.part} onChange={(e) => update({ part: e.target.value as BodyParams["part"] })}>
                <option value="both">Top + bottom</option>
                <option value="top">Top only</option>
                <option value="bottom">Bottom only</option>
                <option value="spkLid">Speaker lid</option>
                <option value="ioInsert">I/O insert</option>
              </select>
            </label>
            <button ref={settingsButton} className="tool-button" type="button" aria-expanded={settingsOpen} aria-controls={settingsOpen ? "shell-inspector" : undefined} onClick={() => setSettingsOpen(!settingsOpen)}>
              Dimensions
            </button>
            <details className="relative" open={colorsOpen} onToggle={e=>setColorsOpen(e.currentTarget.open)}>
              <summary className="tool-button cursor-pointer list-none">Print colors</summary>
              <div className="absolute bottom-full left-0 z-20 mb-2 w-60 border border-border bg-popover p-3 text-popover-foreground">
                {(Object.keys(PRINT_PART_NAMES) as PrintPart[]).map(id=><label key={id} className="flex items-center justify-between gap-2 py-1 text-sm">{PRINT_PART_NAMES[id]}<input type="color" value={colors[id]} onChange={e=>setColor(id,e.target.value)} className="h-8 w-10 cursor-pointer rounded-sm border border-input bg-background p-0.5" /></label>)}
                <button type="button" className="tool-button mt-2" onClick={resetColors}>Reset colors</button>
                <p className="mt-2 text-xs text-muted-foreground">Preview only. Set filament colors in your slicer.</p>
              </div>
            </details>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Export STL">
              {exportOptions.map(({ part, label }) => (
                <Button key={part} type="button" variant="outline" disabled={busy !== null || pending} onClick={() => exportPart(part)}>
                  {busy === part ? "Generating…" : label}
                </Button>
              ))}
            </div>
            <details className="relative ml-auto text-xs">
              <summary className="cursor-pointer">View help</summary>
              <div className="absolute right-0 bottom-full z-10 mb-2 w-64 border border-border bg-popover p-3 text-popover-foreground">Drag to rotate. Right-drag to pan. Scroll or pinch to zoom. Use Dimensions to change the preview. The OpenSCAD file is the source of truth.</div>
            </details>
          </div>
          {exportError && <p role="alert" className="border-t border-border px-3 py-2 text-sm text-destructive">{exportError}</p>}
          <div className="status-bar">
            <span>{partLabel} · {FM1_OUTER.width} × {FM1_OUTER.depth} × {FM1_OUTER.height} mm</span>
            <span role="status">{busy ? "Generating STL…" : pending ? "Updating parameters…" : "Preview only · OpenSCAD is the source of truth"}</span>
          </div>
        </section>
        {settingsOpen && (
          <aside id="shell-inspector" aria-label="Dimensions" className="min-w-0 border-t border-border bg-card lg:border-l lg:border-t-0 lg:max-h-[calc(100dvh-52px)] lg:overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border px-3 py-2">
              <h2 className="text-sm font-semibold">Dimensions</h2>
              <Button type="button" variant="ghost" onClick={() => { setSettingsOpen(false); settingsButton.current?.focus(); }}>Close</Button>
            </div>
            <div className="space-y-4 p-3">
          {params.part === "spkLid" ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Ø{SPEAKER.lidD}, 2 screws, sealed. Flat relief on the boss side.
            </p>
          ) : null}

          {params.part === "ioInsert" ? (
            <p className="border-l-2 border-input pl-3 text-xs leading-relaxed text-foreground">
              Seats in the rear slit. Right→left: LED Ø{REAR.ledD}, power{" "}
              {REAR.powerW}×{REAR.powerH}, USB-C {REAR.usbW}×{REAR.usbH}, MIDI
              Ø{REAR.midiD}, headphone Ø{REAR.audioD} (+{REAR.headphoneBoss}{" "}
              boss). Openings estimated — fit-check against the PCB.
            </p>
          ) : null}

          {params.part === "bottom" ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Shallow lid ({dims.splitZ.toFixed(1)} mm): foot recesses, speaker Ø{SPEAKER.d} grille plus inner lid. Posts and speaker well rise into the top shell.
            </p>
          ) : null}

          {params.part === "top" ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Deep half ({params.topHeight.toFixed(1)} mm, face to seam). The rear I/O U is open at the seam: the insert drops in and the flat bottom lid closes it.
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
              <p className="text-xs leading-relaxed text-muted-foreground">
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

              <p className="section-label">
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

              <label className="flex cursor-pointer items-center justify-between gap-3 border-y border-border py-2 text-sm">
                <span>Show internal parts</span>
                <input
                  type="checkbox"
                  className="size-4 "
                  checked={params.showInternals}
                  onChange={(e) =>
                    update({ showInternals: e.target.checked })
                  }
                />
              </label>
            </>
          ) : null}

          <div className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
            <p className="mb-2 font-medium text-foreground">Dimensions</p>
            <ul className="space-y-1 text-muted-foreground">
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

          <details className="border-t border-border pt-3 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-medium text-foreground">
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
            <p className="mt-2 text-xs text-muted-foreground">
              Open: {OUTER_TODO[0]}
            </p>
          </details>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}

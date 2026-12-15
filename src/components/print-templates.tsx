"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildBottomFaceSvg,
  buildBottomScrewSheetSvg,
  buildTopFaceSvg,
  buildTrackerSheetSvg,
  downloadTextFile,
} from "@/lib/print-template";
import { FM1_OUTER, OUTER_CORNER_R } from "@/lib/fm1-spec";

export function PrintTemplates() {
  const topSvg = useMemo(() => buildTopFaceSvg(), []);
  const bottomSvg = useMemo(() => buildBottomFaceSvg(), []);
  const trackerSvg = useMemo(() => buildTrackerSheetSvg(), []);
  const bottomScrewSvg = useMemo(() => buildBottomScrewSheetSvg(), []);
  /** Avoid SSR/client data-URI mismatch on long SVG encodes. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const topUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(topSvg)}`,
    [topSvg],
  );
  const bottomUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bottomSvg)}`,
    [bottomSvg],
  );
  const trackerUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trackerSvg)}`,
    [trackerSvg],
  );
  const bottomScrewUrl = useMemo(
    () =>
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bottomScrewSvg)}`,
    [bottomScrewSvg],
  );

  return (
    <div className="min-h-full bg-white text-neutral-900">
      <div className="no-print mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-300 pb-4">
          <div>
            <p className="font-mono text-xs text-neutral-500">Doppel-1 · /print</p>
            <h1 className="font-mono text-2xl font-semibold tracking-tight">
              1:1 print
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-neutral-600">
              Place the unit on the lines and they disappear underneath. The A3 tracker adds L marks, a scale and foot arrows outside the outline.
              Outer {FM1_OUTER.width}×{FM1_OUTER.depth} · outer R {OUTER_CORNER_R}.
            </p>
          </div>
          <Link href="/" className="font-mono text-sm underline underline-offset-2">
            ← /
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            className="bg-[#f5c400] text-[#3d3200] hover:bg-[#e0b200]"
            nativeButton={false}
            render={<Link href="/print/bottom-screws" />}
          >
            <Printer />
            Print bottom lid screw holes (yellow)
          </Button>
          <Button
            className="bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
            onClick={() => window.print()}
          >
            <Printer />
            All — PDF / print
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-bottom-screws-yellow.svg",
                bottomScrewSvg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            Bottom lid screw holes SVG
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-photo-tracker-a3.svg",
                trackerSvg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            Photo A3 SVG
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-top-1to1.svg",
                topSvg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            Top SVG
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-bottom-1to1.svg",
                bottomSvg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            Bottom SVG
          </Button>
        </div>
      </div>

      <div className="print-sheets mx-auto flex max-w-5xl flex-col gap-10 px-4 pb-12 sm:px-6">
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">
            Bottom lid screw holes only (yellow, A4)
          </h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bottomScrewUrl}
              alt="Bottom lid screw holes (yellow)"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
        <section className="print-sheet print-a3 break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">
            Photo tracker (A3, outside marks)
          </h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trackerUrl}
              alt="Doppel-1 A3 photo tracker"
              className="tracker-a3-img mx-auto h-auto w-full max-w-full"
            />
          ) : (
            <div className="flex h-48 items-center justify-center text-sm text-[#5a6b78]">
              Loading preview…
            </div>
          )}
        </section>
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">Top (reference, A4 OK)</h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={topUrl}
              alt="Doppel-1 top 1:1 template"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">Bottom (reference, A4 OK)</h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bottomUrl}
              alt="Doppel-1 bottom 1:1 template"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}

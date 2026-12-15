"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildBottomFaceSvg,
  buildBottomScrewSheetSvg,
  buildScrewJigSvg,
  buildTopFaceSvg,
  buildTrackerSheetSvg,
  downloadTextFile,
} from "@/lib/print-template";
import { FM1_OUTER, OUTER_CORNER_R } from "@/lib/fm1-spec";

export function PrintTemplates() {
  const topSvg = useMemo(() => buildTopFaceSvg(), []);
  const bottomSvg = useMemo(() => buildBottomFaceSvg(), []);
  const trackerSvg = useMemo(() => buildTrackerSheetSvg(), []);
  const screwSvg = useMemo(() => buildScrewJigSvg(), []);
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
  const screwUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(screwSvg)}`,
    [screwSvg],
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
              1:1 印刷
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-neutral-600">
              線の上に本体を置くと線は隠れる。A3 トラッカーは外側に L字・スケール・足矢印。
              外寸 {FM1_OUTER.width}×{FM1_OUTER.depth} · 外R {OUTER_CORNER_R}。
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
            裏蓋ビス穴（黄）を印刷
          </Button>
          <Button
            className="bg-[#ff6a1a] text-white hover:bg-[#e85d12]"
            onClick={() => window.print()}
          >
            <Printer />
            全部 PDF / 印刷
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
            裏蓋ビス穴 SVG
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
            写真用 A3 SVG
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
            天面 SVG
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
            底面 SVG
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-screw-jig-1to1.svg",
                screwSvg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            ビス穴 SVG
          </Button>
        </div>
      </div>

      <div className="print-sheets mx-auto flex max-w-5xl flex-col gap-10 px-4 pb-12 sm:px-6">
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">
            裏蓋ビス穴のみ（黄色・A4）
          </h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bottomScrewUrl}
              alt="裏蓋ビス穴（黄色）"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
        <section className="print-sheet print-a3 break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">
            写真用トラッカー（A3・外側マーク）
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
              プレビュー読み込み中…
            </div>
          )}
        </section>
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">天面（参考・A4可）</h2>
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
          <h2 className="no-print mb-3 text-sm font-medium">底面（参考・A4可）</h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bottomUrl}
              alt="Doppel-1 bottom 1:1 template"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
        <section className="print-sheet break-inside-avoid rounded-xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none">
          <h2 className="no-print mb-3 text-sm font-medium">
            ビス穴ジグ（紙でも可・A4）
          </h2>
          {mounted ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={screwUrl}
              alt="Doppel-1 screw jig 1:1"
              className="template-img mx-auto h-auto max-w-full"
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}

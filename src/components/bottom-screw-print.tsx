"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildBottomScrewSheetSvg,
  downloadTextFile,
} from "@/lib/print-template";

/** Single-sheet print: bottom lid screw holes only (yellow). */
export function BottomScrewPrint() {
  const svg = useMemo(() => buildBottomScrewSheetSvg(), []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const url = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    [svg],
  );

  return (
    <div className="min-h-full bg-white text-[#142029]">
      <div className="no-print mx-auto flex max-w-3xl flex-col gap-3 px-4 py-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-[#c9a000] uppercase">
              bottom lid · screws only
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Bottom lid screw-hole sheet
            </h1>
            <p className="mt-1 text-sm text-[#314554]">
              Yellow holes only. Print on A4 at<strong className="mx-1">actual size / 100%</strong>,
              then hold it against the outside of the bottom lid to check the offset.
            </p>
          </div>
          <Link
            href="/print"
            className="text-sm text-[#1f5f74] underline-offset-2 hover:underline"
          >
            ← Print hub
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            className="bg-[#f5c400] text-[#3d3200] hover:bg-[#e0b200]"
            onClick={() => window.print()}
          >
            <Printer />
            Print this sheet
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadTextFile(
                "fm1-bottom-screws-yellow.svg",
                svg,
                "image/svg+xml;charset=utf-8",
              )
            }
          >
            <Download />
            SVG
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 pb-10">
        {mounted ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="Bottom lid screw holes (yellow) 1:1"
            className="mx-auto h-auto w-full max-w-full bg-white"
          />
        ) : (
          <div className="flex h-40 items-center justify-center text-sm text-[#5a6b78]">
            Loading…
          </div>
        )}
      </div>
    </div>
  );
}

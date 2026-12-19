# FM-1 Custom Hardware

An open, repairable replacement housing and knowledge base for the **FM-1**
synthesizer — so that when it breaks, you can fix it or make it again.

Unofficial. Not affiliated with M-VAVE / Cuvave. See [NOTICE.md](./NOTICE.md).

[![Hardware: CC BY-SA 4.0](https://img.shields.io/badge/hardware%20%26%20docs-CC%20BY--SA%204.0-lightgrey)](./LICENSES/CC-BY-SA-4.0.txt)
[![Software: MIT](https://img.shields.io/badge/software-MIT-blue)](./LICENSES/MIT.txt)

## Why

You own your device, so you should be able to repair it. FM-1 Custom Hardware keeps the
drawings, measurements and notes needed to keep an FM-1 alive: print a
replacement shell, source compatible parts, and share what you learn. See
[docs/right-to-repair.md](./docs/right-to-repair.md).

**Live site:** https://kurogedelic.github.io/FM-1_CustomHardware/ (interactive 3D parts view)

## What is here

| Item | Location |
| --- | --- |
| **Body CAD (source of truth, OpenSCAD)** | [`cad/fm1_body.scad`](./cad/fm1_body.scad) |
| Dimension data (kept in sync with the SCAD) | [`src/lib/fm1-spec.ts`](./src/lib/fm1-spec.ts) |
| Knowledge base | [`docs/`](./docs/README.md) |
| Companion web app (3D parts view, shell viewer) | `src/` |

STL files are not committed. Download them from
[Releases](https://github.com/kurogedelic/FM-1_CustomHardware/releases), or export them from OpenSCAD.

## Print a shell

Grab the STL files from [Releases](https://github.com/kurogedelic/FM-1_CustomHardware/releases),
or build them yourself:

1. Install [OpenSCAD](https://openscad.org/) and open `cad/fm1_body.scad`.
2. In the Customizer, pick `part_to_print`:
   `top | bottom | spk_lid | io_insert | both`
3. Adjust tolerances for your printer, then render (F6) and export STL.
4. Print, fit-check against your board, repair.

## Companion web app (optional)

```bash
npm install
npm run dev     # http://127.0.0.1:4317
```

| Path | Purpose |
| --- | --- |
| `/` | Interactive 3D parts view and parts list |
| `/viewer` | 3D check (not the source of truth) |

## Parts

| ID | Part | Notes |
| --- | --- | --- |
| A | Top shell | Deep half (15 mm from face to seam): LCD seat, silicone seat, window R3.5, rear I/O pocket |
| B | Bottom shell | Shallow lid (2.3 mm): speaker grille and well, foot recesses, PCB posts |
| C | Speaker lid | Ø30, two screws, sealed |
| G | I/O insert | Drops into the top shell's open-bottom U; the bottom lid closes it |
| D | LCD | HD154026C10 (1.54″ 240×240, "A11" class), 31.5 × 33.72 mm |
| E | LiPo | DTP704060, 3.7 V 2000 mAh, NTC/−/+, under the board |
| F | Speaker | SAMESKY CMS-28588N-L152A or compatible, Ø28 |

Measured shell: 160.5 × 96.7 × 17.3 mm, outer corner R ≈ 14 mm
(plastic shell only; excludes knobs, feet and buttons).

## Principles

1. If it breaks, you can fix it.
2. Keep the drawings needed to make the same thing again.
3. No decoration. The deliverables are the SCAD and the specs.

## Contributing

Measurements, photos, teardown notes, tolerances and print results are all
welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

- Hardware designs, CAD, measurements and docs: **CC BY-SA 4.0**
- Software: **MIT**

Commercial use is permitted. Details in [LICENSE](./LICENSE) and
[NOTICE.md](./NOTICE.md).

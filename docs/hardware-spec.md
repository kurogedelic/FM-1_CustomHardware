# Hardware spec (FM-1)

Authoritative numbers live in
[`cad/fm1_body.scad`](../cad/fm1_body.scad) and
[`src/lib/fm1-spec.ts`](../src/lib/fm1-spec.ts). All values in millimetres.

## Shell (measured, plastic only)

| Item | Value |
| --- | --- |
| Width × depth × height | 160.5 × 96.7 × 17.3 |
| Outer corner radius | ≈ 14 |
| Community reference frame | 162 × 97 |

Marketing size (161.5 × 96.5 × 28.6) includes knobs, feet and buttons.

## PCB

| Item | Value |
| --- | --- |
| Size | 156.5 × 91.0 × 1.6 |
| Mount hole Ø | 2.6 |
| Screws (reference frame XY) | (7.3, 89.0) (83.0, 89.0) (154.5, 89.0) (7.3, 44.5) (83.0, 44.5) (154.5, 44.5) |

## Compatible parts

| Part | Spec |
| --- | --- |
| LCD | HD154026C10 — 1.54″ 240×240 "A11" module, 31.50 × 33.72 overall, glass 30.12 × 33.12, active 27.72², 1.93 thick, 10-pin FPC from the bottom edge |
| LiPo | DTP704060, 3.7 V 2000 mAh, NTC / − / +, mounted under the board |
| Speaker | SAMESKY CMS-28588N-L152A or compatible, Ø28 |

Status of each value (measured / community / estimated) is tracked in the
source files; see [sources.md](./sources.md).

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

## Rear I/O insert

Bay (owner calipers): 54.1 × 8.7 × 2 deep, R ≈ 1.7. The window and rebate are an
**open-top U in the bottom shell** (no bridge — prints without supports). Drop
the insert (`io_insert`) in from the split; the **top shell is the lid**. Top
only has a shallow underside clearance for the flange, not a through-slit.

Inner cavity corner R is capped near PCB corner R (+1 mm) so a square-ish board
does not collide with a large outer-derived fillet.

Looking at the back, right → left (FM1_REF X, openings estimated):

| Port | X | Opening |
| --- | --- | --- |
| LED | 30.35 | Ø1.5 (4 mm from power-hole edge) |
| Power | 37.85 | 7.0 × 4.5 pill |
| USB-C | 50.0 | 9.0 × 3.4 |
| TRS MIDI | 63.25 | Ø4.0 |
| Headphone | 75.0 | Ø4.0 + boss Ø6 × 0.2 outside |

## Compatible parts

| Part | Spec |
| --- | --- |
| LCD | HD154026C10 — 1.54″ 240×240 "A11" module, 31.50 × 33.72 overall, glass 30.12 × 33.12, active 27.72², face window **30×30** (square), 1.93 thick, 10-pin FPC from the bottom edge |
| LiPo | DTP704060, 3.7 V 2000 mAh, NTC / − / +, mounted under the board |
| Speaker | SAMESKY CMS-28588N-L152A or compatible, Ø28 |

Status of each value (measured / community / estimated) is tracked in the
source files; see [sources.md](./sources.md).

## Preview models and print colors

The parts explorer and shell viewer share photo-based visual models for the PCB,
LCD, battery and speaker. Package shapes, wire routing and unmeasured component
locations are illustrative, not a reverse-engineered PCB or manufacturing drawing.
The bottom-shell tracker photo places the speaker at X ≈ 23.4 mm from the left
edge in front/PCB coordinates (right from the underside), and Y ≈ 34 mm from
the keyboard edge. Confirm Y and the chamber fit on a physical unit before printing.
The exploded I/O insert is immediately above the bottom assembly; its seated
pose remains the rear pocket of the bottom shell.

Top shell, bottom shell, speaker lid and I/O insert each have independent preview
colors, shared between both web views and saved in browser storage. STL files
contain geometry only; assign actual filament colors in the slicer.

Printable STL files for the FM-1 Custom Hardware replacement housing, exported from
`cad/fm1_body.scad` at the tagged commit.

| File | Part |
| --- | --- |
| `fm1_top.stl` | Top shell, 15 mm deep (LCD seat, silicone seat, rear I/O pocket) |
| `fm1_bottom.stl` | Bottom lid, 2.3 mm shell (speaker grille and well, feet, PCB posts) |
| `fm1_spk_lid.stl` | Speaker lid (Ø30, 2 screws, sealed) |
| `fm1_io_insert.stl` | Rear I/O insert (plugs into the top shell from the seam) |

Outer size 164.5 × 96.7 × 17.3 mm (plastic shell only).

## Changes in v0.2.0

- The top shell is now the deep half, 15 mm from the face to the seam (owner-measured);
  the bottom half is a shallow 2.3 mm lid. `top_height` sets this in the SCAD.
- The rear I/O pocket moved to the top shell, open at the seam. Printed face-down it
  needs no supports; the flat bottom lid closes it.
- Fixed the open corners: the inner cavity corner radius is now outer R − wall, so all
  four corners keep a full-thickness rounded wall.
- The web viewer follows the same layout.

## Status: not yet verified on a real unit

These files have not been print-fit against a physical FM-1. Dimensions come
from caliper measurements plus community data (CC BY-SA 4.0). Still open:

- speaker-lid chamber depth (tune by ear)
- grille hole diameter and pitch (confirm with a real print)
- knob hole pitch (PCB photo suggests right edge ≈ 146 mm)
- PCB mounting holes (currently community values)
- LiPo position (currently community XY)

Print a test piece first and adjust tolerances in the OpenSCAD Customizer if
needed. Reports of what fit and what did not are welcome as issues.

Unofficial; not affiliated with M-VAVE / Cuvave. Designs: CC BY-SA 4.0.

Printable STL files for the FM-1 Custom Hardware replacement housing, exported from
`cad/fm1_body.scad` at the tagged commit.

| File | Part |
| --- | --- |
| `fm1_top.stl` | Top shell (LCD seat, silicone seat) |
| `fm1_bottom.stl` | Bottom shell (speaker well, feet, rear I/O pocket) |
| `fm1_spk_lid.stl` | Speaker lid (Ø30, 2 screws, sealed) |
| `fm1_io_insert.stl` | Rear I/O insert (plugs into bottom from inside) |

Outer size 160.5 × 96.7 × 17.3 mm (plastic shell only).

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

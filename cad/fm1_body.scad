// ==============================================================================
// Doppel-1 — open FM-1 clone / maintenance / drop-in printable shell
// ==============================================================================
// Unofficial replacement housing for the stock FM-1 orange enclosure.
// Outer size from owner calipers. Cutout / PCB map adapted from CC BY-SA
// measurements in sgmk/FM-1-Parametric-Vintage-Case-for-Lasercutting and the
// FM-1 Developers’ Wiki teardown. Not affiliated with M-VAVE / Cuvave.
//
// License: CC BY-SA 4.0. See LICENSE and NOTICE.md.
// OpenSCAD Customizer: pick part_to_print, tweak tolerances, export STL.
// ==============================================================================

/* [Part] */
part_to_print = "both"; // [both, top, bottom, screws, spk_lid]
explode = 8; // [0:1:40]

/* [Screw jig] */
screw_jig_thick = 1.2; // [0.8:0.1:2.4]
screw_jig_hole_d = 2.8; // [2.2:0.1:3.6]

/* [Shell] */
wall = 1.6; // [1.2:0.1:3.2]
face = 1.6; // [1.2:0.1:3.2]
bottom = 1.6; // [1.2:0.1:3.2]
corner_r = 14.0; // [2:0.5:20]
cutout_tol = 0.35; // [0.1:0.05:1.0]
knob_hole_d = 7.0; // [5.5:0.1:9]
boss_id = 2.2; // [1.6:0.1:3.2]
boss_od = 5.4; // [4.5:0.1:8]
pcb_to_face = 4.2; // [3.0:0.1:8]

$fn = 48;

// Owner calipers: plastic shell only (no knobs / feet / buttons)
OUTER_W = 160.5;
OUTER_D = 96.7;
OUTER_H = 17.3;
REF_W = 162.0;
REF_D = 97.0;

PCB_SCREWS = [
    [  7.30, 89.00],
    [ 83.00, 89.00],
    [154.50, 89.00],
    [  7.30, 44.50],
    [ 83.00, 44.50],
    [154.50, 44.50]
];

KNOBS = [
    [ 14.00, 81.00],
    [ 31.00, 81.00],
    [ 14.00, 64.00],
    [ 31.00, 64.00],
    [ 91.00, 81.00],
    [109.00, 81.00],
    [127.00, 81.00],
    [145.00, 81.00]
];

function ox(x) = x + (OUTER_W - REF_W) / 2;
function oy(y) = y + (OUTER_D - REF_D) / 2;

interior = OUTER_H - face - bottom;
pcb_top_z = bottom + (interior - pcb_to_face);
split_z = min(max(pcb_top_z + 0.24, bottom + 5.5), OUTER_H - face - 3.2);

module rrect2d(w, d, r) {
    rad = min(r, w/2, d/2);
    hull() {
        translate([rad, rad]) circle(r=rad);
        translate([w - rad, rad]) circle(r=rad);
        translate([rad, d - rad]) circle(r=rad);
        translate([w - rad, d - rad]) circle(r=rad);
    }
}

module shell_blank(h) {
    linear_extrude(height=h)
        rrect2d(OUTER_W, OUTER_D, corner_r);
}

module hollow(h, floor_t) {
    translate([wall, wall, floor_t])
        linear_extrude(height=h - floor_t + 0.2)
            rrect2d(OUTER_W - 2*wall, OUTER_D - 2*wall, max(0.2, corner_r - wall));
}

module face_cutouts() {
    tol = cutout_tol;
    // Compat LCD glass window (module seats on lip; pocket carved below)
    LCD_GW = 30.12;
    LCD_GH = 33.12;
    LCD_R = 3.5;
    translate([ox(61.10) - (LCD_GW + 2*tol)/2, oy(70.20) - (LCD_GH + 2*tol)/2, -0.1])
        linear_extrude(height=face + 0.4)
            rrect2d(LCD_GW + 2*tol, LCD_GH + 2*tol, LCD_R);
    // keys (owner 148.6 x 34.5 R5.2)
    translate([ox(81.00) - (148.6 + 2*tol)/2, oy(24.25) - (34.5 + 2*tol)/2, -0.1])
        linear_extrude(height=face + 0.4)
            rrect2d(148.6 + 2*tol, 34.5 + 2*tol, 5.2);
    // options (owner 63 x 23 R2.7)
    translate([ox(118.15) - (63.0 + 2*tol)/2, oy(58.65) - (23.0 + 2*tol)/2, -0.1])
        linear_extrude(height=face + 0.4)
            rrect2d(63.0 + 2*tol, 23.0 + 2*tol, 2.7);
    // octave (owner 24.5 x 8.6 R1.2)
    translate([ox(22.60) - (24.5 + 2*tol)/2, oy(51.30) - (8.6 + 2*tol)/2, -0.1])
        linear_extrude(height=face + 0.4)
            rrect2d(24.5 + 2*tol, 8.6 + 2*tol, 1.2);
    // knobs
    for (pt = KNOBS)
        translate([ox(pt[0]), oy(pt[1]), -0.1])
            cylinder(d=knob_hole_d, h=face + 0.4);
    // LED
    translate([ox(33.80), oy(92.5), -0.1])
        cylinder(d=2.2, h=face + 0.4);
}

// Rear bay: owner 54.1 x 8.7 x 2 deep, R≈1.7
// Looking at the back, right→left: LED, power, USB-C, MIDI, headphone (+1.5 boss)
BAY_W = 54.1;
BAY_H = 8.7;
BAY_D = 2.0;
BAY_CX = (33.8 + 75.0) / 2;

// Single rear slit for a separately printed I/O insert (no per-port holes)
module rear_insert_slit() {
    bay_z = OUTER_H / 2;
    slit_w = BAY_W + 2*cutout_tol;
    slit_h = BAY_H + 2*cutout_tol;
    translate([
        ox(BAY_CX) - slit_w/2,
        OUTER_D - wall - 0.2,
        bay_z - slit_h/2
    ])
        cube([slit_w, wall + 1.0, slit_h]);
    // Inner rebate for insert seat
    rebate_d = max(1.2, BAY_D);
    translate([
        ox(BAY_CX) - (slit_w + 2.4)/2,
        OUTER_D - wall - rebate_d,
        bay_z - (slit_h + 2.4)/2
    ])
        cube([slit_w + 2.4, rebate_d + 0.2, slit_h + 2.4]);
}

module tube_boss(x, y, z0, h, id, od) {
    translate([x, y, z0])
        difference() {
            cylinder(d=od, h=h);
            translate([0, 0, -0.1]) cylinder(d=id, h=h + 0.2);
        }
}

module top_shell() {
    top_h = OUTER_H - split_z;
    LCD_MW = 31.50;
    LCD_MH = 33.72;
    LCD_CX = ox(61.10);
    LCD_CY = oy(70.20);
    pocket_clear = 0.35;
    pocket_d = min(face - 0.55, 1.58);
    difference() {
        translate([0, 0, split_z]) shell_blank(top_h);
        translate([wall, wall, split_z - 0.1])
            linear_extrude(height = top_h - face + 0.25)
                rrect2d(OUTER_W - 2*wall, OUTER_D - 2*wall, max(0.2, corner_r - wall));
        translate([0, 0, OUTER_H - face]) face_cutouts();
        // Module seat (from underside of face) + FPC channel toward keyboard
        if (pocket_d > 0.4)
            translate([
                LCD_CX - (LCD_MW + 2*pocket_clear)/2,
                LCD_CY - (LCD_MH + 2*pocket_clear)/2,
                OUTER_H - face - 0.02
            ])
                cube([LCD_MW + 2*pocket_clear, LCD_MH + 2*pocket_clear, pocket_d + 0.04]);
        fpc_w = 5.5 + 1.2;
        fpc_len = 15.0 + 2.0;
        translate([
            LCD_CX - fpc_w/2,
            LCD_CY - LCD_MH/2 - pocket_clear - fpc_len + 0.6,
            OUTER_H - face - 0.02
        ])
            cube([fpc_w, fpc_len, min(pocket_d, 0.9) + 0.04]);
        // Silicone flange seats (keys / options / OCT)
        sil_f = 1.6;
        sil_d = min(1.15, face - 0.5);
        if (sil_d > 0.35) {
            for (win = [
                [81.00, 24.25, 148.6, 34.5, 5.2],
                [118.15, 58.65, 63.0, 23.0, 2.7],
                [22.60, 51.30, 24.5, 8.6, 1.2]
            ]) {
                ww = win[2] + 2*sil_f;
                hh = win[3] + 2*sil_f;
                translate([
                    ox(win[0]) - ww/2,
                    oy(win[1]) - hh/2,
                    OUTER_H - face - 0.02
                ])
                    linear_extrude(height=sil_d + 0.04)
                        rrect2d(ww, hh, win[4] + sil_f*0.45);
            }
        }
        rear_insert_slit();
    }
    boss_h = max(3.2, pcb_to_face - 0.3);
    for (pt = PCB_SCREWS)
        tube_boss(ox(pt[0]), oy(pt[1]), OUTER_H - face - boss_h, boss_h, boss_id, boss_od);
}

module bottom_shell() {
    difference() {
        shell_blank(split_z);
        hollow(split_z, bottom);
        // speaker grille — SAMESKY CMS-28588N compat Ø28; right short edge
        SPK_D = 28.0;
        SPK_X = OUTER_W - 23.4;
        SPK_Y = oy(48.0);
        // Dieter Rams–style concentric dots
        translate([SPK_X, SPK_Y, -0.1]) {
            hole_d = 1.55;
            pitch = 2.35;
            max_r = SPK_D/2 - hole_d/2 - 0.45;
            cylinder(d=hole_d, h=bottom + 0.4);
            for (ring = [1:1:8]) {
                r = ring * pitch;
                if (r <= max_r + 0.01)
                    for (i = [0:1:ring*6 - 1])
                        rotate([0, 0, i * 360 / (ring * 6)])
                            translate([r, 0, 0])
                                cylinder(d=hole_d, h=bottom + 0.4);
            }
        }
        // screw through-holes + countersink
        for (pt = PCB_SCREWS) {
            translate([ox(pt[0]), oy(pt[1]), -0.1]) {
                cylinder(d=boss_id + 0.3, h=split_z + 0.4);
                cylinder(d=6.8, h=min(1.2, bottom - 0.2));
            }
        }
        rear_insert_slit();
        // rubber feet: shallow blind pockets only (no through-holes)
        FEET_D = 13.1;
        feet_in = 18.5;
        feet_depth = min(1.0, max(0.5, bottom - 0.55));
        for (pt = [
            [feet_in, feet_in],
            [OUTER_W - feet_in, feet_in],
            [feet_in, OUTER_D - feet_in],
            [OUTER_W - feet_in, OUTER_D - feet_in]
        ])
            translate([pt[0], pt[1], -0.05])
                cylinder(d=FEET_D + 0.5, h=feet_depth + 0.05);
    }
    // posts
    for (pt = PCB_SCREWS)
        tube_boss(ox(pt[0]), oy(pt[1]), 0.2, max(2, split_z - 0.4), boss_id + 0.2, boss_od);
    // speaker pocket (tight OD clears housing boss) + 2 lid posts like stock
    SPK_D = 28.0;
    SPK_X = OUTER_W - 23.4;
    SPK_Y = oy(48.0);
    spk_boss_r = 16.5;
    spk_boss_ang = [90, 270];
    well_h = min(4.8, split_z - bottom);
    lid_boss_h = min(6.5, max(5.5, (split_z - bottom) * 0.75));
    translate([SPK_X, SPK_Y, bottom])
        difference() {
            cylinder(d=min(SPK_D + 1.1, 28.1), h=well_h);
            translate([0, 0, -0.1])
                cylinder(d=SPK_D + 0.25, h=well_h + 0.2);
        }
    for (a = spk_boss_ang)
        tube_boss(
            SPK_X + spk_boss_r * cos(a),
            SPK_Y + spk_boss_r * sin(a),
            bottom, lid_boss_h, 1.7, 4.0
        );
}

module screw_jig() {
    // PCB-sized plate — drop on the green board (not the outer shell)
    PCB_W = 156.5;
    PCB_D = 91.0;
    PCB_R = 5.5;
    PCB_X0 = 2.75;
    PCB_Y0 = 3.00;
    difference() {
        linear_extrude(height=screw_jig_thick)
            rrect2d(PCB_W, PCB_D, PCB_R);
        for (pt = PCB_SCREWS)
            translate([pt[0] - PCB_X0, pt[1] - PCB_Y0, -0.1])
                cylinder(d=screw_jig_hole_d, h=screw_jig_thick + 0.3);
        // front marker (keyboard side)
        translate([PCB_W/2, 5, -0.1])
            cylinder(d=3.2, h=screw_jig_thick + 0.3);
    }
}

module speaker_lid() {
    // Stock-like Ø30 + 2 tabs; flat chord clears right-mid housing boss (~17 mm)
    lid_d = 30.0;
    lid_t = 1.4;
    chamber_h = 3.8;
    lid_r = lid_d / 2;
    // PCB screw relative to capsule (outer)
    pcb_dx = 16.65;
    pcb_dy = -3.5;
    pcb_dist = norm([pcb_dx, pcb_dy]);
    clear_r = pcb_dist - boss_od/2 - 0.35;
    wall_or = min(clear_r - 0.25, 28.0/2 + 0.2);
    inner_r = max(10.2, wall_or - 1.25);
    ear_od = 7.0;
    hole_d = 2.3;
    boss_r = 16.5;
    boss_ang = [90, 270];
    module disc_flat(r, h) {
        intersection() {
            cylinder(r=r, h=h);
            // keep everything on the side opposite the housing boss
            rotate([0, 0, atan2(pcb_dy, pcb_dx)])
                translate([-50, -50, -0.1])
                    cube([50 + clear_r, 100, h + 0.2]);
        }
    }
    union() {
        translate([0, 0, chamber_h]) disc_flat(lid_r, lid_t);
        for (a = boss_ang)
            rotate([0, 0, a])
                translate([boss_r, 0, chamber_h])
                    difference() {
                        cylinder(d=ear_od, h=lid_t);
                        translate([0, 0, -0.1])
                            cylinder(d=hole_d, h=lid_t + 0.3);
                    }
        difference() {
            disc_flat(wall_or, chamber_h);
            translate([0, 0, -0.1]) cylinder(r=inner_r, h=chamber_h + 0.2);
        }
    }
}

module assembly() {
    if (part_to_print == "screws")
        screw_jig();
    else if (part_to_print == "spk_lid")
        speaker_lid();
    else {
        if (part_to_print == "bottom" || part_to_print == "both")
            bottom_shell();
        if (part_to_print == "top" || part_to_print == "both")
            translate([0, 0, part_to_print == "both" ? explode : 0])
                top_shell();
    }
}

assembly();

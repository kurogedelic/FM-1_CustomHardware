// ==============================================================================
// FM-1 Custom Hardware — open FM-1 clone / maintenance / drop-in printable shell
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
part_to_print = "both"; // [both, top, bottom, spk_lid, io_insert, test_front, test_back, test_port]
explode = 8; // [0:1:40]

/* [Quick fit tests] */
// Thin coupons for overlay / insert fit — print fast, check against the real unit.
test_t = 1.2; // [0.8:0.1:2.0]

/* [Shell] */
wall = 1.6; // [1.2:0.1:3.2]
face = 1.6; // [1.2:0.1:3.2]
bottom = 1.6; // [1.2:0.1:3.2]
corner_r = 14.0; // [2:0.5:20]
cutout_tol = 0.5; // [0.1:0.05:1.0]  // loose for FDM + rear insert
knob_hole_d = 7.0; // [5.5:0.1:9]
boss_id = 2.2; // [1.6:0.1:3.2]
boss_od = 5.4; // [4.5:0.1:8]
pcb_to_face = 4.2; // [3.0:0.1:8]
// Real unit (owner-measured): the top shell is the deep half, 15 mm from the
// face to the seam. The bottom half is only a shallow lid (OUTER_H - top_height).
top_height = 15.0; // [6:0.1:17]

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
split_z = OUTER_H - top_height;
// PCB support posts on the lid stop just below the board (was split_z - 0.4).
post_h = max(2, pcb_top_z - 0.16);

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

// Inner cavity R: concentric with the outer corner (outerR − wall) so the
// corner keeps a full-thickness rounded wall. A smaller R (previously capped
// at 6.5) pokes through the outer R14 corner and leaves the shell open.
function cavity_r() = max(0.2, corner_r - wall);

module hollow(h, floor_t) {
    translate([wall, wall, floor_t])
        linear_extrude(height=h - floor_t + 0.2)
            rrect2d(OUTER_W - 2*wall, OUTER_D - 2*wall, cavity_r());
}

module face_cutouts() {
    tol = cutout_tol;
    // Square face window (240×240 AA). Module pocket under the face stays tall.
    LCD_FACE = 30.0;
    LCD_R = 3.5;
    translate([ox(61.10) - (LCD_FACE + 2*tol)/2, oy(70.20) - (LCD_FACE + 2*tol)/2, -0.1])
        linear_extrude(height=face + 0.4)
            rrect2d(LCD_FACE + 2*tol, LCD_FACE + 2*tol, LCD_R);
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
    // No face LED — status LED is on the rear I/O insert only.
}

// Rear bay: owner 54.1 x 8.7 x 2 deep, R≈1.7
// Looking at the back, right→left: LED, power, USB-C, MIDI, headphone (+1.5 boss)
BAY_W = 54.1;
BAY_H = 8.7;
BAY_D = 2.0;
BAY_R = 1.7;
BAY_CX = (33.8 + 75.0) / 2;
BAY_FLANGE_OH = 1.0; // rebate is slit+2.4 → ~0.55/side clearance
// Port openings (estimated — tune after a fit print)
REAR_POWER_X = 37.85;
REAR_POWER_W = 7.0;
REAR_POWER_H = 4.5;
REAR_POWER_R = 2.25; // pill / stadium
// Indicator: 4 mm from LED-side edge of power hole
REAR_LED_X = REAR_POWER_X - REAR_POWER_W/2 - 4.0; // 30.35
REAR_USB_X = 50.0;
REAR_MIDI_X = 63.25;
REAR_AUDIO_X = 75.0;
REAR_LED_D = 1.5;
REAR_USB_W = 9.0;
REAR_USB_H = 3.4;
REAR_USB_R = 1.0;
REAR_MIDI_D = 4.0;
REAR_AUDIO_D = 4.0;
REAR_AUDIO_BOSS_OD = 6.0;
REAR_AUDIO_BOSS_H = 0.2; // just enough to feel

function rear_lx(ref_x) = ref_x - BAY_CX;

// Rear I/O pocket — open-bottom U in the TOP shell (ports live in the top on
// the real unit). Printed face-down the U opens upward: no bridge / no supports.
// Drop the insert in from the seam; the flat bottom lid closes it.
function rear_slit_h() = BAY_H + 2*cutout_tol;
function rear_slit_w() = BAY_W + 2*cutout_tol;
function rear_bay_z() = split_z + rear_slit_h()/2;

module rear_insert_pocket_top() {
    slit_w = rear_slit_w();
    slit_h = rear_slit_h();
    z0 = split_z;
    // Open through the seam (+overcut) so there is no printable bridge
    cut_h = slit_h + 0.8;
    rebate_d = max(1.2, BAY_D);
    translate([ox(BAY_CX), OUTER_D + 0.1, z0 + cut_h/2 - 0.65])
        rotate([90, 0, 0])
            linear_extrude(height = wall + 1.2)
                translate([-slit_w/2, -cut_h/2])
                    rrect2d(slit_w, cut_h, BAY_R);
    // Inner rebate, also open at the seam
    rw = slit_w + 2.4;
    rz0 = split_z - 0.4;
    rz1 = z0 + slit_h + 0.6;
    translate([ox(BAY_CX), OUTER_D - wall - rebate_d/2, (rz0 + rz1)/2])
        rotate([90, 0, 0])
            linear_extrude(height = rebate_d + 0.2)
                translate([-rw/2, -(rz1 - rz0)/2])
                    rrect2d(rw, rz1 - rz0, BAY_R + 0.6);
}

module rear_port_cutouts(h) {
    // Local XY: X along bay width, Y along bay height; through +Z
    translate([rear_lx(REAR_LED_X), 0, -0.1])
        cylinder(d=REAR_LED_D, h=h + 0.2);
    translate([
        rear_lx(REAR_POWER_X) - REAR_POWER_W/2,
        -REAR_POWER_H/2,
        -0.1
    ])
        linear_extrude(height=h + 0.2)
            rrect2d(REAR_POWER_W, REAR_POWER_H, REAR_POWER_R);
    translate([
        rear_lx(REAR_USB_X) - REAR_USB_W/2,
        -REAR_USB_H/2,
        -0.1
    ])
        linear_extrude(height=h + 0.2)
            rrect2d(REAR_USB_W, REAR_USB_H, REAR_USB_R);
    translate([rear_lx(REAR_MIDI_X), 0, -0.1])
        cylinder(d=REAR_MIDI_D, h=h + 0.2);
    translate([rear_lx(REAR_AUDIO_X), 0, -0.1])
        cylinder(d=REAR_AUDIO_D, h=h + 0.2);
}

// Printable I/O insert: face fills the bottom U, flange seats in the rebate.
// Assembly: drop into the open-top bottom pocket; top shell is the lid.
// Local Z=0 at outer face, +Z toward inside.
module io_insert() {
    face_t = wall;
    flange_t = max(1.0, BAY_D);
    flange_w = BAY_W + 2*BAY_FLANGE_OH;
    flange_h = BAY_H + 2*BAY_FLANGE_OH;
    flange_r = BAY_R + BAY_FLANGE_OH*0.4;
    total_t = face_t + flange_t;
    difference() {
        union() {
            linear_extrude(height=face_t)
                rrect2d(BAY_W, BAY_H, BAY_R);
            translate([
                (BAY_W - flange_w)/2,
                (BAY_H - flange_h)/2,
                face_t
            ])
                linear_extrude(height=flange_t)
                    rrect2d(flange_w, flange_h, flange_r);
            // Headphone boss on outer face
            translate([
                BAY_W/2 + rear_lx(REAR_AUDIO_X),
                BAY_H/2,
                -REAR_AUDIO_BOSS_H
            ])
                cylinder(d=REAR_AUDIO_BOSS_OD, h=REAR_AUDIO_BOSS_H + 0.02);
        }
        translate([BAY_W/2, BAY_H/2, -REAR_AUDIO_BOSS_H])
            rear_port_cutouts(total_t + REAR_AUDIO_BOSS_H);
    }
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
                rrect2d(OUTER_W - 2*wall, OUTER_D - 2*wall, cavity_r());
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
        // Rear I/O pocket (open at the seam)
        rear_insert_pocket_top();
    }
    boss_h = max(3.2, pcb_to_face - 0.3);
    for (pt = PCB_SCREWS)
        tube_boss(ox(pt[0]), oy(pt[1]), OUTER_H - face - boss_h, boss_h, boss_id, boss_od);
}

module bottom_shell() {
    difference() {
        shell_blank(split_z);
        hollow(split_z, bottom);
        // speaker grille — SAMESKY CMS-28588N compat Ø28; left short edge (front view)
        SPK_D = 28.0;
        SPK_X = 23.4; // front/PCB view; right edge when viewed from underside
        SPK_Y = oy(34.0); // tracker photo estimate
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
                cylinder(d=boss_id + 0.3, h=bottom + 0.4);
                cylinder(d=6.8, h=min(1.2, bottom - 0.2));
            }
        }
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
        tube_boss(ox(pt[0]), oy(pt[1]), 0.2, post_h, boss_id + 0.2, boss_od);
    // speaker pocket (tight OD clears housing boss) + 2 lid posts like stock
    SPK_D = 28.0;
    SPK_X = 23.4; // front/PCB view; right edge when viewed from underside
    SPK_Y = oy(34.0); // tracker photo estimate
    spk_boss_r = 16.5;
    spk_boss_ang = [90, 270];
    // The lid is only split_z tall; the speaker well and lid posts stand up
    // into the top shell cavity (same heights as before).
    well_h = 4.8;
    lid_boss_h = 6.5;
    translate([SPK_X, SPK_Y, bottom])
        difference() {
            cylinder(d=SPK_D + 1.6, h=well_h);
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

module speaker_lid() {
    // Stock-like Ø30 + 2 tabs; flat chord clears nearest housing boss (photo-estimated position)
    lid_d = 30.0;
    lid_t = 1.4;
    chamber_h = 3.8;
    lid_r = lid_d / 2;
    // PCB screw relative to capsule (outer)
    pcb_dx = ox(7.3) - 23.4;
    pcb_dy = oy(44.5) - oy(34.0);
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

// --- Quick-print fit coupons (thin) ------------------------------------------

module test_front() {
    // 1.2 mm faceplate overlay — LCD / keys / knobs / OCT against the real top
    difference() {
        linear_extrude(height=test_t)
            rrect2d(OUTER_W, OUTER_D, corner_r);
        // Reuse face_cutouts (extrudes face+0.4) — pierce the thin slab
        translate([0, 0, -0.1])
            face_cutouts();
    }
}

module test_back() {
    // Open-top U coupon (no bridge — print without supports).
    // Drop test_port in from above; a flat plate can stand in for the top lid.
    slit_w = rear_slit_w();
    slit_h = rear_slit_h();
    rebate_d = max(1.2, BAY_D);
    pad = 4.0;
    body_w = slit_w + 2.4 + 2*pad;
    body_h = slit_h + pad; // open at +Z (the "split")
    body_t = wall + rebate_d;
    difference() {
        translate([-body_w/2, 0, -pad])
            cube([body_w, body_t, body_h]);
        cut_h = slit_h + 0.6;
        translate([0, -0.1, cut_h/2 - 0.1])
            rotate([90, 0, 0])
                linear_extrude(height = wall + 0.8)
                    translate([-slit_w/2, -cut_h/2])
                        rrect2d(slit_w, cut_h, BAY_R);
        translate([0, wall + rebate_d + 0.05, cut_h/2 - 0.1])
            rotate([90, 0, 0])
                linear_extrude(height = rebate_d + 0.2)
                    translate([-(slit_w + 2.4)/2, -(cut_h + 0.8)/2])
                        rrect2d(slit_w + 2.4, cut_h + 0.8, BAY_R + 0.6);
    }
}

module test_port() {
    // Same I/O insert, flattened for a quicker check print (still has flange + boss).
    face_t = test_t;
    flange_t = 1.0;
    flange_w = BAY_W + 2*BAY_FLANGE_OH;
    flange_h = BAY_H + 2*BAY_FLANGE_OH;
    flange_r = BAY_R + BAY_FLANGE_OH*0.4;
    total_t = face_t + flange_t;
    difference() {
        union() {
            linear_extrude(height=face_t)
                rrect2d(BAY_W, BAY_H, BAY_R);
            translate([
                (BAY_W - flange_w)/2,
                (BAY_H - flange_h)/2,
                face_t
            ])
                linear_extrude(height=flange_t)
                    rrect2d(flange_w, flange_h, flange_r);
            translate([
                BAY_W/2 + rear_lx(REAR_AUDIO_X),
                BAY_H/2,
                -REAR_AUDIO_BOSS_H
            ])
                cylinder(d=REAR_AUDIO_BOSS_OD, h=REAR_AUDIO_BOSS_H + 0.02);
        }
        translate([BAY_W/2, BAY_H/2, -REAR_AUDIO_BOSS_H])
            rear_port_cutouts(total_t + REAR_AUDIO_BOSS_H);
    }
}

module assembly() {
    if (part_to_print == "spk_lid")
        speaker_lid();
    else if (part_to_print == "io_insert")
        io_insert();
    else if (part_to_print == "test_front")
        test_front();
    else if (part_to_print == "test_back")
        test_back();
    else if (part_to_print == "test_port")
        test_port();
    else {
        if (part_to_print == "bottom" || part_to_print == "both")
            bottom_shell();
        if (part_to_print == "top" || part_to_print == "both")
            translate([0, 0, part_to_print == "both" ? explode : 0])
                top_shell();
        if (part_to_print == "both")
            // Preview: insert seated in the top shell's rear pocket
            translate([
                ox(BAY_CX) - BAY_W/2,
                OUTER_D,
                rear_bay_z() - BAY_H/2 + explode
            ])
                rotate([90, 0, 0])
                    io_insert();
    }
}

assembly();

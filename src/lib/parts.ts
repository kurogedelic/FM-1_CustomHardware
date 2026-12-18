export const PARTS_TABLE = [
  { id: "A", name: "Top shell", partNo: "cad/fm1_body.scad → top", note: "LCD seat, silicone seat" },
  { id: "B", name: "Bottom shell", partNo: "cad/fm1_body.scad → bottom", note: "Speaker well, feet, rear I/O pocket" },
  { id: "C", name: "Speaker lid", partNo: "cad/fm1_body.scad → spk_lid", note: "Ø30, 2 screws, sealed" },
  { id: "G", name: "I/O insert", partNo: "cad/fm1_body.scad → io_insert", note: "Drops into bottom U; top is the lid" },
  { id: "D", name: "LCD", partNo: "HD154026C10", note: "1.54″ 240×240, 31.5 × 33.72 × 1.93 mm" },
  { id: "E", name: "LiPo", partNo: "DTP704060", note: "3.7 V 2000 mAh, NTC / − / +" },
  { id: "F", name: "Speaker", partNo: "SAMESKY CMS-28588N-L152A or compatible", note: "Ø28, 23.4 mm from right edge (underside view)" },
] as const;

export type PartId = (typeof PARTS_TABLE)[number]["id"];

import * as THREE from "three";
import { BATTERY, KNOBS, KEYS, OPTIONS, OCT, PCB, REAR, SCREEN, SPEAKER, toOuter, stackHeights, type BodyParams } from "./fm1-spec";

type PreviewKind = "pcb" | "lcd" | "battery" | "speaker";

// Visual reference models based on the owner's teardown photographs.
// Component package dimensions and fine details are approximate; never use for STL.
function material(color: string, metalness = 0, roughness = 0.55) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}
function box(g: THREE.Group, m: THREE.Material, w: number, d: number, h: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), m);
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}
function cylinder(g: THREE.Group, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, r2 = r) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, 32), m);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}
function ring(g: THREE.Group, m: THREE.Material, r: number, tube: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 40), m);
  mesh.position.set(x, y, z);
  g.add(mesh);
}
function wire(g: THREE.Group, m: THREE.Material, pts: [number, number, number][], r = 0.35) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, r, 8, false), m));
}
function label(g: THREE.Group, lines: string[], w: number, d: number, x: number, y: number, z: number, underside = false) {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#ecece7"; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#555550"; ctx.font = "28px monospace"; ctx.textAlign = "center";
  lines.forEach((line, i) => ctx.fillText(line, 256, 80 + i * 40));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85 }));
  if (underside) mesh.rotation.x = Math.PI;
  mesh.position.set(x, y, z);
  g.add(mesh);
}
function pcbModel() {
  const g = new THREE.Group();
  const green = material("#176447"), gold = material("#c3a45a", 0.6), silver = material("#b9bcb9", 0.8);
  const black = material("#232425"), white = material("#e5e5d9"), trace = material("#368568");
  const red = material("#9f332b"), led = material("#d2e5e8");
  const w = PCB.width, d = PCB.depth, r = PCB.cornerR;
  const s = new THREE.Shape();
  s.moveTo(-w/2+r,-d/2); s.lineTo(w/2-r,-d/2); s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);
  s.lineTo(w/2,d/2-r); s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);
  s.lineTo(-w/2+r,d/2); s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);
  s.lineTo(-w/2,-d/2+r); s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
  const cx = PCB.xMin + w/2, cy = PCB.yMin + d/2;
  const xy = (x: number, y: number) => [x-cx,y-cy] as const;
  for (const [x,y] of PCB.screws) {
    const [a,b] = xy(x,y);
    const hole = new THREE.Path(); hole.absarc(a,b,PCB.holeD/2,0,Math.PI*2,true);
    s.holes.push(hole); ring(g,silver,PCB.holeD/2+0.45,0.22,a,b,0.12);
  }
  const boardGeo = new THREE.ExtrudeGeometry(s,{depth:PCB.thick,bevelEnabled:false,curveSegments:12});
  boardGeo.translate(0,0,-PCB.thick);
  g.add(new THREE.Mesh(boardGeo,green));

  // Eight metal-bodied rotary controls with black splined shafts.
  for (const [x,y] of KNOBS) {
    const [a,b] = xy(x,y);
    box(g,silver,11.8,11.8,4.0,a,b,2);
    cylinder(g,silver,3.6,1.4,a,b,4.7);
    cylinder(g,black,2.9,7.5,a,b,8.5);
    for (let k=0;k<12;k++) {
      const angle=k*Math.PI/6;
      const spline=box(g,black,0.65,0.65,6.8,a+2.85*Math.cos(angle),b+2.85*Math.sin(angle),8.5);
      spline.rotation.z=angle;
    }
    for (let k=-1;k<=1;k++) box(g,silver,0.9,2.6,0.4,a+k*2.3,b-6.6,0.25);
  }

  // Rear edge: actual USB-C, two TRS sockets, power slider, indicator.
  for (const x of [REAR.midiX, REAR.audioX]) {
    const [a,b]=xy(x,PCB.yMin+d-6.5);
    box(g,black,7,12,5.2,a,b,2.6);
    const socket=cylinder(g,silver,2.6,0.7,a,b+6.15,2.6);
    socket.rotation.x=0;
    const opening=cylinder(g,black,1.75,0.2,a,b+6.6,2.6);
    opening.rotation.x=0;
    for(const dx of [-2.4,2.4]) box(g,silver,1.1,2,0.3,a+dx,b-4,0.3);
  }
  {
    const [a,b]=xy(REAR.usbX,PCB.yMin+d-3.5);
    box(g,silver,8.8,7,3.1,a,b,1.55);
    box(g,black,6.6,0.25,1.8,a,b+3.55,1.55);
    box(g,white,5.5,0.4,0.35,a,b+3.72,1.55);
    const [p,q]=xy(REAR.powerX,PCB.yMin+d-2.8);
    box(g,silver,8,5.6,3,p,q,1.5);
    box(g,black,2.5,2.7,2.1,p,q+3.4,1.7);
    const [l,m]=xy(REAR.ledX,PCB.yMin+d-2);
    box(g,led,2,1.5,1,l,m,0.5);
  }

  function tactile(x:number,y:number) {
    const [a,b]=xy(x,y);
    box(g,silver,4.7,4.7,1.5,a,b,0.75);
    cylinder(g,gold,1.65,0.45,a,b,1.72);
    box(g,led,1.6,1.2,0.6,a,b-3.1,0.3);
  }
  for(let row=0;row<2;row++) for(let col=0;col<6;col++)
    tactile(OPTIONS.cx+(col-2.5)*10.3,OPTIONS.cy+(row-0.5)*10.1);
  tactile(OCT.cx-5.8,OCT.cy); tactile(OCT.cx+5.8,OCT.cy);

  // Gold interdigitated silicone key contacts and individual LEDs.
  function key(x:number,y:number) {
    const [a,b]=xy(x,y);
    box(g,gold,6.8,0.7,0.06,a,b-3.8,0.03);
    box(g,gold,6.8,0.7,0.06,a,b+3.8,0.03);
    for(let j=0;j<7;j++) {
      box(g,gold,0.38,2.4,0.06,a-3+j,b-2.3,0.04);
      box(g,gold,0.38,2.4,0.06,a-3+j,b+2.3,0.04);
    }
    box(g,led,2,2,0.65,a,b,0.35);
    box(g,red,2.6,0.9,0.7,a+3,b-5.7,0.4);
    for(const dx of [-1.5,1.5]) box(g,silver,0.7,1,0.3,a+3+dx,b-5.7,0.2);
  }
  const pitch=(KEYS.w-10)/15;
  for(let i=0;i<15;i++) key(KEYS.cx+(i-7)*pitch,KEYS.cy-8);
  for(let i=0;i<14;i++) if(![2,6,9,13].includes(i))
    key(KEYS.cx+(i-6.5)*pitch,KEYS.cy+8);

  // Controller region, memory/logic packages, LCD FPC socket and RF wire.
  for(const [x,y,w,d] of [[53,79,8,8],[68,60,12,5],[57,60,12,5],[77,71,5,5],[68,84,5,5]]) {
    const [a,b]=xy(x,y);
    box(g,black,w,d,1.4,a,b,0.7);
    for(let i=0;i<8;i++) for(const sign of [-1,1]) box(g,silver,0.48,1.4,0.22,a+(i-3.5)*w/8,b+sign*(d/2+0.5),0.2);
  }
  const [fx,fy]=xy(SCREEN.cx,SCREEN.cy-SCREEN.moduleH/2+8);
  box(g,white,9,4,1.6,fx,fy,0.8);
  box(g,black,8,0.8,0.5,fx,fy+1.8,1.65);
  for(let i=0;i<10;i++) box(g,gold,0.35,1.1,0.15,fx+(i-4.5)*0.5,fy-2.3,0.12);
  const [rx,ry]=xy(51,65);
  wire(g,red,[[rx,ry,0.8],[rx-3,ry-8,2],[rx-10,ry-18,1],[rx-13,ry-24,0.8]],0.65);
  for(let i=0;i<7;i++){
    const a=-20+i*2;
    wire(g,trace,[[a,-32,-PCB.thick-0.04],[a+8,-24,-PCB.thick-0.04],[a+24,-24,-PCB.thick-0.04],[a+35,-14,-PCB.thick-0.04]],0.14);
  }
  // Underside: battery and speaker connectors, electrolytic capacitors.
  for (const [x,y,w] of [[45,30,10],[69,42,6]]) {
    const [a,b]=xy(x,y);
    box(g,white,w,5.7,4,a,b,-PCB.thick-2);
    for(let i=0;i<(w===10?3:2);i++) box(g,silver,0.65,1.7,0.4,a+(i-1)*2,b+3,-PCB.thick-0.2);
  }
  for (const [x,y] of [[76,54],[76,61],[69,70]]) {
    const [a,b]=xy(x,y);
    const cap=cylinder(g,black,2.8,9,a,b,-PCB.thick-2.9);
    cap.rotation.set(0,0,Math.PI/2);
  }
  return g;
}
function lcdModel() {
  const g=new THREE.Group();
  const frame=material("#b8b9b7",0.45), glass=material("#141b23",0.15,0.2), dark=material("#292c32"), flex=material("#b46d27"), gold=material("#d6b45e",0.55);
  box(g,frame,SCREEN.moduleW,SCREEN.moduleH,SCREEN.thick,0,0,0);
  box(g,dark,SCREEN.glassW,SCREEN.glassH,0.3,0,0,SCREEN.thick/2+0.15);
  box(g,glass,SCREEN.lcdW,SCREEN.lcdH,0.12,0,SCREEN.moduleH/2-SCREEN.aaInsetTop-SCREEN.lcdH/2,SCREEN.thick/2+0.36);
  const y=-SCREEN.moduleH/2;
  box(g,flex,8.6,5,0.18,0,y-2.5,-0.4);
  box(g,flex,SCREEN.fpcTipW,SCREEN.fpcLen-5,0.18,0,y-5-(SCREEN.fpcLen-5)/2,-0.4);
  box(g,flex,SCREEN.fpcTipW,SCREEN.fpcTip,0.25,0,y-SCREEN.fpcLen-SCREEN.fpcTip/2,-0.4);
  for(let i=0;i<SCREEN.pins;i++) box(g,gold,0.35,SCREEN.fpcTip,0.07,(i-4.5)*0.5,y-SCREEN.fpcLen-SCREEN.fpcTip/2,-0.23);
  return g;
}
function batteryModel() {
  const g=new THREE.Group();
  const foil=material("#c3c4c2",0.6,0.42), tape=material("#d99a23",0.15,0.5), white=material("#e7e5db");
  box(g,foil,BATTERY.w-1,BATTERY.d-1,BATTERY.h-0.3,0,0,0);
  for(const side of [-1,1]) {
    box(g,tape,BATTERY.w,2.7,BATTERY.h,0,side*(BATTERY.d/2-1.35),0);
    box(g,tape,3.5,BATTERY.d,BATTERY.h,side*(BATTERY.w/2-1.75),0,0);
  }
  box(g,white,5,BATTERY.d-5,0.4,-BATTERY.w/2+3.5,0,-BATTERY.h/2);
  label(g,["DTP704060 3.7V","2000mAh 7.4Wh"],BATTERY.w-7,BATTERY.d-7,0,0,-BATTERY.h/2-0.3,true);
  const colors=["#e1b72c","#252525","#c83030"];
  for(let i=0;i<3;i++) wire(g,material(colors[i]),[[-BATTERY.w/2+2, -BATTERY.d/2+5+i,0],[-BATTERY.w/2-3,-BATTERY.d/2+4+i,0],[-BATTERY.w/2-7,-BATTERY.d/2+8+i,0],[-BATTERY.w/2-14,-BATTERY.d/2+17+i,0]]);
  box(g,white,5,5,3,-BATTERY.w/2-16,-BATTERY.d/2+19,0);
  return g;
}
function speakerModel() {
  const g=new THREE.Group();
  const metal=material("#9c9e9c",0.75), black=material("#292a2c"), copper=material("#ac7439",0.5);
  cylinder(g,metal,SPEAKER.d/2,SPEAKER.h,0,0,0);
  cylinder(g,black,SPEAKER.d/2-1.7,0.3,0,0,-SPEAKER.h/2-0.1);
  ring(g,black,SPEAKER.d/2-1.2,0.55,0,0,-SPEAKER.h/2);
  cylinder(g,metal,7,0.4,0,0,SPEAKER.h/2+0.15);
  for(const x of [-2,2]) box(g,copper,2.8,3,0.35,x,SPEAKER.d/2-2,SPEAKER.h/2+0.25);
  wire(g,material("#c83030"),[[2,12,2.4],[4,18,3],[9,24,3],[19,25,2]]);
  wire(g,black,[[-2,12,2.4],[1,18,3],[7,25,3],[19,26,2]]);
  box(g,material("#e5e5d9"),5,3.6,2.5,21,25,2);
  return g;
}
export function buildPreviewPart(kind: PreviewKind) {
  return kind==="pcb" ? pcbModel() : kind==="lcd" ? lcdModel() : kind==="battery" ? batteryModel() : speakerModel();
}
export function disposePreview(root: THREE.Object3D) {
  const materials=new Set<THREE.Material>();
  root.traverse(obj=>{
    if(obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      for(const m of Array.isArray(obj.material)?obj.material:[obj.material]) materials.add(m);
    }
  });
  for(const m of materials) {
    if(m instanceof THREE.MeshStandardMaterial) m.map?.dispose();
    m.dispose();
  }
}
export function buildPhotoInternalPreview(p:BodyParams) {
  const root=new THREE.Group();
  const {pcbTopFromBottomOuter:z}=stackHeights(p);
  const add=(kind:PreviewKind,x:number,y:number,height:number)=>{
    const pos=toOuter(x,y); const part=buildPreviewPart(kind);
    part.position.set(pos.x,pos.y,height); root.add(part);
  };
  add("pcb",PCB.xMin+PCB.width/2,PCB.yMin+PCB.depth/2,z);
  add("lcd",SCREEN.cx,SCREEN.cy,z+SCREEN.thick/2+0.2);
  add("battery",BATTERY.xMin+BATTERY.w/2,BATTERY.yMin+BATTERY.d/2,z-PCB.thick-BATTERY.h/2);
  add("speaker",SPEAKER.cx,SPEAKER.cy,p.bottom+SPEAKER.h/2);
  return root;
}

"use client";

import { useSyncExternalStore } from "react";

export type PrintPart = "A" | "B" | "C" | "G";
export type PrintColors = Record<PrintPart, string>;
export const DEFAULT_PRINT_COLORS: PrintColors = { A: "#ff6a1a", B: "#ff6a1a", C: "#3a3a3a", G: "#2c2c2c" };
export const PRINT_PART_NAMES: Record<PrintPart,string> = {A:"Top shell", B:"Bottom shell", C:"Speaker lid", G:"I/O insert"};
const KEY="fm1-print-colors";
const EVENT="fm1-print-colors-change";
const initial=JSON.stringify(DEFAULT_PRINT_COLORS);
let fallback=initial;
function snapshot() {
  try { return localStorage.getItem(KEY) ?? fallback; } catch { return fallback; }
}
function subscribe(fn:()=>void) {
  window.addEventListener(EVENT,fn); window.addEventListener("storage",fn);
  return ()=>{window.removeEventListener(EVENT,fn);window.removeEventListener("storage",fn);};
}
function write(value:PrintColors) {
  fallback=JSON.stringify(value);
  try {localStorage.setItem(KEY,fallback);} catch { /* in-memory fallback */ }
  window.dispatchEvent(new Event(EVENT));
}
export function isPrintPart(id:string):id is PrintPart {return id==="A"||id==="B"||id==="C"||id==="G";}
export function usePrintColors() {
  const raw=useSyncExternalStore(subscribe,snapshot,()=>initial);
  const colors={...DEFAULT_PRINT_COLORS};
  try {
    const value=JSON.parse(raw);
    for(const id of Object.keys(colors) as PrintPart[]) {
      if(typeof value?.[id]==="string" && /^#[0-9a-f]{6}$/i.test(value[id])) colors[id]=value[id];
    }
  } catch { /* invalid storage */ }
  return {colors, setColor:(id:PrintPart,color:string)=>write({...colors,[id]:color}), resetColors:()=>write({...DEFAULT_PRINT_COLORS})};
}

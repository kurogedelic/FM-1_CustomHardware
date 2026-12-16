"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const REPO = "https://github.com/kurogedelic/FM-1_CustomHardware";
type Appearance = "system" | "light" | "dark";

export function WorkspaceHeader({ page }: { page: "parts" | "shell" }) {
  const appearanceSelect = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    let saved: string | null = document.documentElement.dataset.appearance ?? null;
    try { saved = localStorage.getItem("fm1-appearance") ?? saved; } catch { /* storage unavailable */ }
    const value = saved === "light" || saved === "dark" ? saved : "system";
    document.documentElement.dataset.appearance = value;
    if (appearanceSelect.current) appearanceSelect.current.value = value;
  }, []);
  function changeAppearance(value: Appearance) {
    document.documentElement.dataset.appearance = value;
    try { localStorage.setItem("fm1-appearance", value); } catch { /* storage unavailable */ }
  }
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border bg-background px-3 py-2">
      <h1 className="text-sm font-semibold">FM-1 Custom Hardware</h1>
      <nav aria-label="Workspace" className="flex flex-wrap items-center gap-1">
        <Link href="/" className="tool-link" aria-current={page === "parts" ? "page" : undefined}>Parts</Link>
        <Link href="/viewer" className="tool-link" aria-current={page === "shell" ? "page" : undefined}>Shell viewer</Link>
        <a href={REPO + "/wiki"} className="tool-link">Wiki</a>
        <a href={REPO} className="tool-link">GitHub</a>
      </nav>
      <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
        Appearance
        <select className="tool-select text-foreground" ref={appearanceSelect} defaultValue="system" onChange={(e) => changeAppearance(e.target.value as Appearance)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </header>
  );
}

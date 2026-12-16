import { PARTS_TABLE } from "@/lib/parts";
import { PartsExplorer } from "@/components/parts-explorer";
import { WorkspaceHeader } from "@/components/workspace-header";

export default function Home() {
  return (
    <main className="min-h-dvh">
      <WorkspaceHeader page="parts" />
      <PartsExplorer />
      <details className="border-t border-border">
        <summary className="cursor-pointer px-3 py-3 text-sm font-medium">Parts reference</summary>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">FM-1 replacement parts and sourcing notes</caption>
            <thead className="bg-muted text-muted-foreground">
              <tr>{["ID", "Part", "Part no. / source", "Notes"].map((label) => <th key={label} scope="col" className="px-3 py-2 text-xs font-semibold">{label}</th>)}</tr>
            </thead>
            <tbody>
              {PARTS_TABLE.map((row) => (
                <tr key={row.id} className="border-t border-border align-top">
                  <td className="px-3 py-2 text-muted-foreground">{row.id}</td>
                  <th scope="row" className="px-3 py-2 font-medium">{row.name}</th>
                  <td className="px-3 py-2">{row.partNo}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </main>
  );
}

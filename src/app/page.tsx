import Link from "next/link";
import { PARTS_TABLE } from "@/lib/parts";
import { PartsExplorer } from "@/components/parts-explorer";

const REPO = "https://github.com/kurogedelic/Doppel-1";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-neutral-300 pb-5">
        <div>
          <h1 className="font-mono text-3xl font-bold tracking-tight text-neutral-900">
            Doppel-1
          </h1>
          <p className="mt-2 text-sm text-neutral-700">
            Replacement housing and repair notes for the FM-1.
          </p>
        </div>
        <nav className="flex gap-5 font-mono text-sm">
          <a className="underline underline-offset-2" href={REPO}>
            GitHub
          </a>
          <a className="underline underline-offset-2" href={`${REPO}/wiki`}>
            Wiki
          </a>
          <Link className="underline underline-offset-2" href="/viewer">
            Shell viewer
          </Link>
          <Link className="underline underline-offset-2" href="/print">
            1:1 print
          </Link>
        </nav>
      </header>

      <section className="py-6">
        <PartsExplorer />
      </section>

      <section className="pb-10">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-400 font-mono text-xs text-neutral-500">
              <th className="py-2 pr-3 font-normal">ID</th>
              <th className="py-2 pr-3 font-normal">Part</th>
              <th className="py-2 pr-3 font-normal">Part no. / source</th>
              <th className="py-2 font-normal">Notes</th>
            </tr>
          </thead>
          <tbody>
            {PARTS_TABLE.map((row) => (
              <tr key={row.id} className="border-b border-neutral-200 align-top">
                <td className="py-2 pr-3 font-mono">{row.id}</td>
                <td className="py-2 pr-3">{row.name}</td>
                <td className="py-2 pr-3 font-mono text-xs text-neutral-600">
                  {row.partNo}
                </td>
                <td className="py-2 text-neutral-600">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

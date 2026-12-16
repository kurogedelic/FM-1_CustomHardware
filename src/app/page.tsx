import Link from "next/link";
import { PARTS_TABLE } from "@/lib/parts";
import { PartsExplorer } from "@/components/parts-explorer";

const REPO = "https://github.com/kurogedelic/FM-1_CustomHardware";
const link =
  "text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900";

export default function Home() {
  return (
    <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">FM-1 Custom Hardware</h1>
          <p className="mt-2 text-neutral-600">
            Replacement housing and repair notes for the FM-1.
          </p>
        </div>
        <nav className="flex gap-5 text-sm">
          <a className={link} href={REPO}>
            GitHub
          </a>
          <a className={link} href={`${REPO}/wiki`}>
            Wiki
          </a>
          <Link className={link} href="/viewer">
            Shell viewer
          </Link>
        </nav>
      </header>

      <section>
        <PartsExplorer />
      </section>

      <section className="pt-8 pb-10">
        <div className="overflow-hidden rounded-2xl border border-[#e4e0da] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#f4f1ec] text-xs text-neutral-500">
                <th className="px-4 py-2.5 font-medium">ID</th>
                <th className="px-4 py-2.5 font-medium">Part</th>
                <th className="px-4 py-2.5 font-medium">Part no. / source</th>
                <th className="px-4 py-2.5 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {PARTS_TABLE.map((row) => (
                <tr key={row.id} className="border-t border-[#eeebe5] align-top">
                  <td className="px-4 py-2.5 text-neutral-500">{row.id}</td>
                  <td className="px-4 py-2.5">{row.name}</td>
                  <td className="px-4 py-2.5 text-neutral-600">{row.partNo}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

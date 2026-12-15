import Link from "next/link";
import { PARTS_TABLE } from "@/components/parts-diagram";
import { PartsExplorer } from "@/components/parts-explorer";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="border-b border-neutral-300 pb-6">
        <p className="font-mono text-xs tracking-wide text-neutral-500">
          CC BY-SA 4.0 · MIT · 非公式
        </p>
        <h1 className="mt-2 font-mono text-3xl font-bold tracking-tight text-neutral-900">
          Doppel-1
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-700">
          FM-1 が壊れたとき、自分たちで直せる・作り直せるようにする取り組み。
          クローン／保守／置き換え。M-VAVE 非関連。
        </p>
      </header>

      <section className="border-b border-neutral-300 py-8">
        <h2 className="font-mono text-sm font-bold text-neutral-900">CAD の正本</h2>
        <p className="mt-2 font-mono text-sm text-neutral-800">
          <code className="border border-neutral-300 bg-neutral-50 px-1.5 py-0.5">
            cad/fm1_body.scad
          </code>
        </p>
        <p className="mt-2 text-sm text-neutral-600">
          OpenSCAD Customizer で part_to_print を選んで STL を出す。ブラウザ 3D
          は確認用。
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
          <li>
            <Link className="underline underline-offset-2" href="/viewer">
              /viewer
            </Link>
            <span className="text-neutral-500"> — 3D確認</span>
          </li>
          <li>
            <Link className="underline underline-offset-2" href="/print">
              /print
            </Link>
            <span className="text-neutral-500"> — 1:1印刷</span>
          </li>
        </ul>
      </section>

      <section className="border-b border-neutral-300 py-8">
        <h2 className="font-mono text-sm font-bold text-neutral-900">
          パーツ一覧
        </h2>
        <div className="mt-6 overflow-x-auto">
          <PartsExplorer />
        </div>
        <table className="mt-8 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-400 font-mono text-xs text-neutral-500">
              <th className="py-2 pr-3 font-normal">ID</th>
              <th className="py-2 pr-3 font-normal">名前</th>
              <th className="py-2 pr-3 font-normal">出どころ</th>
              <th className="py-2 font-normal">メモ</th>
            </tr>
          </thead>
          <tbody>
            {PARTS_TABLE.map((row) => (
              <tr key={row.id} className="border-b border-neutral-200 align-top">
                <td className="py-2 pr-3 font-mono">{row.id}</td>
                <td className="py-2 pr-3">{row.name}</td>
                <td className="py-2 pr-3 font-mono text-xs text-neutral-600">
                  {row.file}
                </td>
                <td className="py-2 text-neutral-600">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className="py-8 font-mono text-xs leading-relaxed text-neutral-500">
        <p>修理可能性を優先。飾らない。同じものを再制作できる図面を残す。</p>
        <p className="mt-2">
          計測の一部はコミュニティ CC BY-SA 出典。再配布時はその条件も守ること。
        </p>
      </footer>
    </main>
  );
}

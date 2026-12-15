# Contributing

Thanks for helping keep FM-1 units repairable.

## What helps most

- Measurements (state tool, resolution, and which unit/revision)
- Teardown photos and notes
- Print results: printer, material, tolerances that worked
- Compatible part sources (LCD, LiPo, speaker) with verified dimensions
- Corrections to existing numbers

## Rules

- `cad/fm1_body.scad` is the source of truth. Keep
  `src/lib/fm1-spec.ts` in sync with it.
- Mark each number as **measured**, **community-sourced** (cite it), or
  **estimated**.
- Do not submit copyrighted firmware, schematics or other material you
  have no right to share. Original measurements and your own drawings are fine.
- Do not commit STL files or generated print output.
- Contributions are licensed under CC BY-SA 4.0 (designs, docs, data) and
  MIT (code), matching [LICENSE](./LICENSE).

## Development

```bash
npm install
npm run dev
npm run lint
```

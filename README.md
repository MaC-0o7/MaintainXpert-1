# EquipExpert

EquipExpert (MaintainXpert) is a local-first equipment maintenance management demo built with Next.js 15, React 19, TypeScript, Tailwind CSS 4, Motion, Recharts, and Tabler Icons.

## Start the app

```powershell
npm install --no-audit --no-fund
npm run dev
```

Open `http://localhost:3000`. Production checks:

```powershell
node node_modules/typescript/bin/tsc --noEmit
npm run build
```

## Demo accounts

These client-side credentials demonstrate role-based navigation. They are not real authentication or security.

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Manager | `manager` | `manager123` |
| Technician | `technician` | `tech123` |
| Operator | `operator` | `operator123` |

Data is saved to browser local storage in `equipexpert-demo-data`; sign-in is saved in `equipexpert-session`. Settings can restore the seeded dataset.

## Project structure

- `src/app`: landing, login, workspace, global theme and route error states.
- `src/components/ui`: reusable controls, overlays, tables, dates, themes, and notifications.
- `src/components/reactbits`: flat 2D border, text and loading effects.
- `src/lib/brand.ts`: single product-name and tagline source.
- `src/lib/i18n/en.ts`: English text dictionary and `t()` lookup.
- `src/lib/data.ts`: typed demo entities, permissions, seeded content, and replaceable repository interface.

## Limitations

This is a browser-only demo. Authentication is not secure, demo users are not persisted as credentials, and there is no server API or cross-device synchronization. Some reporting measures use illustrative demo assumptions; production MTBF and cost reporting require reliable, complete event and cost histories.

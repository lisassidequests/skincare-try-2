# Routine Shelf — Skincare Routine Tracker (prototype)

A clickable, mobile-first first cut of the app in the
[PRD](https://github.com/lisassidequests/what-products-am-i-using/blob/main/prd.md).
It covers every user-facing flow, but there is **no backend**: data lives in `localStorage`,
and photo recognition is **simulated**.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173. On first load the app is seeded with 14 demo products and 3 routines.
Use **Reset demo data** in the Home page footer to restore them.

To try it on your phone, run `npm run dev -- --host` and open the Network URL it prints. The phone must be on the same Wi-Fi.

## What you can click through

| Area | Routes | PRD coverage |
|---|---|---|
| Home dashboard | `/` | Stats, recent routines, quick actions (§7.1) |
| Product library | `/products` | Search with autocomplete (name/brand/active), category chips, grid/list toggle, sort (FR-01, FR-08, §7.2) |
| Product detail | `/products/:id` | Details, actives, "used in" routines, add to routine, edit, delete (FR-04/06/07) |
| Add / edit product | `/products/new`, `/products/:id/edit` | Manual entry with validation, chip input for actives, optional photo (FR-05, FR-06) |
| Scan | `/scan` | Camera, gallery and drag-drop, then a mock analysis with progress, a confidence score and low-confidence highlighting. You review and edit the result, then save or "save & add to routine". A failure path falls back to manual entry (FR-20–26, §8.4) |
| Routines list | `/routines` | Filter by AM/PM, then view, edit, duplicate or delete (§7.6, FR-15) |
| Routine builder | `/routines/new`, `/routines/:id/edit` | 4-step wizard: select products (you can add a new one inline), assign each to a step, order within a step, then review with notes (§7.4) |
| Routine details | `/routines/:id` | Step-by-step timeline with icons, actives per product/step, deduplicated actives, stats (FR-16–19) |
| Esthetician summary ("facial lady mode") | `/routines/:id/summary` | A printable one-pager that can combine several routines, with the step list, deduplicated actives, flagged potent actives and brands. Copy as text, Web Share, or print/PDF (FR-27–30) |

Tip: on the Scan page, tick **Simulate failed scan** to demo the error → manual-entry path.

## Stack

React 18, Vite 5, React Router 6, Tailwind CSS v4, lucide-react icons. State is held in React Context and persisted to `localStorage`.

## Where the backend plugs in later

- `src/context/AppContext.jsx` handles all reads and writes. Swap the `localStorage` load/save for the API calls in PRD §6.
- `src/lib/mockAnalyze.js` holds `analyzeImage()`. Replace its body with a call to `POST /api/analyze`, a serverless function that calls Claude vision. It already returns the PRD's `ProductDetail` shape: overall `confidence` and per-active confidence.
- `src/data/seed.js` holds the demo products, routines and the mock recognition catalog.

## Project layout

```
src/
  components/   UI primitives (ui.jsx), Layout, Modal, Toast, ProductForm, ImageDropzone, RoutinePicker, …
  pages/        Home, ProductLibrary, ProductDetail, ProductEditor, Scan, Routines, RoutineDetails, RoutineBuilder, RoutineSummary
  context/      AppContext (state + persistence)
  lib/          steps (categories, order, icons), routine helpers, mock analyzer
  data/         seed data
```

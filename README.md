# MitraCek

**Prototipe dasbor monitoring bisnis franchise & UMKM**

MitraCek helps franchise owners and outlet managers monitor outlet performance, revenue (omzet), transactions, operating expenses, estimated net profit, and inventory in one simple dashboard. It is a frontend-only MVP built for user testing: no backend, no login, no external APIs. All data lives in the browser's `localStorage`.

The interface is in Bahasa Indonesia because the target users are Indonesian franchise and UMKM operators. The colour palette follows the MitraCek logo (light purple `#894dfa`, dark purple `#571ca8`). Green and red are used only for status (growth or decline, healthy or low stock) so they stay easy to read at a glance.

---

## Main features

| Area | What users can do |
|---|---|
| **Dasbor** | KPI cards (omzet, transactions, operating expenses, estimated net profit, active outlets, stock alerts) with comparison against the previous period, revenue trend chart, outlet comparison, recent transactions, top-performing outlet, business growth indicator. Filter by period and outlet. |
| **Outlet** | 20 demo outlets. Search, filter by performance (Unggul, Stabil, Perlu Perhatian, Tanpa Penjualan) and status, sort, view details (KPIs, trend, top products, stock), add, edit, delete (with cascade warning). Revenue, transaction count, expenses and profit are calculated automatically, never typed in. |
| **Transaksi** | Add, edit, delete, search, filter by outlet, date range and data source, paginated history. Price and HPP auto-fill from the menu, with a live omzet, HPP and gross profit preview. Changes update every page immediately. |
| **Keuangan** | Omzet, HPP, operating expenses, estimated net profit, profit margin, monthly chart, profit and loss per outlet, expense CRUD, and a clear **Input vs Demo** breakdown. |
| **Inventori** | Product name, outlet, stock, minimum threshold, status (Aman, Menipis, Habis). Add product, edit, quick stock update (stock in, stock out, set value), low-stock alerts, search and filter. |
| **Laporan** | Revenue by outlet, profit by outlet, monthly trend, transaction summary per product, inventory overview. Export to CSV (outlet recap, product summary, transactions, inventory) and print (print-optimised layout, no PDF library needed). |
| **Role simulation** | Pemilik Bisnis (whole business), Kantor Pusat (outlet performance and stock; can't delete outlets or see Keuangan), Manajer Outlet (one selected outlet only). UI-level simulation only, **not** real security. |

**Calculation used everywhere:**

```
Laba Bersih (Net Profit) = Omzet (Revenue) - HPP (COGS) - Biaya Operasional (Operating Expenses)
Margin Laba = Laba Bersih / Omzet
```

**Performance labels (by net margin over the selected period):** Unggul ≥ 20%, Stabil 5-20%, Perlu Perhatian < 5%, Tanpa Penjualan = no sales.

**Demo vs actual data:** every record carries a source. Records you add or edit are labelled **Input**; generated records are labelled **Demo**. Tables can be filtered by source, and the Keuangan page shows how much of each number comes from each source.

---

## Files

```
index.html   App shell (sidebar, top bar, modal and toast containers)
style.css    All styling, responsive layout and print styles
script.js    Data model, demo data generator, calculations, pages, charts, CSV export
logo.png     MitraCek logo (sidebar, favicon, printed reports)
README.md    This file
```

No build step and no dependencies to install. Chart.js 4 loads from the jsDelivr CDN; if it cannot load (offline, blocked network), the app automatically draws simple SVG charts instead, so every chart still works.

---

## Run locally

Option 1, quickest: double-click `index.html` to open it in Chrome, Edge, Firefox or Safari.

Option 2, recommended (behaves exactly like GitHub Pages):

```bash
# inside the project folder
python3 -m http.server 8000
# then open http://localhost:8000
```

or `npx serve .` if you have Node.js.

---

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub, for example `mitracek`.
2. Upload `index.html`, `style.css`, `script.js`, `logo.png` and `README.md` to the repository root (Add file → Upload files → Commit).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Source: Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. Wait one to two minutes. The site will be live at `https://<your-username>.github.io/mitracek/`.

Every later commit to `main` redeploys automatically.

---

## Reset demo data

- **Reset data demo** (sidebar, bottom): deletes everything in this browser, including your inputs, and regenerates the original demo set (20 outlets, about 6 months of transactions, expenses and stock). Demo dates are generated relative to the day you reset, so the dashboard always looks current.
- **Hapus data demo** (sidebar): removes only demo records and keeps anything labelled **Input**, so testers can see their own numbers in isolation.
- Manual option: open the browser DevTools → Application → Local Storage → delete the keys `mitracek.data.v1` and `mitracek.ui.v1`, then refresh.

---

## Limitations of localStorage

- **Per browser, per device.** Data does not sync between devices, browsers or users. Another tester on another laptop starts from their own demo set.
- **Can be wiped.** Clearing browsing data, private/incognito windows, or some browser storage policies (for example Safari removing site data after a period of inactivity) will erase it. Export CSV regularly if the data matters.
- **Size cap of roughly 5 MB per site.** The demo set uses about 2 MB (shown in the sidebar). Thousands of additional transactions are fine; very large datasets are not.
- **No security.** Anyone using the browser can read or edit the data, and role switching is a UI simulation, not access control. Don't enter sensitive real business data in a public test.
- **Single-user.** Two tabs open at once will sync on change, but there is no conflict handling or multi-user collaboration.

These are intentional trade-offs for a zero-cost, zero-backend prototype. Moving to production would mean adding a backend database, authentication and real role permissions.

---

## Notes on the demo data

- Brand "Kopi Rumpun" and all outlet, manager and phone details are fictional.
- Demo transactions are **daily sales summaries per product** (2 per outlet per day), so "average revenue per transaction" is higher than a single customer receipt would be. Transactions you add can represent individual receipts or summaries.
- The set includes deliberate scenarios to test: strong outlets with growth, outlets with declining sales, loss-making outlets, one temporarily closed outlet (renovation), one inactive outlet, and roughly 30 low or empty stock items.
- CSV files use comma separators with a UTF-8 BOM, and open correctly in Google Sheets and Excel (in Excel with Indonesian regional settings, use Data → From Text/CSV and choose comma as the delimiter).

Icons are inline SVGs in the style of [Lucide](https://lucide.dev) (ISC licence). Charts use [Chart.js](https://www.chartjs.org) (MIT licence).

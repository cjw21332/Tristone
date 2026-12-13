<div align="center">

<img src="public/brand/logo-login.png" alt="Tri-Stone Construction Services" height="88" />

# Tri-Stone Construction — Admin Suite

**Admin suite + company website.** One place to run a construction business: projects and daily site progress, costs and receipts, crew and payroll, inventory and materials, and live reports. Light and dark themes, desktop and mobile.

![React](https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06b6d4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix-111111)

<img src="docs/screenshots/02-dashboard.png" alt="Dashboard with KPIs, low-stock alert, deadlines, activity and modules" width="100%" />

</div>

## Company website

The public portfolio and inquiry site lives in [`website/`](website/). It shows the company's work and services, and its contact form saves inquiries to a Flask/MongoDB API.

<img src="docs/screenshots/website/01-home-hero.jpg" alt="Company website hero: We build and renovate homes" width="100%" />

<table>
<tr>
<td width="50%"><img src="docs/screenshots/website/02-our-work.jpg" alt="Featured project: Sunrise Residence" /><br/><sub><b>Featured project</b>: Sunrise Residence</sub></td>
<td width="50%"><img src="docs/screenshots/website/03-more-projects.jpg" alt="Project gallery" /><br/><sub><b>Gallery</b>: hover to focus (Aceternity Focus Cards), click to enlarge</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/website/06-lightbox.jpg" alt="Project lightbox" /><br/><sub><b>Lightbox</b>: keyboard arrows, Esc to close</sub></td>
<td width="50%"><img src="docs/screenshots/website/04-services.jpg" alt="Services" /><br/><sub><b>Services</b>: each one pre-fills the inquiry form</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/website/05-contact.jpg" alt="Inquiry form" /><br/><sub><b>Inquiry form</b></sub></td>
<td width="50%"><img src="docs/screenshots/website/07-contact-validation.jpg" alt="Inline validation" /><br/><sub><b>Validation</b>: inline errors, focus moves to the first problem</sub></td>
</tr>
</table>

<table>
<tr>
<td width="25%"><img src="docs/screenshots/website/08-mobile-home.jpg" alt="Mobile home" /></td>
<td width="25%"><img src="docs/screenshots/website/09-mobile-menu.jpg" alt="Mobile menu" /></td>
<td width="25%"><img src="docs/screenshots/website/10-mobile-work.jpg" alt="Mobile work" /></td>
<td width="25%"><img src="docs/screenshots/website/11-mobile-contact.jpg" alt="Mobile contact" /></td>
</tr>
</table>

<details><summary>Full page</summary>

<img src="docs/screenshots/website/00-full-page.jpg" alt="Company website, full page" width="100%" />

</details>

Run it: `cd website && npm install && npm run dev -- --port 5174`. See [`website/README.md`](website/README.md) for the backend and pre-launch checklist.

## Admin suite highlights

| | |
|---|---|
| 📊 **Live dashboard** | Ongoing and overdue projects, this month's spend, open payroll, low-stock alerts, upcoming deadlines and recent activity |
| 🏗️ **Projects** | Budgets, timelines, daily progress logs with site photos, and per-project costs, crew, materials and files |
| 🧾 **Costs & receipts** | Every expense tied to a project and category, searchable, sortable, filterable |
| 👷 **Employees & payroll** | Site assignments, days worked, close a pay period, printable payslips and run history |
| 📦 **Inventory** | Stock levels, reorder alerts, "use on project" / restock with a movement history |
| 📈 **Reports** | Budget vs. actual, costs by project and category, CSV export, print-ready |
| ⚙️ **Settings** | Company name, currency, light / dark / system theme, password and security question, backup and restore |
| 🔐 **Access** | Admin login, password reset by one-time code or security question |

## Tour

### Projects

<img src="docs/screenshots/03-projects.png" alt="Project portfolio with status filter, search and timeline bars" width="100%" />

<table>
<tr>
<td width="50%"><img src="docs/screenshots/04-project-detail.png" alt="Project detail with timeline and budget" /><br/><sub><b>Project detail</b> — days since start, deadline, budget used, progress log</sub></td>
<td width="50%"><img src="docs/screenshots/05-project-costs-tab.png" alt="Project costs tab" /><br/><sub><b>Costs tab</b> — every receipt for the site, totals by category</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/13-add-project-dialog.png" alt="Add project dialog with validation" /><br/><sub><b>Add a project</b> — inline validation, date pickers, optional budget</sub></td>
</tr>
</table>

### Money and people

<table>
<tr>
<td width="50%"><img src="docs/screenshots/06-costs.png" alt="Costs and receipts" /><br/><sub><b>Costs & Receipts</b></sub></td>
<td width="50%"><img src="docs/screenshots/07-employees.png" alt="Employees" /><br/><sub><b>Employees</b> — site assignment, rates, days, gross pay</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/08-payroll.png" alt="Payroll" /><br/><sub><b>Payroll</b> — enter days, close the period, see history</sub></td>
<td width="50%"><img src="docs/screenshots/09-payslips.png" alt="Payslips" /><br/><sub><b>Payslips</b> — print or save as PDF</sub></td>
</tr>
</table>

### Materials, reports and settings

<table>
<tr>
<td width="50%"><img src="docs/screenshots/10-inventory.png" alt="Inventory" /><br/><sub><b>Inventory</b> — low-stock flags, use / restock, movement history</sub></td>
<td width="50%"><img src="docs/screenshots/11-reports.png" alt="Reports" /><br/><sub><b>Reports</b> — budget vs. actual, spend breakdowns</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/12-settings.png" alt="Settings" /><br/><sub><b>Settings</b> — company, currency, theme, security, backup / restore / reset</sub></td>
</tr>
</table>

### Dark mode

<table>
<tr>
<td width="50%"><img src="docs/screenshots/14-dashboard-dark.png" alt="Dashboard in dark mode" /></td>
<td width="50%"><img src="docs/screenshots/15-project-dark.png" alt="Project in dark mode" /></td>
</tr>
</table>

### Sign-in and mobile

<table>
<tr>
<td width="46%"><img src="docs/screenshots/01-login.png" alt="Login" /><br/><sub><b>Login</b></sub></td>
<td width="18%"><img src="docs/screenshots/16-mobile-dashboard.png" alt="Mobile dashboard" /><br/><sub><b>Mobile</b></sub></td>
<td width="18%"><img src="docs/screenshots/17-mobile-menu.png" alt="Mobile navigation drawer" /><br/><sub><b>Menu</b></sub></td>
<td width="18%"><img src="docs/screenshots/18-mobile-otp.png" alt="One-time code screen" /><br/><sub><b>One-time code</b></sub></td>
</tr>
</table>

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

Demo login: **`admin` / `Tristone@2025`** · security-question answer: `manila`.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Typecheck + lint + production build |
| `npm test` | Date-helper self-check |
| `npm run build` / `npm run preview` | Build and serve the production bundle |

## How data is stored

Everything is saved in the browser's `localStorage` (`tristone:*` keys), so the app works with no server or setup. Use **Settings → Download backup** regularly; **Restore** and **Reset to demo data** are there too. Login is a client-side demo gate, **not** real security. Uploads are capped at 1 MB per file because browsers allow about 5 MB in total.

## Tech

- **React 18 + TypeScript + Vite**, React Router
- **Tailwind CSS 3** with theme tokens for light and dark mode
- **[shadcn/ui](https://ui.shadcn.com)** (Radix primitives): dialogs, alert dialogs, tables, tabs, sheet, dropdown, tooltip, progress
- **[Bencho](https://bencho.dev)** one-time-code input and toast stack; **[transitions.dev](https://transitions.dev)** error shake
- lucide icons, framer-motion

```
public/brand, public/icons      logos and module icons
docs/screenshots                images used in this README
src/lib                         store (localStorage), models + seeds, auth, dates, toasts, theme, image compression
src/components/layout           AppShell (sidebar + top bar), AuthLayout, RequireAuth, ErrorBoundary
src/components/ui               shadcn/ primitives, Modal, Field, Tabs, ConfirmDialog, StatCard, EmptyState, IconAction, bencho/
src/components/records          RecordsPage: shared list/add/edit/delete screen (costs, employees, inventory)
src/components/portfolio        project / entry / folder dialogs, FilesPanel, ProjectPanels (costs, crew, materials)
src/components/inventory        StockDialog (use / restock)
src/pages                       one file per route; portfolio/ for project screens
```

## Roadmap to production

1. **Backend + real auth**: move `src/lib/store.ts` and `src/lib/auth.ts` to Supabase (Postgres, Supabase Auth, row-level security). The data hooks keep their API.
2. **Email delivery** for one-time codes instead of the on-screen demo code.
3. **Users & roles**: admin, site supervisor, accountant.
4. **File storage** for photos and documents (Supabase Storage / S3), lifting the 1 MB cap.
5. **Tests & CI**: Vitest + Playwright for login, project, payroll and backup flows; `npm run check` in CI.
6. **Payroll compliance**: deductions, taxes and government contributions for the company's country.

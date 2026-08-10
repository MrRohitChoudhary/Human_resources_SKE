# Shree Krushn Enterprises — Attendance & Salary App

A focused, responsive web app for one company: manage employees, mark attendance, track salary. Owner has full control; employees can only view their own records.

## Branding

- Uploaded logo used in login, navbar, dashboard and footer
- Company name: Shree Krushn Enterprises
- Contact: 7721803390 / 7756803390 (no email)
- Palette: white base, deep navy blue, gold accent; rounded cards, clean tables, modern icons
- Logo also becomes the browser favicon

## Screens

**Login** — logo, company name, email + password sign-in. Owner lands on dashboard, employee lands on their own view.

**Owner dashboard** — five stat cards: total employees, present today, absent today, salary paid this month, total pending salary. Quick buttons: Add Employee, Attendance, Salary, Reports.

**Employees** — table with search by name, phone or designation. Add / edit / delete. Fields: name, phone, email, designation, date of joining, monthly salary, daily salary. When adding an employee the owner also sets their login password, so the employee can sign in immediately.

**Attendance** — monthly calendar grid. Pick a month, mark each employee/day as Present, Absent, Half Day or Leave, with optional remarks. Existing marks can be edited. Full history browsable by month.

**Salary** — one record per employee per month: monthly salary, advance, salary paid, and pending calculated automatically as monthly salary − advance − salary paid. Editable at any time; a "Mark Paid" action fills paid to full.

**Reports** — monthly attendance, salary summary, pending salary list, employee-wise report. Each exportable to Excel and printable.

**Employee view** — read-only: my attendance calendar, my monthly salary, paid, and pending. Nothing else.

## Access rules

- Owner: full read/write on everything
- Employee: can read only rows belonging to them, and cannot write anything anywhere
- Enforced in the database itself, not just hidden in the UI, so it holds even if someone calls the API directly

## Technical notes

- Frontend: the project's existing React + TanStack Start stack with Tailwind (this is the HTML/CSS/JS the app compiles to); responsive down to mobile widths
- Backend: your own Supabase project. I'll request the project URL, publishable key and secret key through the secure secret form — do not paste keys into chat
- Tables (only these four):
  - `employees` — name, phone, email, designation, joining date, monthly_salary, daily_salary, linked auth user id
  - `attendance` — employee_id, date, status enum (present/absent/half_day/leave), remarks; unique per employee+date
  - `salary` — employee_id, month, monthly_salary, advance, paid; pending computed
  - `user_roles` — user_id + role (owner/employee), the `users` role table; roles kept separate from profile data to prevent privilege escalation
- Row Level Security policies on every table plus explicit grants; a `has_role()` security-definer function drives owner checks
- Employee account creation runs through a server function using the service key (owner-only), so the owner can create logins without leaving the app
- Excel export via a small client-side XLSX writer; print via a print-optimised stylesheet
- Code organised by feature (employees / attendance / salary / reports) so QR attendance, GPS, WhatsApp alerts, leave and payroll can be added later without rework

## Deliverables alongside the app

- SQL migration scripts for schema, grants, RLS and roles
- `README` section covering deployment (Vercel/Netlify + Supabase env vars) and how the owner opens the app on laptop and phone — browser only, no install

## First-run

The first owner account: I'll set up a one-time owner bootstrap so you sign up once and get the owner role, then create employees from inside the app.

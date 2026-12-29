# The Learning Collegiate — Full-Stack Website, Admissions, Student Portal & Admin Dashboard

Full-stack MERN application (`React + Vite + Tailwind CSS`, `Node.js + Express.js + Mongoose + MongoDB`) implementing the specifications in `PRD.md`, `TRD.md`, `design.md`, and `agent.md`.

## Project Struscture

- `client/` — React + Vite frontend (Public website, Admissions Assistant, Student Portal, Admin Panel)
- `server/` — Express.js REST API, Mongoose models, security middleware, Admissions Support Assistant service, and tests
- `PRD.md`, `TRD.md`, `design.md`, `agent.md` — Project specifications

## Quick Start

1. Configure `server/.env` from `server/.env.example`.
   - If `MONGODB_URI` is left blank in development, the server automatically starts a local in-memory MongoDB instance and seeds initial courses, announcements, events, content pages, and demo accounts.
   - To use a persistent MongoDB instance, set `MONGODB_URI=mongodb://...`.
2. Start the backend API (`http://localhost:5000`):
   ```bash
   npm --prefix server run dev
   ```
3. Start the frontend dev server (`http://localhost:5173`):
   ```bash
   npm --prefix client run dev
   ```

## Seeded Development Accounts

- **Super Admin:** `superadmin@learningcollegiate.edu.pk` / `SuperAdmin#2026!`
- **Admin:** `admin@learningcollegiate.edu.pk` / `Admin#2026!`
- **Teacher:** `teacher@learningcollegiate.edu.pk` / `Teacher#2026!`
- **Student 1 (Agentic AI + Classes 11–12 CS):** `student@learningcollegiate.edu.pk` / `Student#2026!`
- **Student 2 (CIT):** `student2@learningcollegiate.edu.pk` / `Student2#2026!`

## Running Tests & Production Build

```bash
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```


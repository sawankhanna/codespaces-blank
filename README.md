# Project Management App MVP

A full-stack SDLC project management application built as an MVP for tracking project planning, requirements, and methodology-driven workflows.

**Updated:** May 26, 2026

## What it includes
- Project creation with methodology selection (Waterfall, Agile, Hybrid)
- Project list with editable project configuration
- Delete projects with related cleanup
- Requirements, design, task, test case, deployment, and maintenance sections wired to the selected project
- Responsive planning UI with improved project list presentation
- Backend API built with Node.js, Express, and SQLite

## Architecture
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: SQLite for lightweight local persistence

## Run locally

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend is configured to proxy `/api` requests to `http://localhost:4000` in `frontend/vite.config.js`.

## Notes
- Project CRUD now supports create, update, and delete operations.
- Project detail sections refresh automatically when a project is selected.
- The project creation/edit modal includes smarter focus behavior and improved UX.
- The planning section UI has been refined for consistent card layout and alignment.

## Future improvements
- Add authentication and role-based access control
- Improve team collaboration workflows and permissions
- Add persistent user accounts and project assignments
- Add richer reporting and timeline views
- Implement a production-ready deployment setup

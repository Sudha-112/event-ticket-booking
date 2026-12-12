# Event Ticket Booking System
Users register, search events, book and cancel tickets. Admins manage events and seats.
Backend: Node, Express, SQLite, JWT. Frontend: React, Tailwind, Vite.

## Setup (Node 22.13 or newer)
Terminal 1:

    cd backend
    npm install
    cp .env.example .env      (Windows: copy .env.example .env)
    npm start

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. The admin login is set in `backend/.env`.

## Tests
`cd backend && npm test`. Report: [TEST_REPORT.txt](TEST_REPORT.txt)

## Screenshots
_To be added in `screenshots/`._

## My AI Usage
- Tool: Claude.
- Use: Claude generated the backend tests, backend code, React frontend and this README draft from the assessment brief.
- My reflection: _to be written by me_

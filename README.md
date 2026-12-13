# Event Ticket Booking System
Users register, search events, book and cancel tickets. Admins manage events and seats.
Backend: Node, Express, SQLite, JWT. Frontend: React, Tailwind, Vite.

## Setup (Node 22.13 or newer)
Terminal 1:

    cd backend
    npm install
    cp .env.example .env      (Windows Command Prompt: copy .env.example .env)
    npm start

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. The admin login is set in `backend/.env`.

## Tests
`cd backend && npm test`. Report: [TEST_REPORT.txt](TEST_REPORT.txt)

## Screenshots
![Events page](screenshots/events.png)
![My Bookings](screenshots/bookings.png)

## My AI Usage
- Tool: Claude.
- Use: Claude generated the backend tests, backend code, React frontend and the README draft from the assessment brief.
- My reflection: AI helped me build this project quickly. I set it up and ran it on my laptop, added an event, booked tickets and checked the sold-out state. I still need to study Node.js, Express and the test cases in more detail.

## Known limitation
An admin can delete an event that has confirmed bookings.
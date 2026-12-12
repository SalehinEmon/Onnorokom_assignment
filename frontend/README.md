# Student Fee & Due Ledger — Angular UI (`StudentCourseUI`)

Bilingual (English + Bangla) Angular 22 frontend for the **Student Fee & Due Ledger** system, built against the `StudentCourseAPI` OpenAPI 3.0.4 specification.

## Features Implemented
- **Global Branch Selector (`সক্রিয় শাখা`)**: Persistent top-bar branch dropdown without login, persisted in `localStorage`.
- **Setup (Admin) (`/setup`)**: Create branches (`POST /branches`), create programs with new or existing courses (`POST /programs`), and update course fees (`PATCH /courses/{courseId}`).
- **Admission (`/admission`)**: Admit a student (`POST /students`) with branch, program, and multi-select courses, then inspect the persisted course-wise fee breakdown.
- **Student List (`/students`)**: Search by student name, phone, or email, filter by active branch or due balance, and open full ledgers.
- **Student Details (`/students/:studentId`)**: Course-wise fee breakdown, **Receive Payment (`টাকা নিন`)** with over-due & double-click guards (`POST /students/{studentId}/payments`), and **Reverse (`রিভার্স`)** with confirmation & reason prompt (`POST /payments/{paymentId}/reversal`).
- **Daily Collection (`/collections`)**: Branch & date (`Asia/Dhaka`, UTC+6) cash reconciliation (`GET /branches/{branchId}/collections?date=YYYY-MM-DD`).
- **Bonus — Branch Due Report (`/due-report`)**: Program-wise due aggregation per branch with expandable student lists.

## Prerequisites
- Node.js 24+ and npm 11+
- Running `StudentCourseAPI` instance (default `http://localhost:5059`)

## Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure backend URL if needed:
   - **Recommended for local dev (avoids CORS):** Edit `proxy.conf.json` target (currently `http://localhost:5059`) and keep `public/env.js` as `API_URL: '/api'`.
   - **Direct URL / Production:** Edit `public/env.js` and set `window.__env.API_URL = 'http://localhost:8080'` (or your deployed API URL) without rebuilding.
3. Start the dev server:
   ```bash
   npm start
   ```
   Open `http://localhost:4200`.

## Running Tests & Build
- Run unit tests:
  ```bash
  npm test -- --watch=false
  ```
- Production build:
  ```bash
  npm run build
  ```

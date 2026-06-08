# College Club Management System

A complete college club management portal built with Node.js, Express, MongoDB, Mongoose, and vanilla HTML/CSS/JavaScript.

## Features
- Student and coordinator roles
- User registration and login
- Club listing and details
- Join request workflow with approval
- Event management and registration
- Attendance tracking
- Announcements, reports, feedback, suggestions
- Project showcase module
- Responsive UI with dashboard layouts

## Setup
1. Copy `.env.example` to `.env`.
2. Install dependencies:

```bash
npm install
```

3. Start MongoDB and run the app:

```bash
npm start
```

4. Open the browser at `http://localhost:4000`

## Project Structure
- `app.js` — Express server entry point
- `models/` — Mongoose schemas
- `routes/` — API endpoints
- `controllers/` — Request handlers
- `middleware/` — Authentication and role guard
- `public/` — Static frontend pages, CSS, and JavaScript
- `uploads/` — Uploaded images

# CourseHub Client

Next.js frontend for CourseHub, a course enrollment app with Student, Instructor and Admin roles.

## Features
- Course listing with search, filter, sort and pagination
- Course details, enrollment, payment and reviews
- A separate dashboard menu and data for each role
- Private routes that return you to the intended page after login
- Responsive layout with loading, empty and error states

## Live links
- App: TODO
- API repo (problem statement, test logins, design decision): TODO

## Authentication
The server stores the JWT in an `httpOnly` cookie. This app forwards `/api/*` to the server
(see `next.config.mjs`), so the cookie is first-party and JavaScript never touches the token.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

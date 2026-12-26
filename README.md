# Rankly

A ranked-list voting website. Users create lists, add items, and vote. Items are sorted by votes, and vote changes show up live for everyone viewing the list.

## Live demo

- App: https://rankly-pi.vercel.app/
- API: https://rankly-backend-bix6.onrender.com/health

The backend runs on a free plan, so the first request after a quiet period can take about a minute to wake up.

## Features

- Signup and login with JWT
- Create lists and add items
- Vote and unvote (one vote per user per item)
- Items are ranked by vote count
- Live updates with Socket.io

## Stack

- Backend: Node.js, Express, TypeScript, Prisma, PostgreSQL (Neon), JWT, Zod, Socket.io
- Frontend: React, Vite, TypeScript, Tailwind CSS, React Router

## Project structure

```
rankly/
  backend/    Express API, Prisma, Socket.io
  frontend/   React app
```

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

```
PORT=3000
DATABASE_URL="your Neon connection string"
JWT_SECRET="a long random string"
```

Then:

```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app opens at http://localhost:5173 and expects the backend at http://localhost:3000.

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /health | No | Server check |
| POST | /auth/signup | No | Create account |
| POST | /auth/login | No | Login, returns JWT |
| GET | /auth/me | Yes | Current user |
| POST | /lists | Yes | Create a list |
| GET | /lists | No | All lists |
| GET | /lists/:id | No | One list, items sorted by votes |
| GET | /lists/:id/my-votes | Yes | Item ids you voted on in this list |
| POST | /lists/:id/items | Yes | Add an item |
| POST | /items/:id/vote | Yes | Vote on an item |
| DELETE | /items/:id/vote | Yes | Remove your vote |

Send the token as `Authorization: Bearer <token>`.

## Live updates (Socket.io)

Connect to the server, then `emit("join-list", listId)`. Listen for the `list-updated` event, which sends the list's items sorted by votes.
# Rankly

A ranked-list voting website backend. Users create lists, add items, and vote. Items are sorted by votes, and vote changes are pushed live with Socket.io.

## Stack

Node.js, Express, TypeScript, Prisma, PostgreSQL (Neon), JWT, Zod, Socket.io

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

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
| POST | /lists/:id/items | Yes | Add an item |
| POST | /items/:id/vote | Yes | Vote on an item |
| DELETE | /items/:id/vote | Yes | Remove your vote |

Send the token as `Authorization: Bearer <token>`.

## Live updates (Socket.io)

Connect to the server, then `emit("join-list", listId)`. Listen for the `list-updated` event, which sends the list's items sorted by votes.
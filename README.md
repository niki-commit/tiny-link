# TinyLink — Full Stack Web App

## Overview

A small web app similar to bit.ly, where users can shorten URLs, view click statistics and manage links.

Backend implements:

- POST /api/links (409 if code exists)
- GET /api/links (List all links)
- GET /api/links/:code (Stats for one code)
- DELETE /api/links/:code (Deletes a link)
- GET /:code (302 redirect or 404)
- GET /api/healthz (Gives system health)

DB: Postgres + Prisma(ORM). Two tables: links and clicks. Click rows store device/browser/os. Links store aggregated clicks.

## Quick start (local)

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `NEXT_PUBLIC_BASE_URL`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate prisma client and migrate database to DB:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Then, run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

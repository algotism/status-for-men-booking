# Status For Men Barbershop Booking App

A premium, SEO-friendly barber booking application built to replace Booksy.

## Features

- ✅ **SEO Optimized** — Full Schema.org local business markup, meta tags, semantic HTML
- ✅ **Clientele Privacy** — Clients book ONLY with you, not shown to other barbers
- ✅ **No App Download** — Works in any browser, mobile-first design
- ✅ **No Ads** — Never push paid promotions to your clients
- ✅ **No Processing Fees** — Direct booking, no middleman
- ✅ **Dark Theme UI** — Clean, modern, fast

## Services

| Service | Price | Duration |
|---------|-------|----------|
| Men's Haircut | $40 | 35 min |
| Men's Haircut (Long) | $45 | 45 min |
| Skin Fade | $45 | 45 min |
| Haircut + Beard | $64 | 60 min |
| Beard Only | $30 | 30 min |
| Hot Towel Shave | $40 | 30 min |
| Full Shave + Beard | $70 | 60 min |
| Kids/Middle School | $35 | 40 min |
| High School Cut | $40 | 45 min |
| High School Fade | $30 | 30 min |

## Tech Stack

- Node.js + Express
- Vanilla HTML/CSS/JS (no framework bloat)
- SQLite (in-memory for demo, swap for PostgreSQL in production)

## Quick Start

```bash
npm install
node server.js
# Visit http://localhost:3000
```

## Deploy to Render

1. Push code to GitHub
2. Create new Web Service on [Render](https://render.com)
3. Build command: `npm install`
4. Start command: `node server.js`
5. Free tier available

## Environment

- `PORT` — Server port (default: 3000)

## API Endpoints

- `GET /api/services` — List all services
- `GET /api/barbers` — List barbers
- `GET /api/slots/:date` — Get available time slots
- `POST /api/bookings` — Create booking
- `GET /api/bookings/:id` — Get booking details
- `DELETE /api/bookings/:id` — Cancel booking
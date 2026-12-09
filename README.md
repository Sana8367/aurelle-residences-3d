# AURELLE — Interactive 3D Luxury Residences

An interactive 3D pre-sale web experience for **AURELLE**, a waterfront luxury residential development featuring two sculpted bronze-and-travertine towers above a landscaped podium. Visitors can explore the building in 3D across Day, Sunset, and Night lighting, pick floors directly on the 3D facade or level rail, inspect floor plates and individual apartment floor plans, take a 360° panoramic room tour, and book a private viewing with real SMTP email delivery and visitor confirmation.

---

## Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **3D & 360° Rendering**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Icons**: `lucide-react`
- **Backend**: Bun runtime + Elysia web framework (`@elysiajs/cors`)
- **Email Transport**: Nodemailer over SMTP (Gmail App Password or any standard SMTP provider)

---

## Architecture

```text
aurelle/
├── frontend/               # Next.js 15 (App Router) + Three.js / React Three Fiber
│   ├── public/panoramas/   # 360° equirectangular interior panoramas
│   └── src/
│       ├── app/            # Layout, global styles, main interactive state machine
│       ├── components/     # 3D towers, FloorPicker, FloorView, FloorPlan SVG, 360° Tour, Booking
│       └── data/           # Floor levels, apartments, room plans, and 360° tour metadata
└── backend/                # Bun + Elysia REST API with Nodemailer SMTP
    ├── Dockerfile          # Container image for Render / Railway / Fly.io
    └── src/
        ├── email.ts        # SMTP transport + HTML sales notification & visitor confirmation
        ├── index.ts        # Elysia server (/health, /api/contact), validation, CORS, rate limit
        └── index.test.ts   # Bun unit & local SMTP socket integration tests
```

---

## Features

1. **Full-Screen 3D Hero**: Orbitable dual-tower waterfront model (`West Tower` 12 levels, `East Tower` 16 levels, landscaped podium, reflection pools, harbor water) with `AURELLE` branding, tagline, top navigation (`About`, `360° Tour`, `Contact`), and `Book a viewing` CTA.
2. **Day / Sunset / Night Switch**: Real-time GLSL sky dome shader, directional sun/moon lighting, shadow angles, and interior architectural glow.
3. **Interactive Floor Picker**: Hover or click any floor directly on the 3D towers or pick from the side level rail / mobile level pills (`Level 03`–`Level 16`). Selected floors illuminate in champagne gold with level metadata and a `View floor plan` button.
4. **3D Floor View**: Smooth camera glide to an overhead cutaway of the chosen level showing color-coded 3D apartment volumes alongside an interactive unit grid. Hovering (desktop) or tapping (mobile) any unit displays its card (`type`, `area`, `bedrooms`, `bathrooms`, `balconies`, `availability`, `price`).
5. **Detailed Apartment Floor Plans**: Interactive architectural SVG blueprint with room labels, dimensions, square footage, compass/scale bar, key specifications, `Book a viewing` CTA, and direct `360°` room jump badges.
6. **360° Room Tour**: Interactive Three.js equirectangular sphere viewer with mouse/touch drag, scroll/button zoom, clickable room hotspots, seamless edge-feathering, and tabs for **Living + Kitchen**, **Primary Bedroom**, and **Sky Terrace**.
7. **Book a Viewing & Automated Confirmation Email**: Contact form (`name`, `email`, `phone`, `preferredDate`, `message`, plus preserved selected residence context) backed by **Bun + Elysia** dispatching real emails over **SMTP** (including an automatic confirmation email to the visitor).

---

## API Endpoints

### `GET /health`
Returns service health and whether SMTP environment variables are configured.

```json
{
  "status": "ok",
  "service": "aurelle-backend",
  "smtpConfigured": true,
  "timestamp": "2026-12-09T08:00:00.000Z"
}
```

### `POST /api/contact`
Validates and dispatches a private viewing request to `SALES_EMAIL` and (when `SEND_CONFIRMATION_EMAIL=true`) sends an automated confirmation email to the visitor.

**Request body (`application/json`):**
- `name` (`string`, required, 2–120 chars)
- `email` (`string`, required, valid email)
- `phone` (`string`, required, valid phone with 6–18 digits)
- `preferredDate` (`string`, required, `YYYY-MM-DD`)
- `message` (`string`, optional, max 2000 chars)
- `residence` (`string`, optional, pre-filled from selected tower/floor/apartment)
- `website` (`string`, optional honeypot field; must be empty)

**Responses:**
- `200 OK`: `{ "success": true, "message": "...", "confirmationSent": true }`
- `400 Bad Request` / `422 Unprocessable Entity`: validation failure
- `429 Too Many Requests`: per-IP rate limit exceeded (8 requests/minute)
- `502 Bad Gateway`: SMTP transport error
- `503 Service Unavailable`: `SMTP_USER` / `SMTP_PASS` not configured on the server

---

## Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v20+
- [Bun](https://bun.sh/) v1.2+

### 1. Backend Installation & SMTP Setup (`Bun + Elysia`)

```bash
cd backend
bun install
cp .env.example .env
```

#### Gmail App Password Setup
1. Open your Google Account → **Security**.
2. Enable **2-Step Verification** if not already active.
3. Open **App passwords**, create one for `Mail` / `Aurelle Backend`, and copy the 16-character password.
4. Put your credentials in `backend/.env` (never commit `.env`):

```env
PORT=4000
CORS_ORIGIN=http://localhost:3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
SALES_EMAIL=your-email@gmail.com
FROM_NAME=Aurelle Private Gallery
SEND_CONFIRMATION_EMAIL=true
```

Start the backend in development:
```bash
bun run dev
```

Run backend typecheck and tests:
```bash
bun check
bun test
```

### 2. Frontend Installation (`Next.js`)

```bash
cd frontend
npm install
cp .env.example .env.local
```

Ensure `frontend/.env.local` points to your backend:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the frontend in development:
```bash
npm run dev
```

Run frontend typecheck and production build:
```bash
npx tsc --noEmit
npm run build
```

Open `http://localhost:3000`.

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No | Listening port (defaults to `4000`) |
| `CORS_ORIGIN` | Yes (prod) | Comma-separated allowed frontend origins (e.g. `https://aurelle.vercel.app`) |
| `SMTP_HOST` | Yes | SMTP server hostname (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | Yes | SMTP port (`465` for SSL, `587` for STARTTLS) |
| `SMTP_SECURE` | No | `"true"` for port 465 SSL, `"false"` for 587 STARTTLS |
| `SMTP_USER` | Yes | SMTP account email address |
| `SMTP_PASS` | Yes | SMTP app password (stored in env vars only; never committed) |
| `SALES_EMAIL` | No | Destination inbox for viewing requests (defaults to `SMTP_USER`) |
| `FROM_NAME` | No | Display name on outgoing emails (defaults to `Aurelle Private Gallery`) |
| `SEND_CONFIRMATION_EMAIL` | No | Set `"false"` to disable automatic visitor confirmation emails (defaults to `"true"`) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Elysia backend (no trailing slash) |

---

## Deployment

### Backend (Render / Railway / Fly.io)
A `backend/Dockerfile` is included (`oven/bun:1.2-alpine`).
1. Create a new Web Service pointing to the `backend/` root directory (Docker or Bun native runtime).
2. Set all required `SMTP_*`, `SALES_EMAIL`, and `CORS_ORIGIN` environment variables in your host dashboard.
3. Verify `GET https://<your-backend-domain>/health` returns `"smtpConfigured": true`.

### Frontend (Vercel)
1. Import the repository into Vercel and set the **Root Directory** to `frontend`.
2. Add environment variable `NEXT_PUBLIC_API_URL=https://<your-backend-domain>`.
3. Deploy — Vercel automatically builds Next.js App Router.

---

## Asset Sources & Licences

| Asset | Source | Licence / Usage Terms |
| :--- | :--- | :--- |
| **3D Towers, Podium, Landscape & Water** | Procedurally constructed in code (`frontend/src/components/BuildingScene.tsx`) using Three.js / React Three Fiber primitives, PBR materials, `<Lightformer>` reflections, and custom GLSL sky shaders | Project source code (MIT / bespoke) |
| **360° Interior Panoramas** (`living-kitchen.jpg`, `primary-bedroom.jpg`, `terrace-lounge.jpg`) | Bespoke AI-generated equirectangular architectural renders stored in `frontend/public/panoramas/`, edge-feathered in browser `<canvas>` (`PanoramaTourModal.tsx`) | Generated specifically for this project; no external third-party copyright or attribution restrictions |
| **UI Icons** | [Lucide React](https://lucide.dev/) (`lucide-react`) | ISC Licence |
| **Typography** | Local CSS font stacks (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono` with system fallbacks) in `frontend/src/app/globals.css` | No external font CDN requests required at build or runtime |

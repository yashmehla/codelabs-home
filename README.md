# CodeLABS — Official Platform & Credential System

Full-stack web platform for **CodeLABS**, the official Technical & Computing Club of the CSE Department at **JMIT Radaur** ([thecodelabs.org](https://thecodelabs.org)).

---

## What It Does

- **Public Credential Verification (`/verify`):** Verifies certificates by Certificate ID (with flexible prefix/hyphen matching) or Roll Number, renders pixel-aligned A4 PDFs, and supports one-click **Add to LinkedIn** prefill.
- **Serverless PDF Engine & Email Delivery (`server/utils/certificatePdf.js`, `certificateEmail.js`):**
  - Generates 1:1 A4 PDFs using `pdf-lib`, `@pdf-lib/fontkit` (embedded Gelasio, Inter, and JetBrains Mono TTFs), and `qrcode` overlays, exposed via `/api/certificates/file`.
  - Dispatches certificate issuance emails with PDF attachments via **Resend** (single and batch).
- **Events with IST Auto-Status Sync (`server/utils/eventStatus.js`):** Automatically transitions events in IST (`UPCOMING` / `REGISTRATION OPEN` → `ONGOING` → `COMPLETED`) while preserving `POSTPONED` and `TBA` states.
- **Newsroom & Articles:** Full-image article cards with custom tags, markdown/rich metadata, and admin publishing controls.
- **Member Roster & Media Migration:** Team directory backed by MongoDB and ImageKit with one-click external-to-ImageKit media migration.
- **RBAC Admin Dashboard:** Multi-user accounts (`superadmin` + scoped operators for `certificates`, `events`, `members`, and `news`) with batch CSV import, ZIP/merged PDF export, and bulk status updates.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, Vite |
| **Backend** | Node.js, Express (`server/index.js`) |
| **Database** | MongoDB + Mongoose |
| **PDF & QR** | `pdf-lib`, `@pdf-lib/fontkit`, `qrcode`, `jszip` |
| **Email & Media** | Resend API, ImageKit |
| **Deployment** | Vercel |

---

## Environment Variables

Configure these in `server/.env` or Vercel Project Settings (see `server/.env.example`):

- `MONGODB_URI` — MongoDB connection string
- `ADMIN_PASSWORD` / `JWT_SECRET` — Superadmin credentials and token signing secret
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — Transactional certificate email delivery
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` — Media storage
- `PUBLIC_SITE_URL` — Canonical site origin (`https://thecodelabs.org`)

---

## Local Development

```bash
# Install dependencies
npm install
cd client && npm install
cd ../server && npm install

# Run backend & frontend
cd server && npm run dev
cd client && npm run dev
```

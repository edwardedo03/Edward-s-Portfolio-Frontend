# Portfolio frontend

Next.js 16.4.5 App Router and TypeScript public portfolio website.

## Run locally

Install packages and set the backend URL:

```bash
npm install
cp .env.example .env.local
npm run dev -- -p 3001
```

`NEXT_PUBLIC_API_URL` is the backend origin and global API prefix. For local development, `http://localhost:3000/api` matches the NestJS default port and prefix. It contains only the backend URL, no credential. Keep `.env.local` out of version control.

The backend currently permits browser CORS from `http://localhost:3001`. Browser requests use the frontend's GET-only `/api/*` proxy, so the backend URL stays server-side and the browser does not call Nest directly.

## Data and caching

The frontend reads these public NestJS GET endpoints:

- `GET /api/projects` and `GET /api/projects/:id`
- `GET /api/certificates` and `GET /api/certificates/:id`
- `GET /api/personal-data`

`lib/database.ts` maps the backend's camelCase JSON and nested `images` arrays into the existing frontend data shape. Personal Data uses the last record returned by the backend's ascending ID order. Certificates use the first non-empty image by `sort` for the current card layout.

Requests use `cache: "no-store"` and a 10 second timeout. Updated data is read on the next request or client page load; there is no persistent Next.js data cache. The existing loading, error, empty, and missing-image UI remains in place.

Project and certificate image URLs are returned by the backend from Supabase Storage and are used directly by the existing image components. The existing `next.config.ts` allows the current Supabase host for Next Image; portfolio images use CSS backgrounds and do not pass through Next Image optimization.

## Scripts

- `npm run dev -- -p 3001` — development server
- `npm run lint` — ESLint
- `npm run build` — production build

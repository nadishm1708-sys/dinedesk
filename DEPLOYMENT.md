# Deploy DineDesk to Vercel

## MySQL database

Keep the existing MySQL database and configure `DATABASE_URL` with a MySQL connection string. The database must be reachable from Vercel; a MySQL server running only on your local computer is not reachable by a Vercel deployment. Client generation during the build does not connect to, migrate, or reset the database.

## Vercel environment variables

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL=https://your-domain.vercel.app`
- `NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app`
- Protected administrator seed variables only while intentionally provisioning an administrator

Never expose `AUTH_SECRET`, database credentials, or seed passwords in `NEXT_PUBLIC_*` variables.

## Build configuration

- Framework preset: Next.js
- Build command: `npm run build`
- Install command: `npm install`
- Node.js: 20 or newer
- The `postinstall` hook generates the custom Prisma Client at `src/generated/prisma` after install; `npm run build` also generates it before building Next.js. Generated files are intentionally ignored by Git and need not be committed.

Database migrations are not run by the build. Apply a migration only when intentionally changing the existing database, using a trusted environment configured with the same MySQL database. After deployment, verify registration, login, menu loading, checkout, reservations, kitchen permissions, and admin permissions.

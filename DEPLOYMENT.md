# Deploy DineDesk to Vercel

## Neon PostgreSQL

1. Create a Neon project and database.
2. Configure a pooled Neon connection string as `DATABASE_URL`.
3. Configure a direct connection string as `DIRECT_URL` when required.
4. Run `npx prisma migrate deploy` from a trusted environment.
5. Run `npm run prisma:seed` only for development or an explicitly initialized environment.

## Vercel environment variables

- `DATABASE_URL`
- `DIRECT_URL`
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

After deployment, verify registration, login, menu loading, checkout, reservations, kitchen permissions, and admin permissions.

# DineDesk

DineDesk is a full-stack restaurant ordering and table management platform built with Next.js, TypeScript, Prisma, PostgreSQL, Auth.js, Zod, and Tailwind CSS.

## Local setup

1. Install Node.js 20 or newer and PostgreSQL.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and configure `DATABASE_URL`.
4. Run `npm run prisma:generate`.
5. Run `npx prisma migrate deploy` or `npm run prisma:migrate`.
6. Configure protected administrator seed variables, then run `npm run prisma:seed`.
7. Run `npm run dev`.

## Environment

- `DATABASE_URL`: pooled PostgreSQL connection string.
- `DIRECT_URL`: direct PostgreSQL connection string when required.
- `AUTH_SECRET`: secure random session secret.
- `AUTH_URL`: canonical application URL.
- `NEXT_PUBLIC_APP_URL`: public application URL.
- `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`: protected initial administrator values.
- `STRIPE_SECRET_KEY`: optional; the application uses test/cash payment flows and does not collect card details.

Never commit `.env`.

## Validation

- `npm run typecheck`
- `npm run lint`
- `npm run prisma:validate`
- `npm run build`

Live database connection, migration execution, registration, login, and role tests require valid PostgreSQL credentials.

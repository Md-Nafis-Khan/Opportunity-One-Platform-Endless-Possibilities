## Getting Started

### 1. Configure the environment

Copy `.env.example` to `.env.local` and set:

```env
DATABASE_URL=postgresql://postgres:<password>@localhost:5432/opportunity
BETTER_AUTH_SECRET=<random 32+ character secret>
BETTER_AUTH_URL=http://localhost:3000
```

`DATABASE_URL` points to the same PostgreSQL database used by the NestJS backend.
Generate `BETTER_AUTH_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### 2. Install and migrate

```bash
pnpm install
pnpm auth:migrate
```

`auth:migrate` is idempotent. It creates Better Auth's tables, maps its user
model onto the existing `users` table, and copies existing password hashes so
existing accounts keep working.

### 3. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Authentication runs through
Better Auth at `/api/auth/*`; the login page is at `/login`.

## Getting Started

### 1. Configure the environment

Copy `.env.example` to `.env.local` (or `.env` for local development):

```env
API_BASE_URL=http://localhost:5001
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
```

`API_BASE_URL` is used by the Next.js server for `/api/*` rewrites to the NestJS backend. `NEXT_PUBLIC_API_BASE_URL` is used for direct browser requests to the backend.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Run the backend and frontend

Start the NestJS backend on port `5001`, then:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Authentication runs through NestJS JWT endpoints at `/api/auth/login` and `/api/auth/register`; the login page is at `/login`.

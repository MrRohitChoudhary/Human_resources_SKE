# Shree Krushn Enterprises Attendance & Salary

A focused attendance and salary web app for Shree Krushn Enterprises.

## Local development

```sh
npm install
npm run dev
```

## Environment variables

Create a `.env.local` file in the project root:

```env
SK_SUPABASE_URL=your-supabase-project-url
SK_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SK_SUPABASE_SERVICE_KEY=your-service-role-key
```

## Build

```sh
npm run build
```

## Deployment

This app is built with TanStack Start and uses Supabase for auth and data access. The codebase is currently configured for the existing runtime setup used in this project. If you want to host it on Vercel, the deployment target should be reviewed first. Cloudflare-style deployment is the native fit for the current build output.

## Branding

- Company name: Shree Krushn Enterprises
- Contact: 7721803390 / 7756803390
- Logo: local public favicon used in the app UI

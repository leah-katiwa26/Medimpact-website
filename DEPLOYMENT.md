# Deployment guide – MedImpact Global

## Project layout
```
frontend/   website + admin UI (static HTML/CSS/JS)
backend/    Express API, auth, mailer, uploads/
database/   MongoDB connection, Mongoose models, seed data
```
The database itself is MongoDB Atlas (cloud); `database/` holds the code that talks to it.

## Before you deploy (important)
1. **Rotate secrets.** The original `.env` (Atlas DB password, JWT secret, admin password) was shared in a zip file. Treat it as exposed: reset the Atlas DB user password, generate a new `JWT_SECRET`, and choose a new admin password.
2. **Set environment variables on the host** (see `.env.production.example`). Never upload a real `.env`.
   - `NODE_ENV=production`, `APP_URL=https://your-domain` (https, no trailing slash)
   - `MONGODB_URI`, `JWT_SECRET` (48+ random bytes), `SMTP_*` / `MAIL_TO`
3. **MongoDB Atlas → Network Access:** allow your host's outbound IP (or 0.0.0.0/0 for PaaS hosts with dynamic IPs, with a strong DB password).

## First run
The existing Atlas database already holds your content. If deploying against a fresh/empty database, run once:
```
npm run seed
```
(Creates starter content and the first admin from ADMIN_EMAIL / ADMIN_PASSWORD. Safe to re-run; it skips non-empty collections. Do NOT use `seed:reset` in production.)

## Option A – Render / Railway / Heroku-style PaaS
- Build: `npm ci --omit=dev`   Start: `npm start`   Health check path: `/healthz`
- Add a **persistent disk/volume mounted at `backend/uploads`** (in Docker: `/app/backend/uploads`). Without it, admin-uploaded images/videos vanish on every redeploy.

## Option B – Docker
```
docker build -t medimpact-global .
docker run -d --name medimpact -p 3000:3000 \
  --env-file .env.production \
  -v medimpact_uploads:/app/backend/uploads \
  medimpact-global
```
Put Nginx/Caddy in front for HTTPS. Allow large uploads (`client_max_body_size 160m;` in Nginx).

## Option C – VPS with PM2
```
npm ci --omit=dev
npm i -g pm2
pm2 start backend/server.js --name medimpact && pm2 save && pm2 startup
```

## After deploy – checklist
- [ ] `https://your-domain/healthz` returns `{"status":"ok"}`
- [ ] Site loads; `/admin/` login works (cookie is `Secure`, so HTTPS is required)
- [ ] Admin → Inbox → Email (SMTP) → *Send test email*
- [ ] Submit the contact form and confirm the email arrives
- [ ] Uploaded images/videos still display after a restart (volume is working)

## Notes
- Careers / Downloads / Life Membership: documents uploaded in the admin are stored in `backend/uploads` (same volume as images). The default membership form and sample card ship inside `frontend/` (`frontend/files`, `frontend/img`) so they are unaffected by the volume. Optional env var `MAX_DOC_MB` (default 25) limits document size.
- First start after upgrading an existing database automatically adds the new section texts and the seven membership categories (once; deleted categories do not come back).
- `backend/uploads/` ships with ~70 existing files (~36 MB); keep them – the database references them.
- Tailwind loads from its CDN (as designed). Compile locally later for heavy traffic.
- Changes made in this prep: `.env` removed, `/healthz` endpoint added, `nodemailer` upgraded 6→10 (fixes 7 security advisories; `npm audit` now clean), Dockerfile / .dockerignore / Procfile / `.env.production.example` / improved `.gitignore` added.

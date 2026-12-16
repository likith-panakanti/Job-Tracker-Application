# Deploying a free live demo

This puts JobTrackr online for free on [Render](https://render.com) so you can put a "Live demo" link on your resume and README. It takes about 20 minutes.

**How it works:** the Spring Boot API runs as a Render **Web Service** (from `backend/Dockerfile`), and the Angular app runs as a Render **Static Site**. The demo uses the built-in H2 database: data resets when the server restarts, but the demo account (`demo@jobtrackr.dev` / `demo1234`) is created again automatically on every start, so the demo always works.

> Why not MySQL online? Free hosted MySQL has mostly disappeared (for example, Aiven retired its free MySQL tier, and Render's free Postgres is deleted after 30 days). MySQL is still shown in the project through `docker-compose.yml`. Free plans change often, so check current limits before you rely on one.

**Free tier note:** a free Render web service sleeps after 15 minutes without traffic and takes about a minute to wake up. Open the demo link yourself a minute before an interview.

## 1. Deploy the backend

1. Sign up at render.com with your GitHub account.
2. Click **New → Web Service** and pick the `Job-Tracker-Application` repository.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime / Language:** Docker (Render finds `backend/Dockerfile`)
   - **Instance type:** Free
4. Under **Environment Variables**, add:
   | Key | Value |
   | --- | --- |
   | `JWT_SECRET` | a long random string, 40+ characters (never commit it) |
   | `CORS_ALLOWED_ORIGINS` | leave as `http://localhost:4200` for now; you will update it in step 3 |
5. Click **Create Web Service** and wait for the build (5 to 10 minutes the first time).
6. Check it works: open `https://<your-api>.onrender.com/actuator/health` (should say `UP`) and `https://<your-api>.onrender.com/swagger-ui.html`.

## 2. Deploy the frontend

1. Edit `frontend/src/environments/environment.prod.ts` and set
   `apiUrl: 'https://<your-api>.onrender.com/api'`. Commit and push.
2. In Render, click **New → Static Site** and pick the same repository.
3. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm ci && npx ng build`
   - **Publish Directory:** `dist/jobtrackr-ui/browser`
4. After it is created, open **Redirects/Rewrites** and add: Source `/*`, Destination `/index.html`, Action **Rewrite** (so page refreshes work).

## 3. Connect them

1. Copy the static site URL, for example `https://jobtrackr.onrender.com`.
2. In the backend service, set `CORS_ALLOWED_ORIGINS` to that URL (no trailing slash) and save. Render redeploys automatically.
3. Open the site and click **Try the demo account**.

## 4. Show it off

- Put the link at the top of `README.md` (replace "Live demo: coming soon").
- Add a screenshot as `docs/screenshot.png` and uncomment the image line in the README.
- Add the link next to the project on your resume and LinkedIn.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Login says "Cannot reach the API" | The backend is waking up; wait a minute. Otherwise check `apiUrl` in `environment.prod.ts`. |
| Browser console shows a CORS error | `CORS_ALLOWED_ORIGINS` must exactly match the frontend URL, with `https://` and no trailing slash. |
| Backend fails to start with "app.jwt.secret must be at least 32 characters" | Make `JWT_SECRET` longer. |
| Refreshing the page shows "Not Found" | Add the `/*` → `/index.html` rewrite on the static site. |

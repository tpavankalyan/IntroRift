Deployment (static) — Agent Intro MVP

This prototype is front-end only (index.html, app.html, beta.html + styles.css + app.js + beta.js). You can deploy it anywhere that serves static files.

Option A (easiest): GitHub Pages
1) Create a GitHub repo named something like agent-intro-mvp.
2) Push all files from /root/agent-intro-mvp to the repo root.
3) In the repo: Settings → Pages → Source: "Deploy from a branch".
4) Choose the main branch and /root as the root (i.e., the repo root).
5) After build, GitHub Pages will publish a URL like https://<user>.github.io/<repo>/

Option B: Netlify (no build)
1) Go to netlify.com → New site from Git.
2) Point it at the repo.
3) Build command: (leave blank)
4) Publish directory: / (repo root)
5) Deploy.

Option C: Vercel
1) New project from Git.
2) Framework preset: “Other” (static).
3) Build command: (blank)
4) Output directory: / (repo root)
5) Deploy.

Required files at repo root
- index.html
- app.html
- beta.html
- styles.css
- app.js
- beta.js

Notes
- The beta “database” is localStorage in beta.html/app.js. It will persist only in the browser.
- For a real onboarding (admins, 50 users, CSV export server-side) we’ll need a backend in the next phase.

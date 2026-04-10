# Agent Intro MVP Implementation Plan

> For Hermes: Use subagent-driven-development skill to implement this plan task-by-task.

Goal: Build a lightweight MVP for an agent-mediated, double-opt-in intro network where no two humans connect unless both agents believe the connection is relevant.

Architecture: Ship a fast static prototype with three entry points: a landing page, an interactive qualification demo, and a beta intake page. Keep all state client-side with localStorage so the concept is testable immediately without backend setup.

Tech Stack: HTML, CSS, vanilla JavaScript, Python static server for local preview.

---

### Task 1: Create project skeleton
Objective: Set up a simple static site structure.

Files:
- Create: `README.md`
- Create: `index.html`
- Create: `app.html`
- Create: `beta.html`
- Create: `styles.css`
- Create: `app.js`
- Create: `beta.js`
- Create: `docs/onboarding-playbook.md`

### Task 2: Build landing page
Objective: Explain the product thesis and wedge clearly.

Files:
- Modify: `index.html`
- Modify: `styles.css`

### Task 3: Build interactive qualification demo
Objective: Let a user simulate sender intent, receiver policy, and agent decisioning.

Files:
- Modify: `app.html`
- Modify: `app.js`
- Modify: `styles.css`

### Task 4: Build beta onboarding intake
Objective: Capture early users for the first 50-person beta cohort.

Files:
- Modify: `beta.html`
- Modify: `beta.js`
- Modify: `styles.css`

### Task 5: Document rollout path
Objective: Define how to recruit and onboard the first 50 users.

Files:
- Modify: `docs/onboarding-playbook.md`
- Modify: `README.md`

### Verification

Run:

```bash
cd /root/agent-intro-mvp
python3 -m http.server 8000
```

Open pages:
- `http://localhost:8000/index.html`
- `http://localhost:8000/app.html`
- `http://localhost:8000/beta.html`

Expected:
- Landing page loads and navigation works.
- Interactive demo produces Approved / Needs human review / Rejected decisions.
- Beta intake saves entries in browser localStorage and exports CSV text.

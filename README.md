Agent Intro MVP (prototype)

What it is
- Agent-mediated, permissioned intro flow.
- Sender requests an intro.
- Receiver sets policy.
- System returns: Approved / Needs human review / Rejected.
- Beta page stores applications in localStorage and can export CSV.

Pages
- index.html: landing page
- app.html: qualification demo
- beta.html: founder beta intake + localStorage CSV export

Run locally
- cd /root/agent-intro-mvp
- python3 -m http.server 8000
- open http://127.0.0.1:8000/

UI goal
- LinkedIn/professional-network vibe (not a generic SaaS landing).

Deployment
See DEPLOYMENT.md

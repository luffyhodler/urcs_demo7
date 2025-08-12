UR COCK SIZE - Demo Next.js mini-app
===================================

This is a demo Next.js project for a mini-app that:
- Generates a "size" with 90/10 odds (0-30 or 31-99)
- Stores per-session history and best result in-memory
- Provides leaderboard aggregated from in-memory store
- Enforces once-per-24-hours rule per session
- Provides a Share button using html2canvas and the Web Share API (if available)

This is a demo and uses in-memory storage (lib/data.js). For production, replace with a proper DB.

To run locally:
1. npm install
2. npm run dev

To deploy to Vercel: push to GitHub and "Add Project" on Vercel.
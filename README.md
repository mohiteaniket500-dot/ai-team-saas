# AVRSTech AI Team SaaS

AI employees dashboard by AVRSTech (Aniket Mohite, Pune).

Team: Arjun AI (Sales), Kabir AI (Video), Meera AI (Design), Isha AI (Content), Rohan AI (Social Media).

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Deploy on Vercel (phone steps)
1. Vercel app/site kholo, login karo.
2. "Add New" → "Project" dabao.
3. GitHub se `ai-team-saas` repo import karo.
4. Framework: Next.js (auto detect hoga). Koi env variable nahi chahiye.
5. "Deploy" dabao. 1-2 minute mein live link milega.

Note: Tasks abhi browser mein save hote hain (localStorage). Real multi-user SaaS ke liye baad mein database (Neon/Supabase) + login + payment (Cashfree) lagega.

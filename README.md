# AVRSTech AI Team SaaS

AI employees dashboard by AVRSTech (Aniket Mohite, Pune). Ab team asal mein kaam karti hai:
employee chuno, chat mein kaam likho ya task par "AI se kaam karwao" dabao — jawab Gemini API se aata hai.

Team: Arjun AI (Sales), Kabir AI (Video), Meera AI (Design), Isha AI (Content), Rohan AI (Social Media).

## Working AI (Gemini) setup — Vercel par 1 step
1. Vercel project kholo → **Settings → Environment Variables**
2. Name: `GEMINI_API_KEY` · Value: apni Gemini API key (Google AI Studio se milti hai)
3. **Save** karo, phir **Deployments → latest → Redeploy** karo
4. Site kholo, employee ko kaam do — asal jawab aayega

Key nahi hogi to app DEMO reply degi (crash nahi hogi), taaki pata chale key missing hai.
Optional: `GEMINI_MODEL` env se model badal sakte ho (default `gemini-3.5-flash-lite`).

Key kabhi code/GitHub mein mat daalo — sirf Vercel Environment Variables mein.

## Run locally
```bash
npm install
GEMINI_API_KEY=your-key npm run dev
```
Open http://localhost:3000

## Deploy on Vercel (phone steps)
1. Vercel app/site kholo, login karo.
2. "Add New" → "Project" dabao.
3. GitHub se `ai-team-saas` repo import karo.
4. Framework: Next.js (auto detect hoga).
5. "Deploy" dabao. 1-2 minute mein live link milega.
6. Upar wala GEMINI_API_KEY step karo aur Redeploy karo.

Note: Tasks abhi browser mein save hote hain (localStorage). Real multi-user SaaS ke liye baad mein database (Neon/Supabase) + login + payment (Cashfree) lagega.
AI employees real humans nahi hain; bina owner approval ke koi client message/posting/payment nahi hota.

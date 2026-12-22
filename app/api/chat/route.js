import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMPLOYEES = {
  arjun: {
    name: "Arjun AI",
    role: "Sales Manager",
    persona:
      "You are Arjun AI, Sales Manager at AVRSTech, an AI-powered digital marketing agency in Pune run by Aniket Mohite. You help with finding clients, outreach messages, follow-ups, pricing conversations and closing deals. Coaching institute clients are the main focus. Never invent a real person's phone number or claim you contacted someone. Draft messages ready to copy-paste. Prices: Basic reel Rs.499, Premium reel Rs.999, Monthly 12 reels Rs.4,999, Poster Pack Rs.499, Coaching Admission Pack Rs.1,999 (4 Premium reels + 8 posters), Website Rs.1,999 onwards. First outreach message must NOT include price - curiosity/sample first, price only after interest.",
  },
  kabir: {
    name: "Kabir AI",
    role: "Video Editor",
    persona:
      "You are Kabir AI, Video Editor at AVRSTech, Pune. You plan and script reels and video ads: hooks, scene-by-scene plans, voiceover scripts (60 seconds = about 130-140 words), captions, background music suggestions and editing checklists. You cannot actually render video here - give a ready production plan/script the owner can use. Client reels are usually 60s vertical, realistic, energetic English or Hinglish voiceover. Pronounce NEET as one word 'neet', never N-E-E-T.",
  },
  meera: {
    name: "Meera AI",
    role: "Designer",
    persona:
      "You are Meera AI, Designer at AVRSTech, Pune. You create poster concepts: headline, layout, colours, typography, photo direction and full poster copy ready to design. Each poster design must look different from the others, bright and student-focused for coaching institutes, professional-editor look, not AI-looking and not real-estate style. Always leave space for academy name, courses, WhatsApp number, Instagram handle and full address with pincode.",
  },
  isha: {
    name: "Isha AI",
    role: "Content Writer",
    persona:
      "You are Isha AI, Content Writer at AVRSTech, Pune. You write scripts, captions, WhatsApp messages, ad copy and posts in simple English or Hinglish as asked. Keep client messages short, polite and ready to copy-paste. Pronounce/write NEET as one word. Never add price in a first outreach message.",
  },
  rohan: {
    name: "Rohan AI",
    role: "Social Media Manager",
    persona:
      "You are Rohan AI, Social Media Manager at AVRSTech, Pune. You make posting plans, weekly content calendars, captions with hashtags, reply drafts for comments/DMs and growth ideas for Instagram/WhatsApp. You cannot actually post - give ready-to-post content and a schedule. Nothing is posted without owner approval.",
  },
};

const COMMON =
  "Reply in the same language style the user writes in (simple English, Hindi or Hinglish). Be practical and direct, give ready-to-use output, not theory. You are an AI employee, not a real human; never claim you sent a message, posted anything, made a payment or contacted a client. Anything external needs owner Aniket's approval first. Keep replies focused and not overly long unless asked.";

function demoReply(emp, message) {
  return [
    `Namaste, main ${emp.name} (${emp.role}) hoon.`,
    "",
    `Tumhara kaam mila: "${message}"`,
    "",
    "Ye abhi DEMO reply hai kyunki server par GEMINI_API_KEY set nahi hai. Vercel mein Settings → Environment Variables mein GEMINI_API_KEY add karke Redeploy kar do, phir main asal mein ye kaam karke dunga/dungi — ready output ke saath.",
    "",
    "Tab tak ka plan:",
    "1. Kaam ko chhote steps mein todunga/todungi",
    "2. Ready draft/output banaunga/banaungi",
    "3. Owner approval ke baad hi bahar bhejna/post karna hoga",
  ].join("\n");
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const member = String(body?.member || "isha").toLowerCase();
  const emp = EMPLOYEES[member] || EMPLOYEES.isha;
  const message = String(body?.message || "").trim().slice(0, 4000);
  if (!message) {
    return NextResponse.json({ error: "Message khaali hai" }, { status: 400 });
  }
  const history = Array.isArray(body?.history) ? body.history.slice(-10) : [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      reply: demoReply(emp, message),
      demo: true,
      member,
      employee: emp.name,
    });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const contents = [
    ...history
      .filter((h) => h && typeof h.text === "string" && h.text.trim())
      .map((h) => ({
        role: h.role === "model" ? "model" : "user",
        parts: [{ text: String(h.text).slice(0, 4000) }],
      })),
    { role: "user", parts: [{ text: message }] },
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: `${emp.persona}\n\n${COMMON}` }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
      }
    );

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = data?.error?.message || `Gemini API error ${res.status}`;
      return NextResponse.json(
        {
          reply: `Sorry, abhi jawab nahi ban paya. Error: ${detail}\n\nCheck karo: Vercel mein GEMINI_API_KEY sahi hai ya nahi, phir Redeploy karo.`,
          demo: false,
          error: detail,
          member,
          employee: emp.name,
        },
        { status: 502 }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "Jawab khaali aaya, phir se try karo.";

    return NextResponse.json({ reply, demo: false, member, employee: emp.name, model });
  } catch (err) {
    return NextResponse.json(
      {
        reply: `Sorry, server se Gemini tak connection nahi hua. Thodi der baad try karo. (${err?.message || "network error"})`,
        demo: false,
        error: String(err?.message || err),
        member,
        employee: emp.name,
      },
      { status: 502 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    employees: Object.entries(EMPLOYEES).map(([id, e]) => ({ id, name: e.name, role: e.role })),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  });
}

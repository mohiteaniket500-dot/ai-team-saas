"use client";
import { useEffect, useMemo, useState } from "react";

const TEAM = [
  { id: "arjun", name: "Arjun AI", role: "Sales Manager", icon: "🎯", color: "#2563eb", skills: "Leads, outreach, follow-up" },
  { id: "kabir", name: "Kabir AI", role: "Video Editor", icon: "🎬", color: "#dc2626", skills: "Reels, ads, voiceover sync" },
  { id: "meera", name: "Meera AI", role: "Designer", icon: "🎨", color: "#9333ea", skills: "Posters, cards, branding" },
  { id: "isha", name: "Isha AI", role: "Content Writer", icon: "✍️", color: "#059669", skills: "Scripts, captions, messages" },
  { id: "rohan", name: "Rohan AI", role: "Social Media Manager", icon: "📱", color: "#ea580c", skills: "Posting, replies, growth" },
];
const STATUSES = ["Pending", "Working", "Blocked", "Done"];
const SEED = [
  { id: 1, title: "5 naye coaching institute clients ko message bhejna", member: "arjun", client: "AVRSTech", priority: "High", status: "Pending", note: "Messages ready hain, bhejna baaki hai" },
  { id: 2, title: "Deshmukh Academy reels complete", member: "kabir", client: "Deshmukh Academy", priority: "High", status: "Done", note: "4 reels delivered" },
  { id: 3, title: "Deshmukh posters 5-8 final design", member: "meera", client: "Deshmukh Academy", priority: "Medium", status: "Blocked", note: "Owner ke design decision ka wait" },
  { id: 4, title: "Client messages aur scripts ready", member: "isha", client: "AVRSTech", priority: "Medium", status: "Done", note: "English messages ready" },
  { id: 5, title: "AVRSTech team video post karna", member: "rohan", client: "AVRSTech", priority: "Medium", status: "Pending", note: "Caption pack ready hai" },
];

export default function Home() {
  const [tasks, setTasks] = useState(SEED);
  const [form, setForm] = useState({ title: "", member: "arjun", client: "", priority: "Medium" });
  const [filter, setFilter] = useState("All");
  const [chatMember, setChatMember] = useState("isha");
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chats, setChats] = useState({});
  const [runningTask, setRunningTask] = useState(null);

  useEffect(() => {
    try { const saved = localStorage.getItem("avrst-tasks"); if (saved) setTasks(JSON.parse(saved)); } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem("avrst-tasks", JSON.stringify(tasks)); } catch {} }, [tasks]);

  const stats = useMemo(() => ({
    total: tasks.length,
    working: tasks.filter(t => t.status === "Working").length,
    pending: tasks.filter(t => t.status === "Pending").length,
    done: tasks.filter(t => t.status === "Done").length,
  }), [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks([{ id: Date.now(), ...form, status: "Pending", note: "Naya kaam assign hua" }, ...tasks]);
    setForm({ ...form, title: "", client: "" });
  };
  const setStatus = (id, status) => setTasks(tasks.map(t => t.id === id ? { ...t, status, note: status === "Done" ? "Kaam complete ho gaya" : t.note } : t));
  const memberOf = (id) => TEAM.find(m => m.id === id);

  const askEmployee = async (member, message, history = []) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member, message, history }),
    });
    const data = await res.json().catch(() => ({}));
    if (!data.reply) throw new Error(data.error || "Jawab nahi aaya");
    return data;
  };

  const sendChat = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    const prev = chats[chatMember] || [];
    setChats({ ...chats, [chatMember]: [...prev, { role: "user", text }] });
    setChatInput("");
    setChatBusy(true);
    try {
      const data = await askEmployee(chatMember, text, prev);
      setChats(c => ({ ...c, [chatMember]: [...(c[chatMember] || []), { role: "model", text: data.reply, demo: data.demo }] }));
    } catch (err) {
      setChats(c => ({ ...c, [chatMember]: [...(c[chatMember] || []), { role: "model", text: `Error: ${err.message}` }] }));
    } finally {
      setChatBusy(false);
    }
  };

  const runTask = async (task) => {
    if (runningTask) return;
    setRunningTask(task.id);
    setTasks(ts => ts.map(t => t.id === task.id ? { ...t, status: "Working", note: "AI kaam kar raha hai..." } : t));
    try {
      const prompt = `Ye kaam karke do, ready output ke saath:\nKaam: ${task.title}\nClient: ${task.client || "AVRSTech"}\nPriority: ${task.priority}\nNote: ${task.note || "-"}`;
      const data = await askEmployee(task.member, prompt);
      setTasks(ts => ts.map(t => t.id === task.id ? { ...t, status: "Done", note: data.demo ? "Demo reply aaya — GEMINI_API_KEY set karo asal kaam ke liye" : "AI ne kaam karke diya, neeche result dekho", result: data.reply } : t));
    } catch (err) {
      setTasks(ts => ts.map(t => t.id === task.id ? { ...t, status: "Blocked", note: `Error: ${err.message}` } : t));
    } finally {
      setRunningTask(null);
    }
  };
  const shown = filter === "All" ? tasks : tasks.filter(t => t.status === filter);

  return (
    <main>
      <header>
        <div><p className="brand">AVRSTech</p><h1>AI Team SaaS</h1><p className="sub">Tumhari AI team — kaam do, status dekho, report lo. Owner: Aniket Mohite, Pune.</p></div>
        <div className="stats">
          <div><b>{stats.total}</b><span>Total kaam</span></div>
          <div><b>{stats.working}</b><span>Chal raha hai</span></div>
          <div><b>{stats.pending}</b><span>Pending</span></div>
          <div><b>{stats.done}</b><span>Done</span></div>
        </div>
      </header>

      <section className="team">
        {TEAM.map(m => {
          const mine = tasks.filter(t => t.member === m.id);
          const active = mine.find(t => t.status === "Working") || mine.find(t => t.status === "Pending");
          return (
            <article key={m.id} className="card" style={{ borderTop: `5px solid ${m.color}` }}>
              <div className="icon">{m.icon}</div>
              <h2>{m.name}</h2><p className="role">{m.role}</p><p>{m.skills}</p>
              <p className="status">{active ? `Abhi: ${active.title}` : "Free hai — kaam de sakte ho"}</p>
              <button onClick={() => { setForm({ ...form, member: m.id }); setChatMember(m.id); }}>{m.name.split(" ")[0]} ko kaam do</button>
            </article>
          );
        })}
      </section>

      <section className="panel">
        <h2>AI Employee se baat karo / kaam karwao</h2>
        <p className="note">Employee chuno, kaam likho, jawab turant milega. Agar reply mein DEMO likha aaye to Vercel mein GEMINI_API_KEY add karke Redeploy karo.</p>
        <div className="filters">
          {TEAM.map(m => <button key={m.id} className={chatMember === m.id ? "on" : ""} onClick={() => setChatMember(m.id)}>{m.icon} {m.name.split(" ")[0]}</button>)}
        </div>
        <div className="chatbox">
          {(chats[chatMember] || []).length === 0 && <p className="note">{memberOf(chatMember)?.name} ready hai. Jaise likho: "Deshmukh Academy ke liye ek admission caption banao"</p>}
          {(chats[chatMember] || []).map((msg, i) => (
            <div key={i} className={msg.role === "user" ? "msg user" : "msg ai"}>
              <b>{msg.role === "user" ? "Tum" : memberOf(chatMember)?.name}{msg.demo ? " (DEMO)" : ""}</b>
              <pre>{msg.text}</pre>
            </div>
          ))}
          {chatBusy && <p className="note">{memberOf(chatMember)?.name} kaam kar raha hai...</p>}
        </div>
        <form className="chatform" onSubmit={sendChat}>
          <input placeholder={`${memberOf(chatMember)?.name} ko kaam likho...`} value={chatInput} onChange={e => setChatInput(e.target.value)} />
          <button className="primary" type="submit" disabled={chatBusy}>{chatBusy ? "Kaam chal raha hai..." : "Bhejo"}</button>
        </form>
      </section>

      <section className="panel">
        <h2>Naya kaam assign karo</h2>
        <form onSubmit={addTask}>
          <input placeholder="Kaam kya hai? (jaise: 5 naye clients dhundo)" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          <select value={form.member} onChange={e => setForm({ ...form, member: e.target.value })}>
            {TEAM.map(m => <option key={m.id} value={m.id}>{m.name} — {m.role}</option>)}
          </select>
          <input placeholder="Client ka naam" value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} />
          <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
          <button className="primary" type="submit">Kaam Assign Karo</button>
        </form>
      </section>

      <section className="panel">
        <h2>Kaam Board</h2>
        <div className="filters">{["All", ...STATUSES].map(s => <button key={s} className={filter === s ? "on" : ""} onClick={() => setFilter(s)}>{s}</button>)}</div>
        {shown.length === 0 && <p>Koi kaam nahi hai is status mein.</p>}
        {shown.map(t => (
          <div key={t.id} className="task">
            <div>
              <b>{t.title}</b>
              <p>{memberOf(t.member)?.icon} {memberOf(t.member)?.name} · {t.client || "AVRSTech"} · {t.priority} priority</p>
              <p className="note">{t.note}</p>
              {t.result && <details><summary>AI ka result dekho</summary><pre className="result">{t.result}</pre></details>}
            </div>
            <div className="taskactions">
              <button className="primary" onClick={() => runTask(t)} disabled={runningTask === t.id}>{runningTask === t.id ? "Kaam chal raha hai..." : "AI se kaam karwao"}</button>
              <select value={t.status} onChange={e => setStatus(t.id, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
            </div>
          </div>
        ))}
      </section>

      <section className="panel pricing">
        <h2>Plans (SaaS)</h2>
        <div className="plans">
          <div><h3>Starter</h3><b>₹999/month</b><p>2 AI employees, task board</p></div>
          <div className="hot"><h3>Growth</h3><b>₹2,999/month</b><p>5 AI employees, reports, priority kaam</p></div>
          <div><h3>Agency</h3><b>₹7,999/month</b><p>Poori team + client-wise tracking</p></div>
        </div>
        <p className="note">Note: Ye AI team hai, real humans nahi. Bina owner approval ke koi client message, posting ya payment nahi hota.</p>
      </section>
      <footer>AVRSTech · AI-Powered Digital Marketing · Pune, Maharashtra</footer>
    </main>
  );
}

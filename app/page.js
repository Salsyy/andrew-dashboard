"use client"

import { useState, useEffect, useRef } from "react"
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { Moon, DollarSign, Dumbbell, Apple, TrendingUp, Lock, Eye, EyeOff, Heart, Droplets, Home, LogOut, Activity, Target, Clock, CheckSquare, Flame, Send, Zap, Award, ArrowUpRight } from "lucide-react"

// ─── CHANGE THIS to your desired password ─────────────────────────────────────
const DASHBOARD_PASSWORD = "lifedash"

const C = {
  bg: "#06090f", surface: "#0c1220", alt: "#101825",
  border: "#182030", borderHi: "#1e2d42",
  accent: "#00c9a7", accentBg: "rgba(0,201,167,0.1)",
  gold: "#f0b429", indigo: "#7c84f0",
  pink: "#f06292", orange: "#f07850",
  text: "#dce4f0", sub: "#4a6080", muted: "#1e2d42",
  neg: "#f07070", pos: "#3dd68c",
}

// ─── MOCK DATA (replaced by Supabase once connected) ─────────────────────────
const M = {
  user: "Your Name",
  finance: {
    balance: 12847.50, monthSpend: 3241.80, monthBudget: 4000,
    cats: [
      { name: "Housing", value: 1500, color: C.accent },
      { name: "Food", value: 487, color: C.gold },
      { name: "Transport", value: 312, color: C.indigo },
      { name: "Health", value: 189, color: C.pink },
      { name: "Entertainment", value: 156, color: C.orange },
      { name: "Other", value: 597, color: C.sub },
    ],
    subs: [
      { name: "Netflix", amount: 15.99, due: "Jun 15" },
      { name: "Spotify", amount: 9.99, due: "Jun 18" },
      { name: "Claude Pro", amount: 20.00, due: "Jun 22" },
      { name: "iCloud 2TB", amount: 9.99, due: "Jun 30" },
      { name: "Webull Gold", amount: 11.99, due: "Jun 12" },
    ],
    weekly: [
      { d: "Mon", v: 45 }, { d: "Tue", v: 120 }, { d: "Wed", v: 38 },
      { d: "Thu", v: 210 }, { d: "Fri", v: 89 }, { d: "Sat", v: 156 }, { d: "Sun", v: 67 },
    ],
    txns: [
      { name: "Whole Foods", amount: -67.43, cat: "Food", when: "Today" },
      { name: "Shell Gas", amount: -52.10, cat: "Transport", when: "Today" },
      { name: "Amazon", amount: -34.99, cat: "Shopping", when: "Yesterday" },
      { name: "Salary Deposit", amount: 4250.00, cat: "Income", when: "Jun 1" },
      { name: "Equinox", amount: -89.00, cat: "Health", when: "Jun 1" },
    ],
  },
  health: {
    sleep: 82, recovery: 76, hrv: 48, rhr: 58,
    steps: 8432, stepsGoal: 10000, sleepH: 7.5, deep: 1.3, rem: 1.75, vo2: 44.2,
    sleepWeek: [
      { d: "M", h: 6.5, s: 71 }, { d: "T", h: 7.8, s: 85 }, { d: "W", h: 6.9, s: 74 },
      { d: "T", h: 8.1, s: 88 }, { d: "F", h: 7.2, s: 79 }, { d: "S", h: 9.0, s: 91 }, { d: "S", h: 7.5, s: 82 },
    ],
    hrv7: [
      { d: "M", v: 42 }, { d: "T", v: 51 }, { d: "W", v: 45 },
      { d: "T", v: 55 }, { d: "F", v: 48 }, { d: "S", v: 60 }, { d: "S", v: 48 },
    ],
  },
  fitness: {
    prs: [
      { ex: "Bench Press", w: "225 lbs", date: "May 28" },
      { ex: "Squat", w: "315 lbs", date: "May 20" },
      { ex: "Deadlift", w: "385 lbs", date: "May 15" },
      { ex: "OHP", w: "155 lbs", date: "Apr 30" },
    ],
    recent: [
      { type: "Push", date: "Jun 6", sets: 18, vol: "8,240" },
      { type: "Pull", date: "Jun 4", sets: 15, vol: "7,890" },
      { type: "Legs", date: "Jun 2", sets: 21, vol: "10,120" },
    ],
    vol: [
      { w: "W1", v: 22000 }, { w: "W2", v: 24500 }, { w: "W3", v: 21000 },
      { w: "W4", v: 26000 }, { w: "W5", v: 24500 },
    ],
    weekDone: 3, weekGoal: 4,
  },
  nutrition: {
    cal: 2100, calGoal: 2500, protein: 145, proteinGoal: 185,
    carbs: 210, carbsGoal: 250, fat: 72, fatGoal: 80, water: 6, waterGoal: 8,
    calWeek: [
      { d: "M", v: 2340 }, { d: "T", v: 1980 }, { d: "W", v: 2500 },
      { d: "T", v: 2200 }, { d: "F", v: 2450 }, { d: "S", v: 2100 }, { d: "S", v: 2100 },
    ],
  },
  investments: {
    total: 34782.40, dayChange: 412.30, dayPct: 1.20, totalGain: 4782.40, gainPct: 15.9,
    holdings: [
      { t: "NVDA", shares: 8, val: 8921.60, chg: 3.2, color: C.accent },
      { t: "VTI", shares: 45, val: 10890.00, chg: 0.6, color: C.gold },
      { t: "BTC", shares: 0.18, val: 11505.82, chg: 2.1, color: C.orange },
      { t: "AAPL", shares: 12, val: 2340.48, chg: 1.4, color: C.indigo },
      { t: "TSLA", shares: 5, val: 1124.50, chg: -0.8, color: C.pink },
    ],
    history: [
      { m: "Jan", v: 28000 }, { m: "Feb", v: 29400 }, { m: "Mar", v: 27800 },
      { m: "Apr", v: 31200 }, { m: "May", v: 33100 }, { m: "Jun", v: 34782 },
    ],
  },
  startup: {
    sprint: "MVP Launch — Week 3", done: 12, total: 18, time: "24h 30m", overdue: 2,
    tasks: [
      { name: "Finalize onboarding flow", pri: "high", status: "in_progress", due: "Jun 12" },
      { name: "API rate limiting", pri: "high", status: "in_progress", due: "Jun 10" },
      { name: "Write landing page copy", pri: "medium", status: "todo", due: "Jun 14" },
      { name: "Set up analytics", pri: "medium", status: "done", due: "Jun 8" },
      { name: "Investor deck v2", pri: "high", status: "done", due: "Jun 5" },
      { name: "Database schema review", pri: "low", status: "todo", due: "Jun 16" },
    ],
  },
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
const tt = { contentStyle: { background: C.alt, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 12 } }

const Ring = ({ pct, color, size = 100, stroke = 8, children }) => {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - Math.min(pct, 100) / 100)
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.muted} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  )
}

const StatCard = ({ label, value, sub, accent, icon: Icon }) => (
  <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, transition: "border-color 0.2s" }}
    onMouseEnter={e => e.currentTarget.style.borderColor = C.borderHi}
    onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
    {Icon && <div style={{ width: 40, height: 40, borderRadius: 10, background: `${accent}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={18} color={accent} />
    </div>}
    <div style={{ minWidth: 0 }}>
      <div style={{ color: C.sub, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 3 }}>{label}</div>
      <div style={{ color: C.text, fontSize: 20, fontFamily: "monospace", fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{value}</div>
      {sub && <div style={{ color: C.sub, fontSize: 11, marginTop: 3 }}>{sub}</div>}
    </div>
  </div>
)

const Card = ({ children, style }) => (
  <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, ...style }}>{children}</div>
)

const Label = ({ children }) => (
  <div style={{ color: C.sub, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>{children}</div>
)

const MacroBar = ({ label, val, goal, color }) => (
  <div style={{ marginBottom: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
      <span style={{ color: C.sub, fontSize: 12 }}>{label}</span>
      <span style={{ color: C.text, fontSize: 12, fontFamily: "monospace" }}>{val}g / {goal}g</span>
    </div>
    <div style={{ height: 5, background: C.muted, borderRadius: 3, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(100, val / goal * 100)}%`, background: color, borderRadius: 3, transition: "width 1s ease" }} />
    </div>
  </div>
)

// ─── PAGES ────────────────────────────────────────────────────────────────────

function Overview() {
  const h = new Date().getHours()
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
  const { finance: f, health: he, nutrition: n, investments: inv, startup: s } = M
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <div style={{ color: C.sub, fontSize: 13, marginBottom: 4 }}>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
        <h1 style={{ color: C.text, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 10px" }}>{greet}, {M.user.split(" ")[0]}</h1>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", background: C.accentBg, border: `1px solid ${C.accent}40`, borderRadius: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, animation: "pulse 2s infinite" }} />
          <span style={{ color: C.accent, fontSize: 11 }}>Mock data — real connections coming soon</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard label="Sleep Score" value={`${he.sleep}/100`} sub={`${he.sleepH}h · Recovery ${he.recovery}`} accent={C.indigo} icon={Moon} />
        <StatCard label="Steps" value={he.steps.toLocaleString()} sub={`${Math.round(he.steps / he.stepsGoal * 100)}% of goal`} accent={C.accent} icon={Activity} />
        <StatCard label="Month Spend" value={`$${f.monthSpend.toLocaleString()}`} sub={`of $${f.monthBudget} budget`} accent={C.gold} icon={DollarSign} />
        <StatCard label="Portfolio" value={`$${inv.total.toLocaleString()}`} sub={`+$${inv.dayChange} today`} accent={C.pos} icon={TrendingUp} />
        <StatCard label="Calories" value={`${n.cal}`} sub={`of ${n.calGoal} kcal`} accent={C.orange} icon={Flame} />
        <StatCard label="Sprint Tasks" value={`${s.done}/${s.total}`} sub={s.sprint} accent={C.pink} icon={CheckSquare} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Label>Sleep This Week (hours)</Label>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={he.sleepWeek} barSize={16}>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [`${v}h`, "Sleep"]} />
              <Bar dataKey="h" fill={C.indigo} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <Label>Daily Spending This Week</Label>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={f.weekly} barSize={16}>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [`$${v}`, "Spent"]} />
              <Bar dataKey="v" fill={C.gold} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}

function Finance() {
  const f = M.finance
  const spentPct = Math.round(f.monthSpend / f.monthBudget * 100)
  const subTotal = f.subs.reduce((a, s) => a + s.amount, 0).toFixed(2)
  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Finance</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        <StatCard label="Bank Balance" value={`$${f.balance.toLocaleString()}`} accent={C.pos} icon={DollarSign} />
        <StatCard label="Month Spend" value={`$${f.monthSpend.toLocaleString()}`} sub={`${spentPct}% of $${f.monthBudget} budget`} accent={spentPct > 80 ? C.neg : C.gold} icon={Target} />
        <StatCard label="Subscriptions" value={`$${subTotal}/mo`} accent={C.indigo} icon={Clock} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <Card>
          <Label>Spending Breakdown</Label>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <ResponsiveContainer width={130} height={130}>
              <PieChart>
                <Pie data={f.cats} cx="50%" cy="50%" innerRadius={38} outerRadius={62} dataKey="value" strokeWidth={0}>
                  {f.cats.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {f.cats.map((c, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 7, height: 7, borderRadius: 2, background: c.color }} />
                    <span style={{ color: C.sub, fontSize: 11 }}>{c.name}</span>
                  </div>
                  <span style={{ color: C.text, fontSize: 11, fontFamily: "monospace" }}>${c.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card>
          <Label>Daily Spending</Label>
          <ResponsiveContainer width="100%" height={155}>
            <BarChart data={f.weekly} barSize={20}>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [`$${v}`, "Spent"]} />
              <Bar dataKey="v" fill={C.gold} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Label>Subscriptions</Label>
          {f.subs.map((s, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < f.subs.length - 1 ? `1px solid ${C.muted}` : "none" }}>
              <div>
                <div style={{ color: C.text, fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                <div style={{ color: C.sub, fontSize: 11 }}>Due {s.due}</div>
              </div>
              <div style={{ color: C.gold, fontFamily: "monospace", fontSize: 13 }}>${s.amount.toFixed(2)}</div>
            </div>
          ))}
        </Card>
        <Card>
          <Label>Recent Transactions</Label>
          {f.txns.map((t, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < f.txns.length - 1 ? `1px solid ${C.muted}` : "none" }}>
              <div>
                <div style={{ color: C.text, fontSize: 13, fontWeight: 500 }}>{t.name}</div>
                <div style={{ color: C.sub, fontSize: 11 }}>{t.cat} · {t.when}</div>
              </div>
              <div style={{ color: t.amount > 0 ? C.pos : C.text, fontFamily: "monospace", fontSize: 13 }}>
                {t.amount > 0 ? `+$${t.amount.toLocaleString()}` : `-$${Math.abs(t.amount).toFixed(2)}`}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

function Health() {
  const he = M.health
  const stepsP = Math.round(he.steps / he.stepsGoal * 100)
  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Health & Recovery</div>
      <Card style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", flexWrap: "wrap", gap: 24, padding: "8px 0" }}>
          {[{ score: he.sleep, label: "Sleep", sub: `${he.sleepH}h total`, color: C.indigo }, { score: he.recovery, label: "Recovery", sub: "Ultrahuman", color: C.accent }].map((r, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <Ring pct={r.score} color={r.color}>
                <span style={{ color: C.text, fontFamily: "monospace", fontSize: 20, fontWeight: 700 }}>{r.score}</span>
                <span style={{ color: C.sub, fontSize: 9 }}>/ 100</span>
              </Ring>
              <div style={{ textAlign: "center" }}>
                <div style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{r.label}</div>
                <div style={{ color: C.sub, fontSize: 11 }}>{r.sub}</div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "HRV", val: `${he.hrv} ms`, color: C.accent },
              { label: "Resting HR", val: `${he.rhr} bpm`, color: C.pink },
              { label: "VO2 Max", val: `${he.vo2}`, color: C.indigo },
              { label: "Deep Sleep", val: `${he.deep}h`, color: C.indigo },
              { label: "REM Sleep", val: `${he.rem}h`, color: C.gold },
            ].map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 32, alignItems: "center" }}>
                <span style={{ color: C.sub, fontSize: 12 }}>{m.label}</span>
                <span style={{ color: m.color, fontFamily: "monospace", fontSize: 13, fontWeight: 700 }}>{m.val}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <Card>
          <Label>Sleep Score — 7 Days</Label>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={he.sleepWeek}>
              <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.indigo} stopOpacity={0.3} /><stop offset="100%" stopColor={C.indigo} stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [v, "Score"]} />
              <Area type="monotone" dataKey="s" stroke={C.indigo} fill="url(#sg)" strokeWidth={2} dot={{ fill: C.indigo, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <Label>HRV — 7 Days (ms)</Label>
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={he.hrv7}>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [`${v} ms`, "HRV"]} />
              <Line type="monotone" dataKey="v" stroke={C.accent} strokeWidth={2} dot={{ fill: C.accent, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
          <div>
            <div style={{ color: C.sub, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Daily Steps</div>
            <div style={{ color: C.text, fontFamily: "monospace", fontSize: 26, fontWeight: 700 }}>{he.steps.toLocaleString()}</div>
            <div style={{ color: C.sub, fontSize: 11, marginTop: 2 }}>Goal: {he.stepsGoal.toLocaleString()}</div>
          </div>
          <div style={{ flex: 1, maxWidth: 320 }}>
            <div style={{ height: 8, background: C.muted, borderRadius: 4, overflow: "hidden", marginBottom: 6 }}>
              <div style={{ height: "100%", width: `${stepsP}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.indigo})`, borderRadius: 4, transition: "width 1s ease" }} />
            </div>
            <div style={{ color: C.sub, fontSize: 11 }}>{stepsP}% of daily goal</div>
          </div>
        </div>
      </Card>
    </div>
  )
}

function Fitness() {
  const fi = M.fitness
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hey! I'm your AI lifting coach. I have context on your recent workouts and PRs — ask me anything: programming, form, recovery, or what to train today." }
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const chatRef = useRef(null)

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const q = input.trim(); setInput(""); setLoading(true)
    setMessages(p => [...p, { role: "user", text: q }])
    const sys = `You are a personal strength coach embedded in a life dashboard. User data: Recent workouts: ${fi.recent.map(w => `${w.type} (${w.date}, ${w.vol} lbs volume)`).join(", ")}. PRs: ${fi.prs.map(p => `${p.ex} ${p.w}`).join(", ")}. This week: ${fi.weekDone}/${fi.weekGoal} sessions. Be concise, direct, and specific.`
    const hist = messages.filter((_, i) => i > 0).map(m => ({ role: m.role, content: m.text }))
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: sys, messages: [...hist, { role: "user", content: q }] })
      })
      const d = await res.json()
      setMessages(p => [...p, { role: "assistant", text: d.content?.[0]?.text || "No response." }])
    } catch { setMessages(p => [...p, { role: "assistant", text: "Connection error. Try again." }]) }
    setLoading(false)
  }

  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Lifting & Fitness</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <Card>
          <Label>Personal Records</Label>
          {fi.prs.map((p, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < fi.prs.length - 1 ? `1px solid ${C.muted}` : "none" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Award size={13} color={C.gold} />
                  <span style={{ color: C.text, fontSize: 13, fontWeight: 500 }}>{p.ex}</span>
                </div>
                <div style={{ color: C.sub, fontSize: 11, marginTop: 2 }}>{p.date}</div>
              </div>
              <div style={{ color: C.gold, fontFamily: "monospace", fontSize: 14, fontWeight: 700 }}>{p.w}</div>
            </div>
          ))}
        </Card>
        <Card>
          <Label>Recent Workouts</Label>
          {fi.recent.map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < fi.recent.length - 1 ? `1px solid ${C.muted}` : "none" }}>
              <div>
                <div style={{ color: C.text, fontSize: 13, fontWeight: 500 }}>{w.type} Day</div>
                <div style={{ color: C.sub, fontSize: 11 }}>{w.date} · {w.sets} sets</div>
              </div>
              <div style={{ color: C.accent, fontFamily: "monospace", fontSize: 12 }}>{w.vol} lbs</div>
            </div>
          ))}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.muted}` }}>
            <div style={{ color: C.sub, fontSize: 11, marginBottom: 6 }}>This week: {fi.weekDone}/{fi.weekGoal} sessions</div>
            <div style={{ height: 5, background: C.muted, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${fi.weekDone / fi.weekGoal * 100}%`, background: C.accent, borderRadius: 3 }} />
            </div>
          </div>
        </Card>
      </div>
      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Zap size={15} color={C.accent} />
          <Label style={{ margin: 0 }}>AI Lifting Coach</Label>
          <div style={{ marginLeft: "auto", padding: "3px 10px", background: C.accentBg, border: `1px solid ${C.accent}40`, borderRadius: 20 }}>
            <span style={{ color: C.accent, fontSize: 10 }}>LIVE</span>
          </div>
        </div>
        <div ref={chatRef} style={{ height: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, marginBottom: 12, paddingRight: 4 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ maxWidth: "80%", padding: "9px 13px", borderRadius: 10, fontSize: 13, lineHeight: 1.5, background: m.role === "user" ? C.accentBg : C.alt, border: `1px solid ${m.role === "user" ? C.accent + "40" : C.border}`, color: C.text }}>{m.text}</div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", gap: 4, padding: "10px 13px" }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, animation: `bounce 1s ${i * 0.15}s infinite` }} />)}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Ask your coach anything..." style={{ flex: 1, background: C.alt, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 13, outline: "none" }} />
          <button onClick={send} style={{ padding: "10px 14px", background: C.accent, border: "none", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center" }}>
            <Send size={15} color="#000" />
          </button>
        </div>
      </Card>
    </div>
  )
}

function Nutrition() {
  const n = M.nutrition
  const calPct = Math.round(n.cal / n.calGoal * 100)
  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Nutrition & Hydration</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <Card>
          <Label>Today's Calories</Label>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Ring pct={calPct} color={C.orange} size={90} stroke={7}>
              <span style={{ color: C.text, fontFamily: "monospace", fontSize: 15, fontWeight: 700 }}>{calPct}%</span>
            </Ring>
            <div>
              <div style={{ color: C.text, fontFamily: "monospace", fontSize: 26, fontWeight: 700 }}>{n.cal}</div>
              <div style={{ color: C.sub, fontSize: 12 }}>of {n.calGoal} kcal</div>
              <div style={{ color: C.pos, fontSize: 12, marginTop: 4 }}>+{n.calGoal - n.cal} remaining</div>
            </div>
          </div>
        </Card>
        <Card>
          <Label>Macros</Label>
          <MacroBar label="Protein" val={n.protein} goal={n.proteinGoal} color={C.accent} />
          <MacroBar label="Carbs" val={n.carbs} goal={n.carbsGoal} color={C.gold} />
          <MacroBar label="Fat" val={n.fat} goal={n.fatGoal} color={C.orange} />
        </Card>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
        <Card>
          <Label>Calorie Intake — 7 Days</Label>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={n.calWeek}>
              <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.orange} stopOpacity={0.3} /><stop offset="100%" stopColor={C.orange} stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="d" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [v, "kcal"]} />
              <Area type="monotone" dataKey="v" stroke={C.orange} fill="url(#cg)" strokeWidth={2} dot={{ fill: C.orange, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <Label>Water Intake</Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 14 }}>
            {Array.from({ length: n.waterGoal }).map((_, i) => (
              <div key={i} style={{ width: 34, height: 34, borderRadius: 8, background: i < n.water ? C.indigo : C.muted, display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.3s" }}>
                <Droplets size={16} color={i < n.water ? "#fff" : C.sub} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", color: C.text, fontFamily: "monospace", fontSize: 20, fontWeight: 700 }}>{n.water}/{n.waterGoal}</div>
          <div style={{ textAlign: "center", color: C.sub, fontSize: 11 }}>glasses today</div>
        </Card>
      </div>
    </div>
  )
}

function Investments() {
  const inv = M.investments
  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Investments · Webull</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        <StatCard label="Portfolio Value" value={`$${inv.total.toLocaleString()}`} accent={C.pos} icon={TrendingUp} />
        <StatCard label="Today's Change" value={`+$${inv.dayChange}`} sub={`+${inv.dayPct}%`} accent={C.pos} icon={ArrowUpRight} />
        <StatCard label="Total Gain" value={`$${inv.totalGain.toLocaleString()}`} sub={`+${inv.gainPct}%`} accent={C.accent} icon={Award} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
        <Card>
          <Label>Portfolio History</Label>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={inv.history}>
              <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.pos} stopOpacity={0.3} /><stop offset="100%" stopColor={C.pos} stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="m" tick={{ fill: C.sub, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tt} formatter={v => [`$${v.toLocaleString()}`, "Value"]} />
              <Area type="monotone" dataKey="v" stroke={C.pos} fill="url(#pg)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <Label>Holdings</Label>
          {inv.holdings.map((h, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < inv.holdings.length - 1 ? `1px solid ${C.muted}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 7, height: 7, borderRadius: 2, background: h.color }} />
                <div>
                  <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace", fontWeight: 700 }}>{h.t}</div>
                  <div style={{ color: C.sub, fontSize: 10 }}>{h.shares} units</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace" }}>${h.val.toLocaleString()}</div>
                <div style={{ color: h.chg >= 0 ? C.pos : C.neg, fontSize: 11 }}>{h.chg >= 0 ? "+" : ""}{h.chg}%</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

function Startup() {
  const s = M.startup
  const sprintPct = Math.round(s.done / s.total * 100)
  const SC = { done: C.pos, in_progress: C.gold, todo: C.sub }
  const SL = { done: "Done", in_progress: "In Progress", todo: "To Do" }
  const PC = { high: C.neg, medium: C.gold, low: C.sub }
  return (
    <div>
      <div style={{ color: C.text, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 20 }}>Startup · ClickUp</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        <StatCard label="Tasks Done" value={`${s.done}/${s.total}`} sub={`${sprintPct}% complete`} accent={C.accent} icon={CheckSquare} />
        <StatCard label="Time Tracked" value={s.time} sub="this week" accent={C.indigo} icon={Clock} />
        <StatCard label="Overdue" value={`${s.overdue}`} accent={C.neg} icon={Target} />
        <StatCard label="Sprint" value="Week 3" sub={s.sprint} accent={C.gold} icon={Zap} />
      </div>
      <Card style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ color: C.sub, fontSize: 11 }}>{s.sprint}</div>
          <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace" }}>{sprintPct}%</div>
        </div>
        <div style={{ height: 7, background: C.muted, borderRadius: 4, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${sprintPct}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.indigo})`, borderRadius: 4, transition: "width 1s ease" }} />
        </div>
        <div style={{ color: C.sub, fontSize: 11, marginTop: 6 }}>{s.done} of {s.total} tasks complete · {s.overdue} overdue</div>
      </Card>
      <Card>
        <Label>Task Board</Label>
        {s.tasks.map((t, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderBottom: i < s.tasks.length - 1 ? `1px solid ${C.muted}` : "none" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: 1, background: PC[t.pri] }} />
                <span style={{ color: t.status === "done" ? C.sub : C.text, fontSize: 13, fontWeight: 500, textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.name}</span>
              </div>
              <div style={{ paddingLeft: 13, display: "flex", gap: 12 }}>
                <span style={{ color: C.sub, fontSize: 11 }}>Due {t.due}</span>
                <span style={{ color: PC[t.pri], fontSize: 11, textTransform: "capitalize" }}>{t.pri} priority</span>
              </div>
            </div>
            <div style={{ padding: "3px 10px", borderRadius: 20, background: `${SC[t.status]}18`, border: `1px solid ${SC[t.status]}40`, marginLeft: 12 }}>
              <span style={{ color: SC[t.status], fontSize: 11 }}>{SL[t.status]}</span>
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview", label: "Overview", icon: Home, Page: Overview },
  { id: "finance", label: "Finance", icon: DollarSign, Page: Finance },
  { id: "health", label: "Health", icon: Heart, Page: Health },
  { id: "fitness", label: "Fitness", icon: Dumbbell, Page: Fitness },
  { id: "nutrition", label: "Nutrition", icon: Apple, Page: Nutrition },
  { id: "investments", label: "Investments", icon: TrendingUp, Page: Investments },
  { id: "startup", label: "Startup", icon: CheckSquare, Page: Startup },
]

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authed, setAuthed] = useState(false)
  const [pw, setPw] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState("")
  const [tab, setTab] = useState("overview")

  useEffect(() => {
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap"
    document.head.appendChild(link)
  }, [])

  const login = () => {
    if (pw === DASHBOARD_PASSWORD) { setAuthed(true); setErr("") }
    else { setErr("Incorrect password"); setPw("") }
  }

  const { Page } = TABS.find(t => t.id === tab)

  if (!authed) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#1a2535;border-radius:2px}
        input::placeholder{color:#2d3f56}
      `}</style>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse at 30% 20%, rgba(0,201,167,.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(124,132,240,.06) 0%, transparent 60%)` }} />
      <div style={{ position: "relative", width: 360, animation: "fadeUp .5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 52, height: 52, background: C.accentBg, border: `1px solid ${C.accent}40`, borderRadius: 13, marginBottom: 14 }}>
            <Zap size={24} color={C.accent} />
          </div>
          <h1 style={{ color: C.text, fontSize: 24, fontFamily: "Syne, sans-serif", fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 6px" }}>Life OS</h1>
          <p style={{ color: C.sub, fontSize: 13, margin: 0 }}>Enter your password to continue</p>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
          <div style={{ position: "relative", marginBottom: 8 }}>
            <Lock size={15} color={C.sub} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            <input type={showPw ? "text" : "password"} value={pw}
              onChange={e => { setPw(e.target.value); setErr("") }}
              onKeyDown={e => e.key === "Enter" && login()}
              placeholder="Password"
              style={{ width: "100%", background: C.alt, border: `1px solid ${err ? C.neg + "60" : C.border}`, borderRadius: 9, padding: "11px 42px", color: C.text, fontSize: 14, outline: "none", fontFamily: "inherit" }} />
            <button onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex" }}>
              {showPw ? <EyeOff size={15} color={C.sub} /> : <Eye size={15} color={C.sub} />}
            </button>
          </div>
          {err && <div style={{ color: C.neg, fontSize: 12, marginBottom: 10, paddingLeft: 2 }}>{err}</div>}
          <button onClick={login} style={{ width: "100%", padding: "12px", background: C.accent, border: "none", borderRadius: 9, color: "#000", fontSize: 14, fontWeight: 600, cursor: "pointer", marginTop: err ? 0 : 8, transition: "opacity .2s" }}
            onMouseEnter={e => e.currentTarget.style.opacity = ".8"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
            Sign In
          </button>
        </div>
        <p style={{ textAlign: "center", color: C.sub, fontSize: 11, marginTop: 14 }}>Default password: <span style={{ color: C.text, fontFamily: "monospace" }}>lifedash</span> — change before deploying</p>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#1a2535;border-radius:2px}
        input::placeholder{color:#2d3f56}
      `}</style>

      {/* Sidebar */}
      <div style={{ width: 210, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "0 16px 20px", borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 30, height: 30, background: C.accentBg, border: `1px solid ${C.accent}40`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={15} color={C.accent} />
            </div>
            <div>
              <div style={{ color: C.text, fontSize: 13, fontFamily: "Syne, sans-serif", fontWeight: 700 }}>Life OS</div>
              <div style={{ color: C.sub, fontSize: 10 }}>{M.user}</div>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, padding: "4px 10px", overflowY: "auto" }}>
          {TABS.map(t => {
            const Icon = t.icon; const active = tab === t.id
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "9px 11px", borderRadius: 8, border: "none", cursor: "pointer", background: active ? C.accentBg : "transparent", marginBottom: 2, transition: "all .15s" }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = C.alt }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent" }}>
                <Icon size={15} color={active ? C.accent : C.sub} />
                <span style={{ color: active ? C.accent : C.sub, fontSize: 13, fontWeight: active ? 600 : 400 }}>{t.label}</span>
              </button>
            )
          })}
        </div>
        <div style={{ padding: "12px 10px", borderTop: `1px solid ${C.border}` }}>
          <button onClick={() => setAuthed(false)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "9px 11px", borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", transition: "background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background = C.alt}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <LogOut size={15} color={C.sub} />
            <span style={{ color: C.sub, fontSize: 13 }}>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "32px 32px 48px", overflowY: "auto", animation: "fadeUp .25s ease" }} key={tab}>
        <Page />
      </div>
    </div>
  )
}

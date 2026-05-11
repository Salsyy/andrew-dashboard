import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export const maxDuration = 60 // allow up to 60s for the sync

// Helper: get date in YYYY-MM-DD format
const fmtDate = (d) => d.toISOString().split("T")[0]

// Helper: safely pull a nested value, returns null if missing
const pick = (obj, ...keys) => {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k]
  }
  return null
}

export async function GET(request) {
  // ─── Auth check (so randos can't trigger your sync) ────────────────────
  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  const token = process.env.ULTRAHUMAN_TOKEN
  const email = process.env.ULTRAHUMAN_EMAIL
  if (!token || !email) {
    return NextResponse.json({ error: "missing env vars" }, { status: 500 })
  }

  // ─── Sync last 7 days each run (catches any backfill / late data) ──────
  const results = { sleep: 0, recovery: 0, activity: 0, errors: [] }
  const today = new Date()

  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const date = fmtDate(d)

    try {
      const url = `https://partner.ultrahuman.com/api/v1/metrics?email=${encodeURIComponent(email)}&date=${date}`
      const res = await fetch(url, {
        headers: { Authorization: token }
      })

      if (!res.ok) {
        results.errors.push({ date, status: res.status, msg: await res.text() })
        continue
      }

      const data = await res.json()
      // Log the structure once so we can see what comes back
      if (i === 0) console.log("UH RAW SAMPLE:", JSON.stringify(data).slice(0, 2000))

      // Ultrahuman returns a `data.metric_data` array. Each item has a `type` and `object`.
      // Common types: sleep, recovery, hrv, heart_rate, steps, temp, movement, vo2_max, etc.
      const metrics = data?.data?.metric_data || []
      const byType = {}
      for (const m of metrics) byType[m.type] = m.object

      // ─── SLEEP ───────────────────────────────────────────────────────
      const sleep = byType.sleep
      if (sleep) {
        const sleepRow = {
          date,
          score: pick(sleep, "score", "sleep_score"),
          total_hours: pick(sleep, "total_hours") ?? (pick(sleep, "total_duration") ? sleep.total_duration / 3600 : null),
          deep_hours: pick(sleep, "deep_sleep_hours") ?? (pick(sleep, "deep_sleep") ? sleep.deep_sleep / 3600 : null),
          rem_hours: pick(sleep, "rem_sleep_hours") ?? (pick(sleep, "rem_sleep") ? sleep.rem_sleep / 3600 : null),
          light_hours: pick(sleep, "light_sleep_hours") ?? (pick(sleep, "light_sleep") ? sleep.light_sleep / 3600 : null),
          hrv: pick(byType.hrv, "average", "avg_hrv") ?? pick(sleep, "avg_hrv"),
          resting_hr: pick(byType.heart_rate, "resting_hr") ?? pick(sleep, "resting_hr"),
        }
        const { error } = await supabaseAdmin.from("sleep").upsert(sleepRow, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "sleep", err: error.message })
        else results.sleep++
      }

      // ─── RECOVERY ────────────────────────────────────────────────────
      const rec = byType.recovery || byType.recovery_index
      if (rec) {
        const recRow = {
          date,
          score: pick(rec, "score", "value"),
          movement_index: pick(byType.movement_index, "score", "value"),
          metabolic_score: pick(byType.metabolic_score, "score", "value"),
        }
        const { error } = await supabaseAdmin.from("recovery").upsert(recRow, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "recovery", err: error.message })
        else results.recovery++
      }

      // ─── ACTIVITY ────────────────────────────────────────────────────
      const steps = byType.steps
      const vo2 = byType.vo2_max
      if (steps || vo2) {
        const actRow = {
          date,
          steps: pick(steps, "total", "value", "count"),
          active_calories: pick(steps, "active_calories"),
          vo2_max: pick(vo2, "value", "score"),
        }
        const { error } = await supabaseAdmin.from("activity").upsert(actRow, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "activity", err: error.message })
        else results.activity++
      }
    } catch (err) {
      results.errors.push({ date, exception: err.message })
    }
  }

  return NextResponse.json({ ok: true, ...results })
}
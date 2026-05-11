import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export const maxDuration = 60

const fmtDate = (d) => d.toISOString().split("T")[0]

// Safely get .object.value or .object[key]
const val = (item, key = "value") => item?.object?.[key] ?? null

// Convert seconds → hours, rounded to 2 decimals
const toHours = (s) => (s == null ? null : Math.round((s / 3600) * 100) / 100)

export async function GET(request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  const token = process.env.ULTRAHUMAN_TOKEN
  const email = process.env.ULTRAHUMAN_EMAIL
  if (!token || !email) {
    return NextResponse.json({ error: "missing env vars" }, { status: 500 })
  }

  const results = { sleep: 0, recovery: 0, activity: 0, skipped: 0, errors: [] }
  const today = new Date()

  // Sync last 14 days so you can backfill some history
  for (let i = 0; i < 14; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const date = fmtDate(d)

    try {
      const url = `https://partner.ultrahuman.com/api/v1/metrics?email=${encodeURIComponent(email)}&date=${date}`
      const res = await fetch(url, { headers: { Authorization: token } })

      if (!res.ok) {
        results.errors.push({ date, status: res.status, msg: (await res.text()).slice(0, 200) })
        continue
      }

      const data = await res.json()
      const metrics = data?.data?.metric_data || []
      const byType = {}
      for (const m of metrics) byType[m.type] = m  // keep the whole item, not just .object

// Flatten {score: N} or {value: N} into N
      const num = (v) => {
        if (v == null) return null
        if (typeof v === "number") return v
        if (typeof v === "object") return v.score ?? v.value ?? null
        return null
      }

      // SLEEP
      const sleepObj = byType.Sleep?.object || {}
      const hasSleep = Object.keys(sleepObj).length > 0
      if (hasSleep) {
        const { error } = await supabaseAdmin.from("sleep").upsert({
          date,
          score: num(sleepObj.score) ?? num(sleepObj.sleep_score),
          total_hours: toHours(num(sleepObj.total_duration) ?? num(sleepObj.total_sleep)),
          deep_hours: toHours(num(sleepObj.deep_sleep) ?? num(sleepObj.deep_sleep_duration)),
          rem_hours: toHours(num(sleepObj.rem_sleep) ?? num(sleepObj.rem_sleep_duration)),
          light_hours: toHours(num(sleepObj.light_sleep) ?? num(sleepObj.light_sleep_duration)),
          hrv: val(byType.avg_sleep_hrv) ?? val(byType.hrv),
          resting_hr: val(byType.sleep_rhr) ?? val(byType.night_rhr),
        }, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "sleep", err: error.message })
        else results.sleep++
      } else {
        results.skipped++
      }

      // ─── RECOVERY ────────────────────────────────────────────────────
      const recScore = val(byType.recovery_index)
      const moveScore = val(byType.movement_index)
      if (recScore != null || moveScore != null) {
        const { error } = await supabaseAdmin.from("recovery").upsert({
          date,
          score: recScore,
          movement_index: moveScore,
          metabolic_score: val(byType.metabolic_score),
        }, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "recovery", err: error.message })
        else results.recovery++
      }

      // ─── ACTIVITY ────────────────────────────────────────────────────
      const stepsObj = byType.steps?.object || {}
      const stepCount = stepsObj.value ?? stepsObj.total ?? stepsObj.count ?? null
      const vo2 = val(byType.vo2_max)
      const activeMin = val(byType.active_minutes)

      if (stepCount != null || vo2 != null || activeMin != null) {
        const { error } = await supabaseAdmin.from("activity").upsert({
          date,
          steps: stepCount,
          active_calories: null, // not present in this response shape
          vo2_max: vo2,
          cardio_minutes: activeMin,
        }, { onConflict: "date" })
        if (error) results.errors.push({ date, table: "activity", err: error.message })
        else results.activity++
      }
    } catch (err) {
      results.errors.push({ date, exception: err.message })
    }
  }

  return NextResponse.json({ ok: true, ...results })
}
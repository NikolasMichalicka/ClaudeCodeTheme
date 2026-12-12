// usage-limits: a row above the prompt showing how much of the session
// (five-hour) and weekly (seven-day) limits are used, and when each resets.
//
// Two sources, newest wins:
// - `session.measure` pushes the figures the engine read off a response,
//   whenever a window moves a whole point.
// - Once a minute the mod asks Anthropic's usage endpoint itself, the one
//   /usage reads, with the session's own sign-in (the host holds the secret;
//   the mod only passes an opaque handle). That request is no model call and
//   uses up no limit, and it picks up usage made elsewhere (claude.ai chats,
//   other sessions). After a failure it waits longer, up to ten minutes.
// The last reading is kept in $.store so a fresh session shows it at once.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Limit, Reading } from '../types'

const reading = atom({ plugin: 'usage-limits', key: 'reading' } as const, null)
const now = atom({ plugin: 'usage-limits', key: 'now' } as const, 0)
const isHidden = atom({ plugin: 'usage-limits', key: 'isHidden' } as const, false)

const LABELS: Record<string, string> = { five_hour: 'Session', seven_day: 'Týždeň', spend_limit: 'Útrata' }
const ORDER = ['five_hour', 'seven_day', 'spend_limit']
const BAR = 10
const TICK_MS = 15_000
const POLL_MS = 60_000
const MAX_BACKOFF_MS = 600_000
const USAGE_URL = 'https://api.anthropic.com/api/oauth/usage'

type RawLimit = { kind: string; percentUsed: number; resetsAt?: string | undefined }

function rank(kind: string) {
  const i = ORDER.indexOf(kind)
  return i === -1 ? ORDER.length : i
}

const toLimits = (raw: readonly RawLimit[]): Limit[] =>
  raw
    .filter(l => typeof l.percentUsed === 'number' && Number.isFinite(l.percentUsed))
    .map(l => ({ kind: l.kind, percentUsed: Math.round(l.percentUsed * 10) / 10, ...(l.resetsAt ? { resetsAt: l.resetsAt } : {}) }))
    .sort((a, b) => rank(a.kind) - rank(b.kind))

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function toIso(v: unknown): string | undefined {
  if (typeof v === 'string' && Number.isFinite(Date.parse(v))) return new Date(Date.parse(v)).toISOString()
  if (typeof v === 'number' && Number.isFinite(v)) return new Date(v < 1e12 ? v * 1000 : v).toISOString()
  return undefined
}

// Reads the usage endpoint's reply. It answers windows by name
// (`five_hour: { utilization, resets_at }`, utilization 0-100); a newer shape
// answers rows grouped `session` / `weekly` with `percent`. Both are read;
// model- or surface-scoped rows are left out, as are windows with no figure.
export function parseUsage(text: string): Limit[] {
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return []
  }
  if (!isObject(body)) return []
  const out: RawLimit[] = []
  for (const kind of ['five_hour', 'seven_day'] as const) {
    const w = body[kind]
    if (isObject(w) && typeof w.utilization === 'number') {
      out.push({ kind, percentUsed: w.utilization, resetsAt: toIso(w.resets_at ?? w.resetsAt) })
    }
  }
  if (out.length > 0) return toLimits(out)

  const groups: Record<string, string> = { session: 'five_hour', weekly: 'seven_day' }
  for (const value of Object.values(body)) {
    if (!Array.isArray(value)) continue
    for (const row of value) {
      if (!isObject(row) || typeof row.percent !== 'number' || typeof row.group !== 'string') continue
      const kind = groups[row.group]
      const scope = row.scope
      const isScoped = isObject(scope) && (isObject(scope.model) || isObject(scope.surface))
      if (kind === undefined || isScoped || out.some(l => l.kind === kind)) continue
      out.push({ kind, percentUsed: row.percent, resetsAt: toIso(row.resets_at) })
    }
  }
  return toLimits(out)
}

async function take($: EngineInterface, raw: readonly RawLimit[]) {
  const limits = toLimits(raw)
  const at = await $.clock.now()
  await update($, now, () => at)
  if (limits.length === 0) return
  const next: Reading = { limits, at }
  await update($, reading, () => next)
  await $.store.set('last', next)
}

// The terminal's bar: a thin line, the used part heavy, the rest light.
export function bar(percent: number) {
  const filled = Math.max(0, Math.min(BAR, Math.round((percent / 100) * BAR)))
  return { used: '━'.repeat(filled), free: '─'.repeat(BAR - filled) }
}

// The app's bar: a slim rounded line, a soft track and a fill in the tone's color.
const BAR_W = 64
const BAR_H = 6
const FILL: Record<ReturnType<typeof tone>, string> = { success: '#7CC79A', warning: '#E8AE5A', error: '#E57262' }

export function barSvg(percent: number) {
  const p = Math.max(0, Math.min(100, percent))
  const r = BAR_H / 2
  const w = p === 0 ? 0 : Math.max(BAR_H, Math.round((p / 100) * BAR_W * 10) / 10)
  const fill = w === 0 ? '' : `<rect width="${w}" height="${BAR_H}" rx="${r}" fill="${FILL[tone(p)]}"/>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BAR_W}" height="${BAR_H}" viewBox="0 0 ${BAR_W} ${BAR_H}">` +
    `<rect width="${BAR_W}" height="${BAR_H}" rx="${r}" fill="#8C90A6" fill-opacity="0.28"/>${fill}</svg>`
  )
}

export function until(resetsAt: string | undefined, at: number) {
  if (!resetsAt) return ''
  const ms = Date.parse(resetsAt) - at
  if (!Number.isFinite(ms)) return ''
  if (ms <= 0) return 'reset teraz'
  const min = Math.ceil(ms / 60_000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  if (d > 0) return `reset o ${d} d ${h} h`
  if (h > 0) return `reset o ${h} h ${m} min`
  return `reset o ${m} min`
}

export function ago(from: number, at: number) {
  const min = Math.floor((at - from) / 60_000)
  if (min < 3) return ''
  if (min < 60) return `pred ${min} min`
  const h = Math.floor(min / 60)
  return h < 48 ? `pred ${h} h` : `pred ${Math.floor(h / 24)} d`
}

const tone = (p: number) => (p >= 90 ? 'error' : p >= 70 ? 'warning' : 'success')

// When the next poll is due, how long to wait after it, and whether one runs.
// The module's own: a reload starts it over, which polls at once.
const polling = { nextAt: 0, backoff: POLL_MS, isRunning: false }

async function poll($: EngineInterface) {
  if (polling.isRunning) return
  polling.isRunning = true
  const at = await $.clock.now()
  try {
    const auth = await $.session.authorize()
    // No subscription sign-in (an API key, a gateway): there are no plan limits to ask about.
    if (auth === null || auth.kind !== 'bearer') {
      polling.nextAt = at + MAX_BACKOFF_MS
      await $.store.set('poll', { at, status: 'no-subscription' })
      return
    }
    const res = await $.http.fetch(USAGE_URL, {
      auth: auth.handle,
      headers: { 'anthropic-beta': 'oauth-2025-04-20', 'Content-Type': 'application/json' },
    })
    const limits = res.ok ? parseUsage(res.text) : []
    if (limits.length > 0) {
      await take($, limits)
      polling.backoff = POLL_MS
    } else {
      polling.backoff = Math.min(polling.backoff * 2, MAX_BACKOFF_MS)
    }
    polling.nextAt = at + polling.backoff
    await $.store.set('poll', { at, status: res.status, limits: limits.length })
  } catch (err) {
    polling.backoff = Math.min(polling.backoff * 2, MAX_BACKOFF_MS)
    polling.nextAt = at + polling.backoff
    await $.store.set('poll', { at, status: 'error', error: String(err).slice(0, 200) })
  } finally {
    polling.isRunning = false
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'limity', description: 'Lišta s limitmi: /limity off | on' })
    if ((await $.store.get('off')) === true) await update($, isHidden, () => true)

    const stored = (await $.store.get('last')) as Reading | undefined
    if (stored && Array.isArray(stored.limits) && (await read($, reading)) === null) {
      await update($, reading, () => stored)
    }
    await take($, (await $.session.usage()).rateLimits)
    if (!(await read($, isHidden))) void poll($)

    // Keeps the countdown current, and asks the endpoint when its minute is up.
    $.clock.every(TICK_MS, async () => {
      const t = await $.clock.now()
      await update($, now, () => t)
      if (t >= polling.nextAt && !(await read($, isHidden))) await poll($)
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await take($, e.rateLimits)
    return next(e)
  })

  on('command.run', { command: 'limity' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === 'off') {
      await $.store.set('off', true)
      await update($, isHidden, () => true)
      return { text: 'Lišta s limitmi je skrytá. /limity on ju vráti.' }
    }
    await $.store.delete('off')
    await update($, isHidden, () => false)
    polling.nextAt = 0
    return { text: 'Lišta s limitmi je zapnutá.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, isHidden))) return next(e)
    const r = await read($, reading)
    const at = Math.max(await read($, now), r?.at ?? 0)
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    // The terminal has no Svg; there the bar is a line of text.
    const Svg = e.surface !== 'terminal' && 'Svg' in els ? els.Svg : null

    if (r === null) {
      return (
        <Box>
          <Text dimColor>Načítavam limity…</Text>
        </Box>
      )
    }

    const stale = ago(r.at, at)
    return (
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={3}>
        {r.limits.map(l => {
          const reset = until(l.resetsAt, at)
          const pct = Math.round(l.percentUsed)
          const label = LABELS[l.kind] ?? l.kind
          const line = bar(l.percentUsed)
          return (
            <Box key={l.kind} flexDirection="row" alignItems="center" gap={1}>
              <Text dimColor>{label}</Text>
              {Svg ? (
                <Svg source={barSvg(l.percentUsed)} alt={`${label}: ${pct} % použité`} width={BAR_W} height={BAR_H} />
              ) : (
                <Box flexDirection="row">
                  <Text color={tone(l.percentUsed)}>{line.used}</Text>
                  <Text dimColor>{line.free}</Text>
                </Box>
              )}
              <Text weight="medium">{`${pct} %`}</Text>
              {reset ? <Text dimColor>{`· ${reset}`}</Text> : null}
            </Box>
          )
        })}
        {stale ? <Text dimColor>{`(údaj ${stale})`}</Text> : null}
      </Box>
    )
  })
}

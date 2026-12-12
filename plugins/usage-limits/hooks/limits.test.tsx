import { expect, test } from 'claude-code/testing'

import { parseUsage } from './register'

const NOW = Date.parse('2026-11-23T10:00:00Z')

const ABOVE = {
  plugin: 'usage-limits',
  component: 'AbovePrompt',
  props: { hasSurvey: false },
} as const

test('the row shows both windows with a bar, percent and reset', async ($, on) => {
  on('command.register', () => ({ value: { command: 'limity' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('clock.now', () => ({ value: NOW }))
  on('clock.every', () => ({ value: undefined }))
  on('session.authorize', () => ({ value: null }))
  on('session.usage', () => ({
    value: {
      startedAt: NOW,
      context: { window: 200_000 } as never,
      rateLimits: [
        { kind: 'seven_day', percentUsed: 18, resetsAt: '2026-11-26T14:00:00Z' },
        { kind: 'five_hour', percentUsed: 42.5, resetsAt: '2026-11-23T12:13:00Z' },
      ],
    },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...ABOVE, surface } as never)
    expect((await ui.find({ type: 'Text', text: /Session/ }))?.text).toBe('Session')
    expect((await ui.find({ type: 'Text', text: /43 %/ }))?.text).toBe('43 %')
    expect((await ui.find({ type: 'Text', text: /2 h 13 min/ }))?.text).toBe('· reset o 2 h 13 min')
    expect((await ui.find({ type: 'Text', text: /3 d/ }))?.text).toBe('· reset o 3 d 4 h')
    if (surface === 'desktop') expect(await ui.find({ type: 'Svg' })).toBeTruthy()
    else expect((await ui.find({ type: 'Text', text: /━/ }))?.text).toBe('━━━━')
    await ui.unmount()
  }
})

test('a poll of the usage endpoint fills the row', async ($, on) => {
  const seen: { url: string; auth: unknown }[] = []
  on('command.register', () => ({ value: { command: 'limity' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('clock.now', () => ({ value: NOW }))
  on('clock.every', () => ({ value: undefined }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { window: 200_000 } as never, rateLimits: [] } }))
  on('session.authorize', () => ({ value: { handle: 'h1', kind: 'bearer' } }))
  on('http.fetch', (_, e) => {
    seen.push({ url: e.url, auth: e.init?.auth })
    return {
      value: {
        status: 200,
        ok: true,
        headers: {},
        text: JSON.stringify({
          five_hour: { utilization: 7, resets_at: '2026-11-23T11:30:00Z' },
          seven_day: { utilization: 61.2, resets_at: '2026-11-25T10:00:00Z' },
          seven_day_opus: null,
        }),
      },
    }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (let i = 0; i < 200; i++) await Promise.resolve()

  expect(seen[0]?.url).toBe('https://api.anthropic.com/api/oauth/usage')
  expect(seen[0]?.auth).toBe('h1')
  const ui = await $.ui.mount({ ...ABOVE, surface: 'desktop' } as never)
  expect((await ui.find({ type: 'Text', text: /61 %/ }))?.text).toBe('61 %')
  expect((await ui.find({ type: 'Text', text: /1 h 30 min/ }))?.text).toBe('· reset o 1 h 30 min')
  await ui.unmount()
})

test('the parser reads both reply shapes and skips scoped rows', () => {
  expect(parseUsage('{"five_hour":{"utilization":12.34,"resets_at":"2026-11-23T11:00:00+00:00"},"seven_day":null}')).toEqual([
    { kind: 'five_hour', percentUsed: 12.3, resetsAt: '2026-11-23T11:00:00.000Z' },
  ])
  expect(
    parseUsage(
      JSON.stringify({
        rows: [
          { group: 'weekly', percent: 30, resets_at: null, scope: { model: { display_name: 'Opus' } } },
          { group: 'session', percent: 5, resets_at: '2026-11-23T11:00:00Z' },
          { group: 'weekly', percent: 20, resets_at: '2026-11-27T11:00:00Z', scope: null },
        ],
      }),
    ),
  ).toEqual([
    { kind: 'five_hour', percentUsed: 5, resetsAt: '2026-11-23T11:00:00.000Z' },
    { kind: 'seven_day', percentUsed: 20, resetsAt: '2026-11-27T11:00:00.000Z' },
  ])
  expect(parseUsage('not json')).toEqual([])
})

test('before any reading the row says it is loading', async ($, on) => {
  const ui = await $.ui.mount({ ...ABOVE, surface: 'desktop' } as never)
  expect((await ui.find({ type: 'Text' }))?.text).toMatch(/Načítavam/)
  await ui.unmount()
})

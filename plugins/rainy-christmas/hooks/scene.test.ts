import { expect, test } from 'claude-code/testing'

import { levelOf, sceneAlt, sceneSvg } from './scene'

const BACKDROP = {
  plugin: 'rainy-christmas',
  component: 'Backdrop',
  surface: 'desktop',
  props: { plugin: 'rainy-christmas', scene: 'rainy-christmas', glass: { blur: 18, opacity: 0.62 } },
} as const

test('the session limit maps to its alert level', async () => {
  expect(levelOf(undefined)).toBe(0)
  expect(levelOf(69.9)).toBe(0)
  expect(levelOf(70)).toBe(70)
  expect(levelOf(85)).toBe(80)
  expect(levelOf(99.5)).toBe(90)
  expect(levelOf(100)).toBe(100)
  expect(levelOf(130)).toBe(100)
})

test('the laptop is the same solid drawing in every mood', async () => {
  const LAPTOP = '<rect x="5" y="10" width="12" height="6" fill="#9CA2B2"/><rect x="10" y="12" width="2" height="2" fill="#FFFFFF"/><rect x="3" y="16" width="16" height="1" fill="#6A6F80"/>'
  for (const activity of ['typing', 'waiting', 'sleeping'] as const) {
    const s = sceneSvg({ activity, level: 0 })
    // Outside any mask, so it is drawn whole.
    expect(s).toContain(`</g>${LAPTOP}<g mask="url(#c0)">`)
  }
})

test('each mood draws a different corner within the length limit', async () => {
  const seen = new Set<string>()
  for (const activity of ['typing', 'waiting', 'sleeping'] as const) {
    for (const level of [0, 70, 80, 90, 100] as const) {
      const s = sceneSvg({ activity, level })
      expect(s.length < 110_000).toBe(true)
      expect(s.endsWith('</svg>')).toBe(true)
      seen.add(s)
    }
  }
  expect(seen.size).toBe(15)
  // The zzz only while he sleeps; marks only past 70 %.
  expect(sceneSvg({ activity: 'sleeping', level: 0 }).includes('<animate attributeName="opacity" from="1" to="0" dur="4.5s"')).toBe(true)
  expect(sceneSvg({ activity: 'typing', level: 0 }).includes('dur="4.5s"')).toBe(false)
  // No z waits for a later start: they all move from the first frame.
  expect(/dur="4\.5s" repeatCount="indefinite" begin="\d/.test(sceneSvg({ activity: 'sleeping', level: 0 }))).toBe(false)
  expect(sceneAlt({ activity: 'typing', level: 0 }).includes('exclamation')).toBe(false)
  expect(sceneAlt({ activity: 'sleeping', level: 90 })).toContain('dozing')
  expect(sceneAlt({ activity: 'sleeping', level: 90 })).toContain('2 exclamation marks')
})

test('the backdrop follows the session state and the session limit', async ($, on) => {
  on('command.register', () => ({ value: { command: 'rainy-christmas' } }))
  on('store.get', () => ({ value: undefined }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200_000 } as never, rateLimits: [{ kind: 'five_hour', percentUsed: 12 }] } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.state', (_, e) => ({ status: e.status }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(BACKDROP)
  const alt = async () => ((await ui.find({ type: 'Svg' })) as { props?: { alt?: string } } | undefined)?.props?.alt ?? ''

  expect(await alt()).toContain('dozing')
  expect((await alt()).includes('exclamation')).toBe(false)

  await $.session.state({ status: 'busy' })
  expect(await alt()).toContain('typing')

  await $.session.measure({ changed: ['rateLimits'], rateLimits: [{ kind: 'five_hour', percentUsed: 91 }] } as never)

  expect(await alt()).toContain('2 exclamation marks')

  await $.session.state({ status: 'idle' })
  expect(await alt()).toContain('dozing')
  await ui.unmount()
})

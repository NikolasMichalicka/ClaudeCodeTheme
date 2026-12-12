// rainy-christmas: a theme for the Code tab of the Claude desktop app (and the
// mobile app). It follows the docs' recipe for a theme: one `$.theme.set` call
// with both the colors and a backdrop scene, at session start, and a
// `ui.render` hook that draws that scene at the `Backdrop` site.
// https://code.claude.com/docs/en/plugins/mods/interface#put-a-backdrop-behind-the-conversation
//
// The scene is Clawd's room on a snowy Christmas, with Clawd, the plain mascot as
// clawdhouse draws him, at his desk. The drawing animates on its own and is
// drawn again only when Clawd's mood changes: he types while Claude works,
// looks up at you while a prompt waits on you, and dozes while nothing runs,
// and exclamation marks rise over his head as the session (five-hour) limit
// passes 70, 80, 90 and 100 %.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Activity } from '../types'
import { makeColors } from './make-colors.js'
import { levelOf, sceneAlt, sceneSvg } from './scene'
import type { Mood } from './scene'

const activity = atom({ plugin: 'rainy-christmas', key: 'activity' } as const, 'idle' as Activity)
const sessionPercent = atom({ plugin: 'rainy-christmas', key: 'sessionPercent' } as const, null as number | null)

type RateLimit = { kind: string; percentUsed: number }

async function takeLimits($: EngineInterface, limits: readonly RateLimit[]) {
  const session = limits.find(l => l.kind === 'five_hour')
  if (!session || !Number.isFinite(session.percentUsed)) return
  if ((await read($, sessionPercent)) === session.percentUsed) return
  await update($, sessionPercent, () => session.percentUsed)
}

export function moodOf(a: Activity, percent: number | null): Mood {
  return { activity: a === 'busy' ? 'typing' : a === 'waiting' ? 'waiting' : 'sleeping', level: levelOf(percent ?? undefined) }
}

const SCENE = 'rainy-christmas'

// Cream paper and ink by day, a lamp-lit navy by night, to match the scene.
const { theme, problems } = makeColors({
  label: 'Christmas room',
  roles: { accent: '#3A8A60', danger: '#C9553E', success: '#4E8B62', warning: '#D9892F', pro: '#7E5FC0' },
  light: {
    gray: {
      anchors: { 'surface-0': '#E9E3D6', 'surface-1': '#F0EBE1', 'surface-2': '#F6F2EA', 'text-primary': '#1F1F26', 'text-secondary': '#45444F', 'text-muted': '#5F5D68' },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#12142A',
        'surface-1': '#181B33',
        'surface-2': '#1D2140',
        'surface-3': '#22264A',
        'text-primary': '#EDE6D6',
        'text-secondary': '#CBC3B3',
        'text-muted': '#A8A192',
      },
    },
  },
})

// Colors and backdrop go in the same call: a later $.theme call replaces both.
const THEME: ThemeSetArgs = { colors: theme, backdrop: { scene: SCENE, glass: { blur: 18, opacity: 0.62 } } }

async function setTheme($: EngineInterface) {
  const set = await $.theme.set(THEME)
  if (!set.isDrawn) $.ui.log(`rainy-christmas: the theme is set but not drawn here: ${set.reason}`, { to: 'debug' })
  return set
}

export const register: Register = on => {
  // Neither a reload of this mod nor --resume keeps a theme, so set it here.
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'rainy-christmas', description: 'The Christmas room theme: /rainy-christmas off | on' })
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(`rainy-christmas: ${unpainted}`)
    if ((await $.store.get('off')) !== true) await setTheme($)
    // The engine reads the limits off each response: what it has now, then
    // each change through session.measure.
    await takeLimits($, (await $.session.usage()).rateLimits)
    return next(e)
  })

  // busy while a turn or a background agent runs, waiting while a prompt waits
  // on the person, idle otherwise.
  on('session.state', async ($, e, next) => {
    if ((await read($, activity)) !== e.status) await update($, activity, () => e.status)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await takeLimits($, e.rateLimits)
    return next(e)
  })

  on('command.run', { command: 'rainy-christmas' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === 'off') {
      await $.store.set('off', true)
      await $.theme.clear()
      return { text: 'The Christmas room is off and the app has its own look again. /rainy-christmas on brings it back.' }
    }
    if (arg === 'on' || arg === '') {
      await $.store.delete('off')
      const set = await setTheme($)
      return { text: set.isDrawn ? 'The Christmas room is on.' : `The Christmas room is on, but nothing here draws it: ${set.reason}` }
    }
    return { text: 'Try /rainy-christmas off or /rainy-christmas on.' }
  })

  // The scene itself. This hook hears every mod's backdrop, and another mod
  // could use the same scene name, so it draws only its own.
  //
  //
  // The desktop app moves a backdrop only when the drawing passes its check:
  // a short list of SVG elements and CSS functions, no viewport units, no
  // media queries but reduced motion's, and cheap enough to draw each frame.
  // Anything else it draws as a still copy. scene.ts keeps to those rules.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE) return next(e)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    // Reading these subscribes the drawing: a change draws it again.
    const mood = moodOf(await read($, activity), await read($, sessionPercent))
    return Svg({ source: sceneSvg(mood), alt: sceneAlt(mood) })
  })
}

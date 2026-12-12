// What the backdrop draws from: what the session is doing, and how full the
// session (five-hour) limit is, as the last percentage read.
export type Activity = 'busy' | 'waiting' | 'idle'

declare module 'claude-code' {
  interface PluginState {
    'rainy-christmas': { activity: Activity; sessionPercent: number | null }
  }
}

export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

// The last reading of the rate-limit windows, and when it was taken (ms since epoch).
export type Reading = { limits: Limit[]; at: number }

declare module 'claude-code' {
  interface PluginState {
    'usage-limits': { reading: Reading | null; now: number; isHidden: boolean }
  }
}

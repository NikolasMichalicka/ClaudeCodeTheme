# usage-limits

A row above the prompt in the Claude desktop app (and the terminal) that shows how much of your
session (five-hour) limit and weekly (seven-day) limit is used, as a small bar with a percentage
and the time until each window resets.

The figures come from two places, and the newest wins:

- the ones Claude Code itself receives with every response, pushed to the mod as soon as a window
  moves by a whole point;
- once a minute the mod asks Anthropic's usage endpoint (the one `/usage` reads) with the session's
  own sign-in. The host holds the credential; the mod only passes an opaque handle. This is not a
  model request and uses up none of your limits. It also picks up usage from claude.ai chats and
  other sessions. After a failed request it waits longer, up to ten minutes.

The last reading is remembered, so a new session shows it right away, marked with its age.

## Commands

- `/limity off` hides the row and stops the polling (also in later sessions)
- `/limity on` shows it again

It reads no files and sends nothing anywhere but that one usage request to api.anthropic.com.

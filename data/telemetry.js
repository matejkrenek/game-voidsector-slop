// Where the game sends what players have reached (game/telemetry.js): PostHog Cloud EU. The key is the "Project token" from Settings, Project there. It can only send events, not read them, so it may be public.
// An empty key = nothing is sent, and the player is neither asked nor shown the switch in the settings
export const TELEMETRY = { address: 'https://eu.i.posthog.com/i/v0/e/', key: 'phc_vsDGAqPcfkwLDjzwx2He4C6yvdzuMFKhDynLDiQZxaGP' };

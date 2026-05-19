# FocusVault

A focus/productivity mobile app that helps users escape infinite scroll and build deep work habits through commitment-based session modes, a token economy, and session rituals.

## Run & Operate

- Expo mobile app runs via the `artifacts/mobile: expo` workflow
- `pnpm --filter @workspace/mobile run typecheck` — typecheck the mobile app
- No backend — all data persisted via AsyncStorage

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54, expo-router (file-based routing)
- Storage: AsyncStorage (no backend)
- UI: react-native-svg, expo-linear-gradient, expo-haptics, expo-blur
- Fonts: Inter (400/500/600/700) via @expo-google-fonts/inter

## Where things live

- `artifacts/mobile/` — the entire Expo app
- `artifacts/mobile/app/` — expo-router screens
- `artifacts/mobile/app/(tabs)/` — tab screens (index, ritual, block, insights, profile)
- `artifacts/mobile/app/session.tsx` — full-screen session screen
- `artifacts/mobile/app/onboarding.tsx` — 4-step onboarding flow
- `artifacts/mobile/app/paywall.tsx` — upgrade/subscription screen
- `artifacts/mobile/context/AppContext.tsx` — global state (source of truth)
- `artifacts/mobile/constants/colors.ts` — dark palette design tokens
- `artifacts/mobile/components/` — GlassCard, RadialDial, SessionModeSelector

## Architecture decisions

- AsyncStorage-only persistence: no backend needed, all data lives on device under key `@focusvault_v1`
- Dark-only app: `light` and `dark` keys in colors.ts both point to the same dark palette; `userInterfaceStyle: "dark"` in app.json
- RadialDial: pure SVG + PanResponder, no animation libraries; snaps to 5-min increments over 135°–405° arc
- Session lifecycle: `createSession` writes the record immediately (startTime), `endSession` updates it with result, tokens, mood, reflection
- Streak logic: consecutive calendar days with a completed session; tracked in UserProfile.lastSessionDate

## Product

- **Timer tab**: radial dial (5–120 min), quick presets, 3 mode selector (Soft/Standard/Vault)
- **Session screen**: pre-ritual (intention), active countdown ring with early-exit logic, post-ritual (mood 1–5, reflection)
- **Block tab**: toggle Reels / Shorts / TikTok blocking as commitment signals
- **Insights tab**: bar chart (week/month), today stats, recent sessions list
- **Ritual tab**: 7-day calendar heatmap, intentions history, mood/streak stats
- **Profile tab**: avatar, tier badge, lifetime stats, haptics toggle, upgrade CTA
- **Paywall**: Vault Plus ($4.99) and Vault Pro ($9.99) plans with feature lists
- **Onboarding**: 4-step flow with name capture → redirect to tabs

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Expo workflow takes ~28 seconds to open port 18115 — `restart_workflow` needs `workflow_timeout: 120` to succeed
- Web preview shows layout differently than native (safe area insets differ); Expo Go is the source of truth
- RadialDial uses `measureInWindow` which needs the View to be mounted and visible before measuring

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific patterns

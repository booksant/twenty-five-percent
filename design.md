# Twenty-Five Percent — Design System (V1, LOCKED)

> The app has its own visual identity, deliberately broken from the acid-yellow/green Checkplates brand. Dark + violet. The Checkplates acid-yellow/green brand still applies to all OTHER products (The Wealthy Server site, Remotion reels, 25% Club IG/TikTok). App and marketing brand intentionally diverge.

## 1. Color palette (dark mode — primary)

| Role | Hex | Notes |
|------|-----|-------|
| Base background | `#0c0b11` | Near-black, faint violet tint |
| Surface | `#16131f` | Cards, primary raised surface |
| Elevated surface | `#1e1a2b` | Stat tiles, nested surfaces |
| Glass overlay | `rgba(155,109,255,0.07)` | Translucent violet wash for glassy layering |
| Hairline border | `rgba(255,255,255,0.08)` | Default card/divider border |
| Border (emphasis) | `rgba(255,255,255,0.14)` | Active/elevated edges |
| Accent (violet) | `#9b6dff` | Primary accent — active states, key actions, selected pills |
| Accent bright | `#b794ff` | Emphasis, avatar initials, highlights |
| Accent deep | `#5b3fa0` | Avatar backgrounds, muted accent fills |
| Text primary | `#f4f1fb` | Near-white, slight violet warmth |
| Text muted | `#a59ebd` | Secondary labels |
| Text tertiary | `#6f6886` | Hints, captions |

### Semantic colors (tuned to the violet world)
| Meaning | Hex | Used for |
|---------|-----|----------|
| Received / saved | `#46d6a0` | Cool green — owed money marked received, tax saved, positive deltas |
| Owed / pending | `#f5b45a` | Amber — outstanding tips owed (until checked received) |
| Over / deduction | `#f87171` | Red — paycheck deductions, negative deltas, over-target |

State pattern: owed money is amber until checked off as received, then it goes green.

## 2. Light mode

Not yet derived. Open decision — to be mapped in a follow-up Visualizer pass before any light-mode UI is built. Build the system with light/dark from the start (toggle lives in Settings); do not bolt light mode on later. Base/elevated/accent roles map to a violet-on-light scheme TBD.

## 3. Typography (three-font system, each with a distinct job)

| Font | Role | Notes |
|------|------|-------|
| Bricolage Grotesque | Display — screen titles, the wordmark | The characterful one; carries app personality |
| Space Grotesk | All numbers | Tabular figures (`font-feature-settings: 'tnum'`) so money aligns in columns |
| Hanken Grotesk | Body + UI labels | Clean, warm, uncommon |

- Not Karla (the hauler app's font) anywhere.
- All available via Google Fonts.
- Numbers always Space Grotesk with tabular figures — important for a financial app.

## 4. Shape & layout tokens

| Token | Value |
|-------|-------|
| Card radius | 16px |
| Inner/tile radius | 12px |
| Pill radius | 999px |
| Phone-frame radius (mockups) | 32px |
| Card padding | 14–16px |
| Stat-tile padding | 10–11px |
| Grid gap | 8px |

- Flat surfaces. Glassy translucency via the glass overlay + hairline borders — no heavy gradients, no neon glow.
- Selected/active card uses a `#9b6dff` (violet) border instead of the hairline.

## 5. Component patterns

- Stat tile: elevated surface `#1e1a2b`, muted 10.5px label, 18px/600 number (Space Grotesk). Grids of 2.
- Hero block: surface card, muted label, large Space Grotesk number (34–40px), delta row with arrow icon + colored % + tertiary "vs last period".
- Filter pills (Dashboard): active = solid violet `#9b6dff` with dark text `#190d33`; inactive = elevated surface with muted text. Leading `ti-adjustments-horizontal` icon on the active/metric pill.
- Ranked bars (Top 5 Weeks, section performance): elevated-surface track, violet `#9b6dff` fill, label + tabular number above.
- Expandable job card: hairline by default, violet border when expanded; colored status dot per job; chevron up/down.
- Enter Job action: solid violet fill, dark text, `ti-arrow-right`.
- Job status dots: violet `#9b6dff`, blue `#6c8cff`, green `#46d6a0`, etc. — one per job for quick identification.
- "Tips only" tag on no-hourly-wage jobs: elevated surface pill, muted text.

## 6. Text-on-color rule

On a violet/colored fill, use the darkest shade of that family for text (e.g. `#190d33` on violet, `#063528` on green, `#3d2606` on amber, `#3d0a0a` on red) — never plain black or generic gray.

## 7. Icons

Tabler outline icons. Common: `ti-chevron-down`, `ti-chevron-up`, `ti-arrow-right`, `ti-arrow-up-right`, `ti-adjustments-horizontal`, `ti-calendar`, `ti-clock`, `ti-settings`, `ti-user`.

## 8. Signature interaction styling

- Custom number pad: violet/dark, large circular keys, amount displayed large above, confirm below. OS keyboard suppressed. This is the signature nightly interaction.
- Expand-in-place cards: same background stretched taller to reveal fields/totals; used on All Jobs and Shift Entry.

---
name: Streaming Duo
description: Netflix sync for two people, read as two circles and a screen.
colors:
  duo-blue: "#2E5BEF"
  duo-blue-hover: "#2850E0"
  duo-blue-press: "#2148CF"
  duo-blue-light: "#8FA8FF"
  duo-blue-tint: "rgb(46 91 239 / 0.16)"
  duo-purple: "#7B4DFF"
  duo-purple-light: "#B9A2FF"
  duo-purple-deep: "#2A2152"
  duo-purple-sunk: "rgb(11 13 23 / 0.32)"
  duo-yellow: "#FFC93C"
  duo-yellow-light: "#FFD872"
  duo-yellow-tint: "rgb(255 201 60 / 0.12)"
  duo-overlap: "#161BEF"
  duo-bg: "#0B0D17"
  duo-surface: "#141729"
  duo-surface-2: "#1C2038"
  duo-border: "#2A2F4D"
  duo-border-strong: "#5B6394"
  duo-text: "#EEF0FA"
  duo-text-2: "#9AA0BF"
  duo-on-color: "#FFFFFF"
  duo-on-yellow: "#0B0D17"
  duo-selection: "rgb(46 91 239 / 0.45)"
typography:
  headline:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title-sm:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body-lg:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
  caption:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.3
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "0.06em"
rounded:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.duo-blue}"
    textColor: "{colors.duo-on-color}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "48px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.duo-blue-hover}"
  button-primary-active:
    backgroundColor: "{colors.duo-blue-press}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.duo-text}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
    width: "100%"
  button-secondary-hover:
    backgroundColor: "{colors.duo-surface}"
  button-light:
    backgroundColor: "{colors.duo-on-color}"
    textColor: "{colors.duo-purple-deep}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  button-light-hover:
    backgroundColor: "{colors.duo-text}"
  button-light-copied:
    backgroundColor: "{colors.duo-purple-deep}"
    textColor: "{colors.duo-on-color}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.duo-text-2}"
    rounded: "{rounded.md}"
    size: "44px"
  icon-button-hover:
    backgroundColor: "{colors.duo-surface-2}"
    textColor: "{colors.duo-text}"
  send-button:
    backgroundColor: "{colors.duo-blue}"
    textColor: "{colors.duo-on-color}"
    rounded: "{rounded.pill}"
    size: "44px"
  send-button-disabled:
    backgroundColor: "{colors.duo-surface-2}"
    textColor: "{colors.duo-text-2}"
  input:
    backgroundColor: "{colors.duo-surface}"
    textColor: "{colors.duo-text}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  input-composer:
    backgroundColor: "{colors.duo-surface}"
    textColor: "{colors.duo-text}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  tab:
    textColor: "{colors.duo-text-2}"
    typography: "{typography.body}"
    padding: "0 12px"
    height: "44px"
  tab-selected:
    textColor: "{colors.duo-text}"
  badge-highlight:
    backgroundColor: "{colors.duo-yellow}"
    textColor: "{colors.duo-on-yellow}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  avatar-me:
    backgroundColor: "{colors.duo-blue}"
    textColor: "{colors.duo-on-color}"
    rounded: "{rounded.pill}"
    size: "32px"
  avatar-them:
    backgroundColor: "{colors.duo-purple}"
    textColor: "{colors.duo-on-color}"
    rounded: "{rounded.pill}"
    size: "32px"
  invite-card:
    backgroundColor: "{colors.duo-purple}"
    textColor: "{colors.duo-on-color}"
    rounded: "{rounded.lg}"
    padding: "16px"
  invite-link-well:
    backgroundColor: "{colors.duo-purple-sunk}"
    textColor: "{colors.duo-on-color}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  sync-block:
    backgroundColor: "{colors.duo-surface}"
    textColor: "{colors.duo-text}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  sync-block-held:
    backgroundColor: "{colors.duo-yellow}"
    textColor: "{colors.duo-on-yellow}"
  bubble-me:
    backgroundColor: "{colors.duo-blue}"
    textColor: "{colors.duo-on-color}"
    typography: "{typography.body}"
    rounded: "16px 6px 16px 16px"
    padding: "8px 12px"
  bubble-them:
    backgroundColor: "{colors.duo-purple-deep}"
    textColor: "{colors.duo-text}"
    typography: "{typography.body}"
    rounded: "6px 16px 16px 16px"
    padding: "8px 12px"
  hold-notice:
    backgroundColor: "{colors.duo-yellow}"
    textColor: "{colors.duo-on-yellow}"
    typography: "{typography.small}"
    rounded: "{rounded.md}"
    padding: "12px"
  fab:
    backgroundColor: "{colors.duo-surface}"
    rounded: "{rounded.pill}"
    size: "56px"
  fab-badge:
    backgroundColor: "{colors.duo-purple}"
    textColor: "{colors.duo-on-color}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "22px"
---

# Design System: Streaming Duo

## Overview

**Creative North Star: "Two Circles and a Screen"**

Everything reads as two circles and a screen: blue is me, purple is the other person, and the state of the session lives in how those two circles overlap. The world was pinned by the author's brief for v2: the palette, Plus Jakarta Sans (bundled locally) and the logo are user decisions, not suggestions, and are not open to substitution by later passes. The logo is the D de Duo: a blue stem (me) and a purple bowl (the other person) form a stencil D, with a yellow play crossing the split between them. The author chose it on 2026-11-10 through the logo-design skill to replace the v2 two-circle mark; masters and usage rules live in docs/logo/.

The system serves two tight surfaces: a 360px extension popup and a 380px chat column docked beside the Netflix player (the player shrinks; the chat never covers the video). Both sit on a near-black ink ground with two stepped surfaces and 1px hairlines, so the video stays the brightest thing on screen. Density is compact but never cramped: a 4px spacing scale, 44px minimum targets, and one solid color field per state at most. It rejects the generic watch-party panel: dark with neon glow and a chat floating over the picture.

Color is semantic before it is decorative. A glance must answer "who did what" and "are we together": blue marks me and my actions, purple marks the other person and the room, yellow is reserved for the few things that need attention, and neutrals carry everything else.

**Key Characteristics:**
- Ink ground (#0B0D17) with two surface steps and 1px hairlines; no gradients anywhere.
- Person-coded color: blue = me, purple = the other person / the room, yellow = highlight with dark text.
- Signature overlap meter: circle distance encodes sync, shared by the mark, the popup sync block and the chat header.
- Plus Jakarta Sans, 800 for titles, 400 to 600 for body, tabular numerals for every time and count.
- Stroke icons at 1.75 on a 24 grid; 44px minimum targets; reduced motion respected.
- Pixel units throughout, on purpose: the chat lives in a Shadow DOM inside netflix.com, where rem is unreliable.

## Colors

A cool ink palette with two saturated person colors and one warm highlight, used as signals rather than decoration.

### Primary
- **Duo Blue** (duo-blue): me. Primary buttons, my chat bubbles, my avatar, the selected-tab underline, the send button, and my circle in the meter. Hover darkens to Duo Blue Hover, press to Duo Blue Press, so white text stays AA.
- **Pale Signal Blue** (duo-blue-light): blue as text or line on dark: my name in the chat, "você", the connected dot, the focus ring, the caret.
- **Blue Tint** (duo-blue-tint): the 3px field focus wash only.

### Secondary
- **Duo Purple** (duo-purple): the other person and the room. Solid fill of the invite card (it is what goes to the other person), other people's avatars, the unread badge on the floating button, the room circle in the meter.
- **Lavender Signal** (duo-purple-light): purple as text on dark: the other person's name, room codes, event-divider names and icons, the link hint icon.
- **Night Plum** (duo-purple-deep): the other person's chat bubbles, and the text color of the light button on the purple card.
- **Sunk Well** (duo-purple-sunk): the recessed invite-link field inside the purple card.

### Tertiary
- **Highlight Yellow** (duo-yellow): highlights only. HOST and "breve" / "Em breve" badges, the hold notice in the chat, the held state of the popup sync block, the connecting/reconnecting dot, the invalid-field border. Always carries On Yellow ink text.
- **Soft Yellow** (duo-yellow-light): yellow as text on dark: inline field errors, drift and offline status, "reconectando".
- **Yellow Tint** (duo-yellow-tint): the "Em breve" icon tile and placeholder score chips in the Sugestões tab.
- **Overlap Indigo** (duo-overlap): the multiply of blue over purple. Appears only in the lens of the mark and the meter.

### Neutral
- **Ink** (duo-bg): page ground for popup and chat panel; also the 2px gap ring of the focus ring and the unread-badge border.
- **Surface** (duo-surface): inputs, the sync block, the floating button, secondary-button hover.
- **Surface Raised** (duo-surface-2): icon-button hover, notice icon tiles, the "new messages" pill, disabled send.
- **Hairline** (duo-border): every 1px divider: header bottom, chat panel left edge, composer top, event-divider rules, kbd outline.
- **Field Line** (duo-border-strong): input and secondary-button outlines, 3:1 against the surfaces.
- **Paper Text** (duo-text): primary text. **Muted Text** (duo-text-2): secondary text, placeholders, timestamps, idle tabs and icon buttons.
- **On Color** (duo-on-color): text on solid blue and purple. **On Yellow** (duo-on-yellow): text on yellow.

### Named Rules
**The Who-Is-Who Rule.** Blue is always me, purple is always the other person or the room. Never swap them, never use one for the other's content, and never introduce a third person color.

**The Yellow Is an Alarm Bell Rule.** Yellow appears only for HOST, waiting/holding, "em breve" and field errors, always with ink text on the solid fill. If it is not asking for attention, it is not yellow.

**The Lens-Only Rule.** Overlap Indigo exists only where the meter's two circles intersect. It is never a UI color, and the logo does not use it.

## Typography

**Display Font:** Plus Jakarta Sans (variable 200 to 800, bundled locally as woff2; fallback system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** Plus Jakarta Sans
**Label/Mono Font:** none distinct; tabular numerals stand in for mono on times and counts.

**Character:** One geometric-humanist family carries everything: extra-bold and slightly tight for titles, plain and open for conversation. The typeface is the author's choice and is not substitutable.

### Hierarchy
- **Headline** (800, 22px, 1.15, -0.02em): popup view headings ("Comece uma sessão") and the episode time in the sync block.
- **Title** (800, 17px, 1.15, -0.02em): the invite card title.
- **Title Small** (800, 15px, 1.3, -0.02em): the brand name in the popup header and the chat header title.
- **Body Large** (400, 15px, 1.5): input text and button labels (buttons at 700, secondary at 600).
- **Body** (400, 14px, 1.5): ledes, member names (600), chat bubbles (at 1.3 leading), tabs (600).
- **Small** (600, 13px): field labels, section titles (700), hints (400), the hold notice.
- **Caption** (500, 12px, 1.3): chat status line, message meta, event dividers, sync detail, invite link.
- **Label** (800, 11px, 0.06em, uppercase): pill badges and the unread count.

### Named Rules
**The Tabular Time Rule.** Every timestamp, episode time, room code and count uses tabular numerals so values never jitter as they update.

**The Two-Weight Voice Rule.** Titles speak at 800 with -0.02em tracking; reading text stays at 400 to 600. Nothing in between is used for headings.

## Layout

Two fixed-width columns. The popup is 360px wide with 16px panel padding and a vertical stack at 16px gaps; views keep a 300px minimum height while loading so the popup never jumps. The chat is a 380px full-height column docked at the right edge of the player (320px when the window is 1100px wide or less); the player shrinks to make room. When it cannot dock, the panel floats as an overlay and gains the float shadow. Collapsed, it becomes a floating button centered vertically 16px from the right edge.

Spacing runs on a 4px scale (4, 8, 12, 16, 24, 32). Headers use 12 to 16px padding with a hairline below; the chat log uses 16px padding, 4px between grouped bubbles and 12px between message groups. The chat header is a two-row grid: meter and title on row one, a single-line status under both, actions centered across both rows.

All sizes are pixels by decision, because the chat renders inside a Shadow DOM on netflix.com, where the host page's root font size cannot be trusted.

## Elevation & Depth

Depth is tonal first: ink ground, Surface, Surface Raised, separated by 1px hairlines. Shadows are soft, black, offset downward, and reserved for elements that physically sit above something: the primary button, the "new messages" pill, the floating chat panel and the floating button.

### Shadow Vocabulary
- **Raised** (`box-shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 6px 16px rgb(0 0 0 / 0.28)`): primary button and the jump-to-new-messages pill.
- **Float** (`box-shadow: 0 4px 12px rgb(0 0 0 / 0.4), 0 16px 40px rgb(0 0 0 / 0.45)`): the chat panel in overlay mode and the collapsed floating button.
- **Focus Ring** (`box-shadow: 0 0 0 2px #0B0D17, 0 0 0 4px #8FA8FF`): keyboard focus on buttons, icon buttons, send, jump pill and floating button. On the purple card the ring becomes purple gap plus white.

### Named Rules
**The No-Glow Rule.** Shadows are black and offset; nothing emits light. Zero-offset colored halos appear only as focus indicators (the focus ring and the 3px blue tint on a focused field), never as decoration on resting elements.

## Shapes

Soft rounded rectangles and true circles. Controls, fields, the sync block and notices use 12px corners; the invite card uses 16px; small inner pieces (invite-link well, copy button, tab tops) use 8px; kbd keys and ghost posters 6px. Badges, the chat composer field and the jump pill are full pills. Avatars, the send button, the floating button and the meter are circles: the circle stands for a person (avatars, the meter), so person-bearing elements stay round.

Chat bubbles are 16px rounded with one 6px corner pointing to the speaker (top right for mine, top left for theirs); continuation bubbles within a group drop the pointer and are fully 16px.

## Components

### Buttons
Confident and flat, with one solid color per screen.
- **Shape:** gently rounded (12px); full width in the popup.
- **Primary:** Duo Blue fill, white 15px/700 label, 48px tall, Raised shadow. One per state ("Criar sala", "Abrir a Netflix", "Recarregar aba"). Busy state shows a 16px spinning ring before the label.
- **Hover / Focus / Active:** hover darkens to #2850E0, press to #2148CF with a 1px downward nudge; focus adds the Focus Ring. Disabled at 60% opacity.
- **Secondary:** transparent with a Field Line outline, 44px, 600 label; hover lifts to Surface with a Muted Text outline. Used for the quiet exit ("Sair da sala").
- **Light (on purple):** white fill with Night Plum text, 8px corners, fixed width so "Copiado!" fits without moving the link; copied state inverts to Night Plum fill with white text.
- **Icon button:** 44px square, 12px corners, Muted Text icon, Surface Raised on hover.
- **Send:** 44px blue circle with a paper-plane stroke icon; hover/press as primary with a 0.95 press scale; disabled falls to Surface Raised and Muted Text.

### Chips
- **Pill badge:** 11px, 800, uppercase, 0.06em tracking, 2px 8px padding. The yellow variant (HOST, "breve", "Em breve") is the only one in use, always with ink text.
- **Unread badge:** 22px purple pill on the floating button with a 2px ink border and tabular count.

### Cards / Containers
- **Invite card:** solid Duo Purple, 16px corners, 16px padding, white text; the link sits in a recessed Sunk Well beside the light Copy button.
- **Sync block:** Surface fill, 12px corners, 12px 16px padding; meter, state title and detail, episode time right-aligned. Drift turns the title Soft Yellow; held turns the whole block solid yellow with ink text.
- **Shadow Strategy:** cards are flat; see Elevation & Depth.

### Inputs / Fields
- **Style:** Surface fill, 1px Field Line outline (3:1), 44px tall, 12px corners in the popup; the chat composer uses the same outline as a full pill. Blue caret.
- **Hover:** outline lightens to Muted Text.
- **Focus:** outline turns Duo Blue plus a 3px Blue Tint wash.
- **Error:** outline turns Highlight Yellow; a 13px/500 Soft Yellow message with a 16px alert icon sits below.

### Navigation
- **Tabs:** 14px/600 Muted Text, 44px tall, 12px side padding; hover and selected go to Paper Text; the selected tab carries a 2px Duo Blue pill underline sitting on the header hairline. Focus is an inset 2px Pale Signal Blue ring.

### Avatars and member rows
- **Avatar:** 32px circle with the uppercase initial at 14px/800; blue for me, purple for others. Member rows put the name at 14px/600, "você" in Pale Signal Blue, and the HOST badge pushed to the right.

### Chat conversation
- **Bubbles:** mine right-aligned in Duo Blue with white text, theirs left-aligned in Night Plum with Paper Text; max 85% width, 8px 12px padding, 14px at 1.3. Consecutive messages from the same person within 2 minutes group under one name and time line.
- **Event dividers:** 12px Muted Text centered between two hairlines; the person's name (700) and the event icon take that person's light tint (Pale Signal Blue or Lavender Signal).
- **Hold notice:** solid yellow strip above the composer, 12px corners, 13px/600 ink text, with an hourglass icon that tips every 2.4s.
- **Floating button:** 56px Surface circle with the mark, Hairline border, Float shadow, 70% opacity at rest; full opacity and Field Line border on hover, focus or unread; 1.04 scale on hover.

### Overlap Meter (signature)
Two r=10 circles in a 56×28 viewBox: blue for me, purple for the room, with an Overlap Indigo lens clipped to the intersection and a yellow play triangle in it. Circle centers encode the session state and transition over 360ms:
- **Synced** (also the host's "lead" state in the popup): centers at 23 / 33, lens and yellow play visible.
- **Waiting** for a reference: 20 / 36, the room circle at 45% opacity, no play.
- **Held** while someone loads: 17 / 39 (a 2px gap), both circles nudging ±2px toward each other on a 1.6s loop, no play.
- **Drift:** center distance scales from 22 (2px gap) at 1.5s of drift to 26 (6px gap) at 10s or more, around center 28, no play.
- **Offline:** 15 / 41, both circles at 45% opacity.

It appears in the popup sync block and the chat header. The circles belong to the meter and to person-bearing elements; the logo is a separate drawing (below).

### Brand Mark (D de Duo)
A stencil D: the blue stem is me, the purple bowl is the other person, and the yellow play crosses the 1-unit split between them, held off both halves by an even gap. Three drawings, never scaled across their ranges:
- **Master** (256 grid, mark 168×176): 48px and up, the extension's 48/128 icons, docs. File: `extension/assets/logo.svg`.
- **Medium cut** (8-unit grid, 1px at 28px tall): 24 to 47px. The popup header and the chat's floating button draw it inline at 26×28.
- **Small cut** (16-unit grid, 1px at 16px): the 16px toolbar icon only.
One colour uses the knockout version (the play becomes the D's open counter); white on dark uses a version with gaps opened by one unit. Full kit, lockups and rules: `docs/logo/`.

## Do's and Don'ts

### Do:
- **Do** color by person: blue (#2E5BEF) for me and my actions, purple (#7B4DFF) for the other person and the room.
- **Do** keep yellow (#FFC93C) for HOST, holding/waiting, "em breve" and field errors, always with ink text (#0B0D17) on the fill.
- **Do** keep every interactive target at 44px or larger; extend small visuals with an invisible hit area (as the 32px jump pill does).
- **Do** draw icons as 24-grid strokes at 1.75 width with round caps and joins, inline SVG at 20px (16px small); the 12px event-divider icons step up to a 2 stroke to hold their weight.
- **Do** use tabular numerals for times, room codes and counts.
- **Do** express sync through the overlap meter's circle distance rather than adding new status widgets.
- **Do** respect prefers-reduced-motion: animations and transitions collapse to 1ms.
- **Do** size in px from the tokens; the Shadow DOM inside netflix.com makes rem unreliable.

### Don't:
- **Don't** use gradients of any kind.
- **Don't** add glow or zero-offset colored halos to resting elements; colored rings are for keyboard and field focus only.
- **Don't** put colored stripes on the side of cards or messages.
- **Don't** use emojis as icons.
- **Don't** use Overlap Indigo (#161BEF) outside the meter lens.
- **Don't** put the chat over the video; it docks beside the player, and only future quick reactions may overlay the picture.
- **Don't** substitute the palette, Plus Jakarta Sans or the D de Duo logo; they are the author's decisions.

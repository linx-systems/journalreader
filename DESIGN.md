---
name: Journal Reader
description: Native Linux desktop app for reading and filtering systemd journal logs
colors:
  light-background: "#ffffff"
  light-surface: "#f9fafb"
  light-text: "#111827"
  light-text-muted: "#6b7280"
  light-border: "#e5e7eb"
  light-accent: "#1d4ed8"
  light-accent-hover: "#1e40af"
  dark-background: "#030712"
  dark-surface: "#111827"
  dark-text: "#f9fafb"
  dark-text-muted: "#9ca3af"
  dark-border: "#374151"
  dark-accent: "#3b82f6"
  dark-accent-hover: "#60a5fa"
  priority-emerg: "#be123c"
  priority-alert: "#c2410c"
  priority-crit: "#b91c1c"
  priority-err: "#dc2626"
  priority-warning: "#b45309"
  priority-notice: "#0f766e"
  priority-info: "#475569"
  priority-debug: "#6b7280"
typography:
  body:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
  log-message:
    fontFamily: "JetBrains Mono, Fira Code, Monaco, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "20px"
  badge:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: "20px"
rounded:
  sm: "4px"
  md: "8px"
  full: "9999px"
spacing:
  row-x: "12px"
  row-y: "6px"
  column-gap: "12px"
  panel: "16px"
components:
  button-primary:
    backgroundColor: "{colors.light-accent}"
    textColor: "{colors.light-background}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  button-primary-hover:
    backgroundColor: "{colors.light-accent-hover}"
  button-secondary:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  log-row:
    textColor: "{colors.light-text}"
    padding: "6px 12px"
    height: "33px"
  log-header:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-text-muted}"
    height: "36px"
  priority-badge:
    rounded: "{rounded.sm}"
    padding: "0 6px"
    typography: "{typography.badge}"
---

# Design System: Journal Reader

The values in this file come from `src/lib/theme.ts`, `tailwind.config.js` and `src/index.css`.

## Overview

**Creative North Star: "The Quiet Console"**

Journal Reader is a tool for reading many lines fast. The log table is the product; every other surface supports it. The interface stays neutral and dense so that colour carries one meaning: how severe an entry is.

The app ships eight built-in themes and lets people build their own. Every colour in a component therefore comes from a CSS variable that `ThemeProvider` sets on `<html>`. Components never hard-code a palette colour for meaning.

**Key Characteristics:**
- Dense rows with an aligned grid, readable at a glance
- Severity colour as the only loud colour
- One accent for selection, focus and primary actions
- Flat surfaces separated by 1px borders
- Follows the system light or dark preference by default

## Colors

A neutral grey base with one blue accent and an eight-step severity scale.

### Primary
- **Signal Blue** (#1d4ed8 light, #3b82f6 dark): selected row ring, active toggles, focus outline, primary buttons, links. The light value is darker than Tailwind blue-500 so that accent text reaches 4.5:1 on white and on its own 20% tint.

### Neutral
- **Paper** (#ffffff) and **Ink Night** (#030712): page background.
- **Surface** (#f9fafb light, #111827 dark): sidebar, header rows, expanded log rows.
- **Text** (#111827 light, #f9fafb dark): body and log messages.
- **Muted Text** (#6b7280 light, #9ca3af dark): labels, timestamps, units, placeholders.
- **Hairline** (#e5e7eb light, #374151 dark): every divider and border.

### Severity scale
Each journald priority has a foreground and a background token, `--color-priority-*` and `--color-priority-bg-*`. Light values are listed in the frontmatter. Dark themes use the lighter variant of each hue on a 16% tint.

| Priority | Hue | Light | Dark |
|---|---|---|---|
| 0 emerg | rose | #be123c | #fb7185 |
| 1 alert | orange | #c2410c | #fb923c |
| 2 crit | red | #b91c1c | #f87171 |
| 3 err | red | #dc2626 | #f87171 |
| 4 warning | amber | #b45309 | #fbbf24 |
| 5 notice | teal | #0f766e | #2dd4bf |
| 6 info | slate | #475569 | #cbd5e1 |
| 7 debug | grey | #6b7280 | #9ca3af |

### Named Rules
**The Severity Owns Colour Rule**. Red, orange and amber mean err, alert and warning. Nothing else in the log view uses them, and no theme may shift a hue to another level.

**The Variable Only Rule**. Components use `bg-accent`, `text-priority-err`, `bg-theme-secondary` and the other theme tokens. Tailwind palette classes such as `text-green-600` do not follow custom themes.

## Typography

**Body Font:** system-ui, with -apple-system and sans-serif as fallback
**Mono Font:** JetBrains Mono, with Fira Code, Monaco and Consolas as fallback

**Character:** the system face keeps the chrome native to the desktop. Mono is reserved for machine text: log messages, unit names, IDs and paths.

### Hierarchy
- **Title** (500, 1rem): panel and dialog headings.
- **Body** (400, 14px, 1.5): controls and prose. Themes can change size and family.
- **Log message** (400 mono, 13px, 20px): one line per row, truncated with an ellipsis. The expanded view wraps.
- **Label** (500, 12px): column headers, field labels, timestamps.
- **Badge** (500, 11px, 20px): priority badges.

Numbers that line up in columns use `tabular-nums`: timestamps, counts, PIDs, the error rate.

## Layout

The window has a sidebar with filters on the left and the log area on the right. The log area holds a tab bar, a toolbar and the log table or the statistics view.

The log table header and every row share one CSS grid, `.log-grid` in `src/index.css`:

`0.875rem 7.25rem 4.25rem minmax(0, 12rem) minmax(0, 1fr)` with a 12px column gap.

The columns are chevron, time, level, unit and message. The log area is a size container. Below 640px of its own width the unit column and the date part of the timestamp disappear, so the message keeps its room. This also covers split view, where each panel is narrow.

Rows are 33px high and virtualised. Panels and cards use 16px padding.

## Elevation & Depth

The system is flat. Surfaces separate through a background step, from Paper to Surface, and a 1px hairline. Shadows appear only on floating layers: menus, popovers, dialogs and toasts, using `shadow-lg` or `shadow-xl`. The selected log row uses an inset 1px accent ring and a 10% accent tint.

## Shapes

- 4px (`rounded`): badges, chips, small buttons, inputs in dense areas.
- 8px (`rounded-lg`): toolbar buttons, cards, dialogs.
- Full circle: status dots and toggles.

Borders are 1px in the hairline colour.

## Components

### Log row
The signature component. Time shows as `Today 09:59:31` or `Dec 4 09:59:31`; the full date and relative time sit in the tooltip. The badge carries the priority name in its severity colours. Click toggles the detail view with the full message, a Copy button and the metadata list: time, priority, unit, identifier, PID, UID, host, executable, command and boot ID.

### Buttons
- **Shape:** 8px radius, 1px hairline border.
- **Primary:** accent background, white text.
- **Secondary:** page background, text colour, hover moves to Surface.
- **Compact:** in table headers, 24px high with 12px text, such as Export.

### Chips and toggles
Quick filters, time ranges and granularity use 4px chips on Surface. The selected chip gets a 20% accent tint, accent text and a 50% accent ring.

### Inputs
Hairline border, page background, 8px radius. Placeholders use Muted Text. Focus shows a 2px accent outline.

### Status banners
Success and error messages under the table header use the notice and err severity tokens, so every theme colours them.

### Charts
Charts read their colours from the active theme through `useChartColors()` in `src/lib/chartTheme.ts`. Normal volume is info at 55% opacity, warnings amber, errors red. Grid lines are horizontal only. The priority chart is a donut without slice labels.

## Do's and Don'ts

### Do:
- **Do** take every colour from a theme variable or a Tailwind token mapped to one.
- **Do** put new log columns into `.log-grid` so the header and rows stay aligned.
- **Do** check accent and muted text against 4.5:1 on both background tones.
- **Do** use `tabular-nums` for any number in a column.

### Don't:
- **Don't** use Tailwind palette colours such as `bg-green-100` for meaning. They ignore the chosen theme.
- **Don't** use severity hues for decoration or for anything that is not a priority.
- **Don't** add shadows to resting surfaces.
- **Don't** show relative times in the table. They wrap and change while you read.

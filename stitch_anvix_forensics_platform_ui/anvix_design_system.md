---
name: "ANVIX — Digital Forensic Intelligence"
description: "Enterprise dark-mode design system for AI-powered digital forensics, deepfake detection, and media evidence analysis."
---

## Overview

**ANVIX** (*Uncover What Isn't Visible.*) is an enterprise-grade AI cybersecurity and digital forensics platform built for forensic analysts, trust & safety teams, investigative journalists, and legal compliance units.

The interface conveys **precision, authority, and forensic clarity**. It pairs deep obsidian-navy surfaces (`#0B1120`, `#111827`, `#172033`) with calibrated cobalt blue (`#2563EB`) for primary actions and crisp cyan (`#06B6D4`) reserved for active forensic telemetry, scan highlights, and high-signal indicators.

Design style: **Enterprise Technical / Modern Dark**. High-legibility typography (`Inter` + `JetBrains Mono`), 1px structural borders (`#263449`), subtle elevation through tonal surface stepping rather than heavy drop shadows, and zero decorative neon or gaming aesthetics.

### Do's and Don'ts

- **Do** use inline `<svg>` Lucide-style 1.75px stroke line icons (`stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"`). Do not load or use Material Symbols or emoji icons.
- **Do** use subtle blue/cyan gradients (`#2563EB` to `#06B6D4`) sparingly—only on primary forensic scan CTAs, active analysis progress bars, and key brand marks.
- **Do** apply `tabular-nums` to all confidence scores, timestamps, SHA-256 hashes, frame indices, and table metrics.
- **Don't** use neon glow blobs, pulsing decorative dots, glassmorphism `backdrop-blur` on content cards, or `bg-clip-text` gradient headlines.
- **Don't** use pure `#000000` backgrounds or uncalibrated mid-tone text on dark cards.

## Colors

The palette uses deep slate-navy surfaces to minimize eye strain during long forensic reviews while preserving WCAG AA contrast for every data point and status badge.

- **Primary (`#2563EB`)**: Cobalt blue for primary actions, active navigation states, and primary interactive controls.
- **Accent (`#06B6D4`)**: Calibrated cyan for forensic scan indicators, waveform/spectral telemetry, and subtle primary gradients.
- **Surfaces**: Three-tier dark surface hierarchy — `#0B1120` (app canvas), `#111827` (persistent sidebar & topbar), `#172033` (cards & evidence panels), separated by `#263449` 1px borders.
- **Semantic Status**: Strict functional use only — emerald for *Authentic / Verified*, amber for *Suspicious / Needs Review*, and crimson for *Manipulated / Deepfake Detected*.

```yaml
colors:
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  primary-container: "#1E3A8A"
  on-primary-container: "#DBEAFE"
  accent: "#06B6D4"
  on-accent: "#0B1120"
  accent-container: "#083344"
  on-accent-container: "#CFFAFE"
  surface: "#0B1120"
  on-surface: "#F8FAFC"
  on-surface-muted: "#94A3B8"
  surface-sidebar: "#111827"
  on-surface-sidebar: "#F8FAFC"
  surface-card: "#172033"
  on-surface-card: "#F8FAFC"
  surface-elevated: "#1E293B"
  on-surface-elevated: "#F8FAFC"
  border: "#263449"
  border-subtle: "#1E293B"
  success: "#10B981"
  on-success: "#052E16"
  success-container: "#064E3B"
  on-success-container: "#A7F3D0"
  warning: "#F59E0B"
  on-warning: "#451A03"
  warning-container: "#451A03"
  on-warning-container: "#FDE68A"
  error: "#EF4444"
  on-error: "#1C1C1C"
  error-container: "#450A0A"
  on-error-container: "#FECACA"
```

## Typography

**Inter** serves as the universal UI and data typography, chosen for its crisp tabular numerals and high legibility at small sizes. **JetBrains Mono** is paired for forensic hashes (SHA-256), EXIF/FFprobe metadata keys, frame timestamps, and API tokens.

Icons: Inline SVG Lucide-style 1.75px stroke line icons (no icon fonts).

```yaml
typography:
  display-md:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Inter"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first enterprise application shell:
- **Fixed Left Sidebar**: `256px` (`w-64`) on desktop (`lg:`), collapsible drawer on tablet/mobile, anchored to `#111827` (`surface-sidebar`) with a `1px` right border (`border`).
- **Top Navigation Bar**: `64px` (`h-16`) sticky header with page title, global evidence/case search, notification indicator, and analyst profile.
- **Main Content Area**: Fluid 12-column grid with `24px` (`gutter-lg`) page padding on desktop (`16px` on mobile) and `20px–24px` grid gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through **tonal surface stepping** and **1px crisp borders (`#263449`)** rather than heavy drop shadows. Cards sit on `#172033` (`surface-card`) over the `#0B1120` (`surface`) canvas with subtle `0 1px 2px rgba(0, 0, 0, 0.25)` depth. Interactive hover states elevate subtly to `#1E293B` (`surface-elevated`).

## Shapes

Clean, technical corner radii calibrated for enterprise SaaS: `8px` (`DEFAULT`) for buttons, inputs, and badges; `12px` (`md`) for evidence cards, charts, and tables; `16px` (`lg`) for primary upload dropzones and modals; `9999px` (`full`) for status pills and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, deterministic, and restrained. Interactive controls transition color and border states in `120ms` (`ease-out`). Drawers and modal panels enter over `200ms` with deceleration. No decorative looping animations; progress bars and forensic scan indicators animate only during active state changes.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone**: Precise, objective, forensic, and calm. Never sensationalize ("SHOCKING FAKE!"). Use clinical forensic terminology: *Manipulation Detected*, *Synthetic Artifact*, *Authentic Media*, *Metadata Anomaly*, *Confidence Score*.
- **Capitalisation**: Title Case for page titles and navigation items; Sentence case for descriptions, table cells, and helper text.
- **Action Labels**: Specific verb-noun pairs (*Run Forensic Scan*, *Export PDF Dossier*, *Invite Analyst*, *Revoke API Key*).
- **Numbers & Dates**: ISO-style or unambiguous UTC timestamps (`2026-11-29 14:32 UTC`), percentages to one decimal place (`96.4%`), and truncated SHA-256 hashes (`8f4a...9c2e`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

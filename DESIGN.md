---
name: Muni-Muni Resort Booking
description: A warm, editorial tropical sanctuary interface for customer stay discovery, reservations, and booking management.
colors:
  background: '#f8f6ed'
  sand: '#e8d7b7'
  surface: '#ffffff'
  surface-muted: 'rgba(246, 251, 255, 0.82)'
  foreground: '#162033'
  foreground-soft: 'rgba(22, 32, 51, 0.78)'
  foreground-muted: 'rgba(22, 32, 51, 0.55)'
  border: 'rgba(22, 32, 51, 0.20)'
  border-soft: 'rgba(22, 32, 51, 0.16)'
  primary: '#00a9d8'
  primary-hover: '#0091b8'
  primary-soft: 'rgba(0, 169, 216, 0.16)'
  ocean: '#1470af'
  success: '#166534'
  success-soft: '#f0fdf4'
  warning: '#92400e'
  warning-soft: '#fffbeb'
  destructive: 'rgba(179, 66, 0, 0.92)'
  destructive-soft: '#fff6f6'
  info: '#075985'
  info-soft: '#f0f9ff'
  expired: '#c2410c'
  expired-soft: '#fff7ed'
  status-neutral: '#475569'
  status-neutral-soft: '#f1f5f9'
  code-bg: '#f1e8d7'
typography:
  display:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontSize: '56px'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-1.68px'
  headline:
    fontFamily: 'Playfair Display, Georgia, serif'
    fontSize: '24px'
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: '-0.24px'
  body:
    fontFamily: 'Montserrat, system-ui, sans-serif'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: '0.18px'
  eyebrow:
    fontFamily: 'Montserrat, system-ui, sans-serif'
    fontSize: '12px'
    fontWeight: 600
    letterSpacing: '0.20em'
    textTransform: 'uppercase'
  label:
    fontFamily: 'Montserrat, system-ui, sans-serif'
    fontSize: '13px'
    fontWeight: 500
    lineHeight: 1.35
rounded:
  xs: '4px'
  control: '10px'
  group: '10px'
  surface-muted: '14px'
  dialog: '18px'
  surface: '20px'
  pill: '9999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  2xl: '48px'
components:
  button-primary:
    background: 'linear-gradient(135deg, #00a9d8 0%, #0091b8 100%)'
    textColor: '#ffffff'
    rounded: '{rounded.control}'
    padding: '10px 16px'
  button-secondary:
    backgroundColor: '#ffffff'
    borderColor: '{colors.border}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.control}'
    padding: '10px 16px'
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.surface}'
    padding: '20px'
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
---

# Design System: Muni-Muni Resort Booking

## Overview

**Creative North Star: "Tropical Sanctuary & Effortless Journey"**

The customer booking experience is warm, welcoming, and editorial, reflecting the relaxed coastal sanctuary of Muni-Muni Resort. It guides guests effortlessly from package exploration to availability checking, reservation creation, and payment verification.

While the admin dashboard operates as a compact, high-density workspace ("Calm Operations"), the booking experience embraces a more spacious, tactile composition: warm sand tones, evocative serif headlines (Playfair Display), clear geometric interface type (Montserrat), tropical cyan accents, and generous rounded surfaces.

**Key Characteristics:**

- Warm, natural palette grounded in sand, ocean, and coastal sky
- Editorial serif headings paired with clean, geometric sans-serif body copy
- High-contrast, legible typography with transparent communication of dates, deadlines, and pricing
- Tactile, rounded surfaces with soft elevation and gradient brand actions
- Backend-authoritative state display: clear validation feedback, live availability estimates, and explicit status badges

## Colors

The palette is rooted in the natural tones of the resort—warm sand and sunlit waters—with color reserved for brand actions, selection, feedback, and reservation status.

### Primary

- **Tropical Cyan (`#00a9d8`):** The primary interactive brand color used for action gradients, active tabs, focus rings, and highlighted values.
- **Cyan Gradient (`linear-gradient(135deg, #00a9d8 0%, #0091b8 100%)`):** The signature treatment for primary interactive buttons.
- **Cyan Wash (`rgba(0, 169, 216, 0.16)`):** A luminous tint for tags, badges, and active state containers.
- **Resort Ocean (`#1470af`):** Deep ocean tone used for brand banners, package headers, and solid identity cues.

### Neutral & Canvas

- **Sand Soft (`#f8f6ed`):** The soothing application canvas background across all pages.
- **Sand (`#e8d7b7`):** Warm natural accent used for framing, borders, and warm contrast.
- **Working White (`#ffffff`):** Elevated cards, form inputs, dialogs, and primary interactive surfaces.
- **Surface Muted (`rgba(246, 251, 255, 0.82)`):** Light ice-tinted surface for nested summaries, breakdown tables, and grouped metadata.
- **Ink (`#162033`):** High-contrast deep slate for headings, primary text, and prominent borders.
- **Ink Soft (`rgba(22, 32, 51, 0.78)`):** Default comfortable body text and readable descriptions.
- **Ink Muted (`rgba(22, 32, 51, 0.55)`):** Subtle secondary details, metadata, and timestamps.
- **Border Soft (`rgba(22, 32, 51, 0.16)`):** Quiet structural borders and divider lines.
- **Code / Tag Sand (`#f1e8d7`):** Warm neutral container for codes and tags.

### Semantic Status

- **Operational Green (`#166534` / `#f0fdf4`):** Confirmed reservations, verified deposits, and active availability.
- **Attention Amber (`#92400e` / `#fffbeb`):** Pending reservations, awaiting deposit verification, and review warnings.
- **Expired Orange (`#c2410c` / `#fff7ed`):** Lapsed deposit deadlines that require re-booking.
- **Action Red (`rgba(179, 66, 0, 0.92)` / `#fff6f6`):** Rejected submissions, validation errors, and unavailable dates.
- **Information Blue (`#075985` / `#f0f9ff`):** Processing submissions and informational guidance.
- **Slate (`#475569` / `#f1f5f9`):** Cancelled reservations and intentionally closed records.

### Named Rules

**The Meaning Before Decoration Rule.** Use semantic color to communicate state and validation, never to decorate neutral content.

**The Label Stays Rule.** Color reinforces meaning but never replaces the written label; every status includes clear, readable text.

**The Tropical Restraint Rule.** Keep warm sand and white surfaces dominant; reserve vibrant cyan gradients and ocean blue for purposeful actions and primary feedback.

## Typography

- **Display Font:** Playfair Display (with serif fallback)
- **Body Font:** Montserrat (with system-ui sans-serif fallback)

**Character:** Playfair Display introduces coastal sophistication and editorial warmth to major section titles and hero intros. Montserrat brings high legibility, clean geometric structure, and open tracking to dense forms, pricing tables, and guest instructions.

### Hierarchy

- **Display (Hero / Major Headings):** 36px–56px Playfair Display, bold, tightened tracking.
- **Headline (Section / Card Headings):** 20px–24px Playfair Display, semibold to bold.
- **Body:** Default 14px–16px Montserrat interface text, with comfortable 150% line height.
- **Eyebrow:** 12px Montserrat, semibold, with `0.2em` letter-spacing in uppercase for section tags and category anchors.
- **Label:** 13px Montserrat, medium weight, used for form labels and table headers.
- **Error / Helper:** 12px Montserrat, high-contrast, positioned directly beneath the associated control.

### Named Rules

**The Editorial Balance Rule.** Playfair Display is reserved for headings and editorial narrative; all functional controls, inputs, metadata, and pricing use Montserrat.

**The Authoritative Transparency Rule.** Prices, dates (`YYYY-MM-DD`), deadlines (`Asia/Manila`), and required deposit amounts must remain clearly legible without decorative typography.

## Layout

The customer booking SPA uses a responsive inner-page container with a fixed, blurred top navigation bar (`InnerPageHeader`).

- **Maximum Width:** Content centers within a wide `max-w-[1200px]` boundary.
- **Horizontal Padding:** 20px on desktop (`px-5`), responsive to 16px on mobile (`max-[860px]:px-4`).
- **Top Clearance:** Inner pages maintain `pt-28` (`pt-[96px]` on mobile) to clear the fixed navigation bar cleanly.
- **Grid Rhythm:** 8px base rhythm, with 4px for fine adjustments, 16px for card gutters, and 24px–32px between sections.

## Elevation & Depth

Depth is established through warm tonal contrast between the sand background and white surfaces, supported by soft ambient drop shadows.

### Shadow Vocabulary

- **Surface Lift (`shadow-[0_18px_50px_rgba(22,32,51,.1)]`):** A soft, expansive downward shadow for cards and primary content surfaces.
- **Modal Lift (`shadow-[0_24px_64px_rgba(15,23,42,.08)]`):** Extended elevation for dialogs and policy overlays.
- **Button Glow (`hover:shadow-[0_8px_20px_rgba(0,169,216,.28)]`):** Cyan-tinted glow on primary action hover.

**The Tonal First Rule.** Rely on the contrast between the warm sand canvas and crisp white cards before adding heavy shadows.

## Shapes

- **Controls & Buttons:** 10px rounded corners (`rounded-[10px]`) for a soft, tactile feel.
- **Muted Sub-surfaces:** 14px rounded corners (`rounded-[14px]`).
- **Overlays & Dialogs:** 18px rounded corners (`rounded-[18px]`).
- **Primary Surfaces & Cards:** 20px rounded corners (`rounded-[20px]`).
- **Pills & Badges:** Fully rounded (`rounded-full` / `9999px`) for status indicators and filter chips.

## Components

### Buttons

- **Primary Button (`.ui-button .ui-button-primary`):** 13px semibold, vibrant cyan gradient background, white text, 10px rounded corners, and subtle hover glow.
- **Secondary Button (`.ui-button .ui-button-secondary`):** White background, subtle border, ink text, hover state with cyan border and subtle tint.
- **Disabled State:** 50% opacity, non-interactive cursor, no hover animations.

### Form Controls

- **Field Input (`.ui-field`):** 44px min-height, white background, 10px rounded corners, 1-pixel border, clean ink placeholder. Focus displays a high-visibility cyan border and translucent focus ring.
- **Field Error (`.ui-field-error`):** 12px red-orange text rendered directly below the failing field.
- **Field Label (`.ui-label`):** 13px medium-weight label anchored directly above the control.

### Cards & Surfaces

- **Primary Surface (`.ui-surface`):** 20px rounded card, white background, soft border, and ambient shadow.
- **Sub-surface (`.ui-surface-muted`):** 14px rounded container with a soft ice-blue tint for breakdown tables and summary groupings.

### Status Badges

- **Status Badge (`StatusBadge`):** Fully rounded pill badge with 1-pixel matching border, soft semantic background tint, and high-contrast text.
- **Status Mapping:** Green for confirmed/approved, amber for pending, orange for expired, red for rejected, blue for processing, and slate for cancelled.

## Do's and Don'ts

### Do:

- **Do** preserve the warm sand canvas (`#f8f6ed`) and white card surfaces across customer pages.
- **Do** format monetary amounts cleanly with peso currency symbols while keeping underlying values as decimal strings.
- **Do** submit dates as `YYYY-MM-DD` and format customer timestamps in `Asia/Manila`.
- **Do** maintain visible keyboard focus with cyan focus rings on all interactive elements.
- **Do** map backend validation errors to their respective fields with clear helper text.

### Don't:

- **Don't** use decorative display fonts (Playfair Display) for functional form fields, pricing tables, or status badges.
- **Don't** calculate authoritative pricing or availability client-side; always reflect backend quotes and confirmations.
- **Don't** rely on color alone to convey reservation status; always pair tone with explicit text.
- **Don't** expose staff authentication routes, secrets, or administrative controls in customer-facing builds.
- **Don't** use harsh pure-black text (`#000000`); use deep slate ink (`#162033`) for high-contrast readability.

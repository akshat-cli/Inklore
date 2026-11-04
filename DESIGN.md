---
name: Inklore
description: Every story leaves a mark.
colors:
  primary: "#7E2939"
  primary-hover: "#661E2C"
  paper: "#F7F2E9"
  charcoal: "#242321"
  parchment: "#B7A58B"
  parchment-light: "#EFE8DC"
  secondary-text: "#75695D"
  border-subtle: "#DDD5C9"
  surface-white: "#FFFFFF"
typography:
  display:
    fontFamily: "DM Serif Display, Georgia, Cambria, serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "DM Serif Display, Georgia, Cambria, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.25
  title:
    fontFamily: "DM Serif Display, Georgia, Cambria, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.05em"
  caption:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.025em"
  micro:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 600
    letterSpacing: "0.05em"
rounded:
  xs: "2px"
  sm: "4px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xs}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
---

# Design System: Inklore

## Overview

**Creative North Star: "The Curated Academic Sanctuary"**

Inklore marries the atmosphere of an independent scholarly bookseller with contemporary digital precision. Every screen evokes physical archival paper, disciplined typography, and the tactile presence of bound volumes. We reject generic e-commerce noise—flashing discount ribbons, chaotic neon badges, synthetic countdown timers, and purple-blue glowing gradients.

Instead, hierarchy is established through authentic editorial scale: dramatic serif display headers, generous whitespace, warm natural paper surfaces, and crisp book-spine shadows.

**Key Characteristics:**
- Warm physical materiality grounded in Paper Ivory and Deep Burgundy.
- Strict typographic discipline balancing DM Serif Display with high-density Inter interface labels.
- Authentic cover presentation with natural aspect ratios and real bibliographic metadata.
- Clear, unhurried commerce flow with server-verified integrity.

## Colors

The palette is derived from classic bookbinding materials: unbleached rag paper, deep letterpress ink, bookcloth morocco leather, and weathered library parchment.

### Primary
- **Deep Burgundy** (`#7E2939`): The authoritative signature accent. Applied to primary purchase actions, category badges, key proof elements, and interactive hover highlights.

### Secondary
- **Burgundy Hover** (`#661E2C`): Focused interaction state for primary action buttons.
- **Muted Parchment** (`#B7A58B`): Used for discipline shelf borders, category pills, and secondary badges.

### Neutral
- **Paper Ivory** (`#F7F2E9`): The foundational ambient canvas for all screens, softening glare and providing archival warmth.
- **Charcoal** (`#242321`): Deep carbon ink tone used for primary typography, authoritative buttons, and header bars.
- **Secondary Text** (`#75695D`): Calibrated contrast tone for authors, publication details, and subtext.
- **Subtle Border** (`#DDD5C9`): Hairline boundary between cards, metadata rows, and layout sections.
- **Surface White** (`#FFFFFF`): Elevated card surfaces, inputs, and flyout drawer backgrounds.

### Named Rules
**The Editorial Restraint Rule.** Deep Burgundy is reserved strictly for high-intent actions and primary branding (≤10% of any viewport). It must never be diluted by decorative backgrounds.

## Typography

**Display Font:** DM Serif Display (with Georgia, Cambria, serif fallback)
**Body Font:** Inter (with system sans-serif fallback)

**Character:** An intellectual conversation between literary tradition and modern software usability. DM Serif brings gravitas to book titles and chapter headers; Inter delivers crisp legibility across dense bibliographic tables, filter controls, and pricing readouts.

### Hierarchy
- **Display** (400, `clamp(2rem, 5vw, 3.5rem)`, 1.15): Hero statements and section milestones.
- **Headline** (400, 1.75rem, 1.25): Page titles and major shelf category headings.
- **Title** (400, 1.125rem–1.25rem, 1.3): Book card titles and drawer headers.
- **Body** (400, 0.875rem, 1.6): Synopsis descriptions, reviews, and explanatory copy.
- **Label** (600, 0.75rem, tracking 0.05em, uppercase): Format tags, discipline markers, table headers.
- **Caption** (500, 0.6875rem / 11px, tracking 0.025em): Bibliographic metadata, publisher footnotes, and inline timestamps.
- **Micro** (600, 0.625rem / 10px, tracking 0.05em, uppercase): Compact pill badges such as "Editor's Pick" and stock alerts.

## Layout

- **Max Container:** 1280px (`max-w-7xl`) centered with responsive padding (`px-4 sm:px-6 lg:px-8`).
- **Catalog Grid:** 2 columns on mobile, 3 columns on tablet/small laptop, 4 columns on large desktop.
- **Spatial Rhythm:** Multiples of 8px (`gap-6`, `space-y-6`, `py-12`, `py-16`).

## Elevation & Depth

Inklore uses tonal layering and physical spine shadows over diffuse blurred drop-shadows.

### Shadow Vocabulary
- **Editorial Shadow** (`box-shadow: 0 4px 20px -2px rgba(36, 35, 33, 0.06), 0 2px 6px -1px rgba(36, 35, 33, 0.04)`): Applied to elevated cards and spotlight panels.
- **Book Spine Shadow** (`box-shadow: -2px 0 6px -1px rgba(0, 0, 0, 0.2), 3px 6px 16px -2px rgba(36, 35, 33, 0.15)`): Simulates the tangible curvature and thickness of a physical bound book.
- **Dropdown Shadow** (`box-shadow: 0 8px 24px rgba(36, 35, 33, 0.08)`): Applied to live search dropdowns and menus.

## Shapes

- **Corner Style:** Sharp and disciplined (`2px` to `4px` radius). We strictly avoid bubbly circular cards (`rounded-3xl` or `rounded-2xl`).
- **Borders:** Crisp 1px subtle borders (`#DDD5C9`) bounding cards, tables, and dividers.

## Components

### Buttons
- **Shape:** Subtle crisp radius (2px to 4px).
- **Primary:** Deep Burgundy background (`#7E2939`), Paper Ivory text (`#F7F2E9`), uppercase tracking.
- **Hover/Focus:** Darker burgundy (`#661E2C`), accessible focus ring (`outline: 2px solid #7E2939; outline-offset: 2px`).
- **Secondary:** White surface with subtle border and charcoal text.

### Book Cards
- **Structure:** 2:3 aspect ratio cover image with book spine shadow, uppercase discipline label, DM Serif title, author, rating stars, and clear price/add actions.
- **Hover:** Gentle scale (1.02x) on cover image, burgundy title transition.

### Satchel Cart Drawer
- **Structure:** Fixed right drawer (`max-w-md`), paper background, white header and footer, free shipping progress bar, quantity controls, and direct checkout link.

### Bibliographic Tables
- **Structure:** Alternating muted zebra striping (`bg-paper/30`), monospace ISBN typography, clear key-value definition pairs.

## Do's and Don'ts

### Do:
- **Do** treat book covers with authentic aspect ratios (2:3) and spine shadows.
- **Do** preserve Paper Ivory as the dominant ambient reading canvas.
- **Do** provide transparent, explainable reasons for every recommendation shown to the reader.
- **Do** maintain visible, high-contrast focus rings for keyboard navigation.

### Don't:
- **Don't** use neon gradients, glassmorphism, or purple-blue AI tropes.
- **Don't** introduce fake user reviews, artificial urgency counters, or countdown clocks.
- **Don't** trust client prices during checkout; always verify against authentic server prices.
- **Don't** round corners excessively; preserve the crisp geometry of print editorial design.

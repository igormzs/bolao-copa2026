---
name: Elite Pitch 2026
colors:
  surface: '#13121c'
  surface-dim: '#13121c'
  surface-bright: '#393843'
  surface-container-lowest: '#0d0d16'
  surface-container-low: '#1b1b24'
  surface-container: '#1f1f28'
  surface-container-high: '#292933'
  surface-container-highest: '#34343e'
  on-surface: '#e4e1ee'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#e4e1ee'
  inverse-on-surface: '#302f3a'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#9ad911'
  primary: '#9ad911'
  on-primary: '#233600'
  primary-container: '#6f9f00'
  on-primary-container: '#1e2f00'
  inverse-primary: '#476800'
  secondary: '#ffb3ad'
  on-secondary: '#68000a'
  secondary-container: '#a40217'
  on-secondary-container: '#ffaea8'
  tertiary: '#45d9e9'
  on-tertiary: '#00363c'
  tertiary-container: '#00a0ae'
  on-tertiary-container: '#002f34'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#b4f738'
  primary-fixed-dim: '#9ad911'
  on-primary-fixed: '#131f00'
  on-primary-fixed-variant: '#354e00'
  secondary-fixed: '#ffdad7'
  secondary-fixed-dim: '#ffb3ad'
  on-secondary-fixed: '#410004'
  on-secondary-fixed-variant: '#930013'
  tertiary-fixed: '#8df2ff'
  tertiary-fixed-dim: '#45d9e9'
  on-tertiary-fixed: '#001f23'
  on-tertiary-fixed-variant: '#004f56'
  background: '#13121c'
  on-background: '#e4e1ee'
  surface-variant: '#34343e'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  title-md:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-bold:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.05em
  score-display:
    fontFamily: Geist
    fontSize: 36px
    fontWeight: '800'
    lineHeight: '1'
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 20px
  element-gap: 12px
  section-margin: 32px
  safe-area-bottom: 34px
---

## Brand & Style

The design system is crafted to evoke the adrenaline and high-stakes atmosphere of a global football tournament. It targets sports enthusiasts who demand real-time data delivered through a premium, immersive interface. 

The aesthetic is a fusion of **Modern Corporate** precision and **Glassmorphism**. It utilizes deep, dark surfaces to minimize ocular strain during nighttime viewing, while employing vibrant "energy glows" to highlight key action areas. The mood is professional, high-fidelity, and electric—balancing technical reliability with the raw excitement of live sports.

## Colors

The palette is anchored in a monochromatic dark base to provide maximum contrast for live data.
- **Primary (Lime Neon):** Used for active states, primary call-to-actions, and interactive highlights, bringing a high-visibility pitch-side energy to the interface.
- **Secondary (Crimson Red):** Exclusively reserved for "LIVE" indicators, high-alert notifications, and critical match events.
- **Tertiary (Cyan):** Used as a secondary accent for radial glows and success states to provide a tech-focused contrast to the lime and red.
- **Neutral/Background:** The background is a solid deep charcoal, while containers use a translucent overlay to create a glass-like depth.

## Typography

This design system utilizes a dual-sans-serif approach. **Geist** provides a technical, mono-inspired geometric feel for headlines and data-heavy score displays, ensuring clarity and impact. **Inter** handles body copy and descriptions, providing superior legibility at smaller scales. High contrast is maintained by using pure white for primary content and a muted slate for metadata.

## Layout & Spacing

The layout follows a **Fluid Grid** model designed for mobile-first consumption. 
- **Margins:** 20px horizontal margins define the safe area for content.
- **Rhythm:** An 8px base unit drives all spacing. 
- **Categorization:** Horizontal scrolling lists are used for category selection (e.g., Sports, Leagues) to maximize vertical real estate for live matches.
- **Breakpoints:** On tablets and larger screens, the single-column layout transitions to a multi-column dashboard, expanding the card widths to a maximum of 480px.

## Elevation & Depth

Hierarchy is achieved through **Glassmorphism and Tonal Layering**.
1. **Base (Level 0):** Pure Deep Charcoal (#0B0B14).
2. **Cards (Level 1):** Translucent Navy-Charcoal (#161626) with a 60% opacity and a 1px subtle stroke to define edges.
3. **Overlays (Level 2):** Radial gradients in Cyan and Lime are positioned behind cards to simulate "backlighting," making active content appear to float.
4. **Interactive (Level 3):** Elements like the navigation pill use a high-opacity blur (Backdrop Filter: 20px) to separate themselves from the scrollable content beneath.

## Shapes

The design system uses an exaggerated roundedness to feel modern and tactile. 
- **Large Cards:** Use `rounded-xl` (24px) to create a friendly, "squishy" container feel.
- **Secondary Buttons & Chips:** Use `rounded-lg` (16px) or full pill shapes for category tags.
- **Navigation:** The bottom pill is fully rounded (capsule) to sit comfortably at the base of the thumb-zone.

## Components

### Match Cards
The primary content vehicle. Features a subtle internal gradient, team crests, and a central score area. Live cards must include the Secondary Red live indicator with a soft pulse animation.

### Bottom Navigation Pill
A floating capsule containing icon-only navigation. The active icon is encased in a Primary Lime circle. The pill uses a backdrop-blur effect to ensure legibility over busy backgrounds.

### Categorization Chips
Small, horizontally scrolling buttons. The active state uses the Primary Lime background with a dark icon; inactive states use a semi-transparent dark grey.

### Input Fields & Search
Low-profile fields with a 1px border. On focus, the border glows with the Primary Lime color and a subtle outer shadow.

### Progress & Live Bars
Used for "Fan Rush" or "Match Momentum" stats. These use a linear gradient from Cyan to Lime to represent the energy and flow of the game.
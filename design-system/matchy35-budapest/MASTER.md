# Design System Master File — Matchy35° Budapest

> **Single Source of Truth** for Matchy35° Budapest (`matchy35-budapest`).
> Expressive Tier (`variance=7, motion=7, density=5`) — Ceremonial Japanese Matcha & Dessert Bar.

---

## Global Rules

### Color Palette (WCAG AA Verified ≥ 6.38:1)

| Role | Hex | CSS Variable | Contrast Check |
|------|-----|--------------|----------------|
| Primary (Ceremonial Uji Matcha) | `#235332` | `--color-primary` | `8.33:1` on `#FAF7F0` |
| On Primary | `#FFFFFF` | `--color-on-primary` | `8.92:1` on `#235332` |
| Secondary (Matcha Whisk Leaf) | `#3A7D4E` | `--color-secondary` | Decorative / borders / badges |
| Accent / Highlight (Strawberry Matcha Berry) | `#B4234E` | `--color-accent` | `6.38:1` with `#FFFFFF` |
| On Accent | `#FFFFFF` | `--color-on-accent` | `6.38:1` on `#B4234E` |
| Background (Warm Oat Milk Cream) | `#FAF7F0` | `--color-background` | Base canvas |
| Foreground (Deep Roasted Tea Bark) | `#182E1F` | `--color-foreground` | `13.54:1` on `#FAF7F0` |
| Surface / Card | `#FFFFFF` | `--color-card` | Elevated menu & story cards |
| Surface Alt / Muted (Soft Matcha Mist) | `#EFF3EC` | `--color-muted` | Filter bar & subtle sections |
| Muted Foreground | `#425949` | `--color-muted-foreground` | `7.12:1` on `#FAF7F0`, `6.78:1` on `#EFF3EC` |
| Dark Surface (Kyoto Night Tea) | `#13261A` | `--color-surface-dark` | Craft ritual & footer section |
| On Dark Surface | `#F5F2EA` | `--color-on-dark` | `14.22:1` on `#13261A` |
| Matcha Pistachio Highlight (on Dark) | `#C8E6B8` | `--color-highlight-dark` | `11.72:1` on `#13261A` |
| Border | `#D6E2D5` | `--color-border` | Card hairlines & dividers |
| Ring (Focus Visible) | `#235332` | `--color-ring` | 3px accessible focus outline |

### Typography

- **Display / Heading Font:** `Fraunces` (Optical size, editorial warmth, full Hungarian `ő`/`ű` Latin-Extended support)
- **Body / UI Font:** `Plus Jakarta Sans` (Clean geometric legibility for menu items, allergens, prices, and mobile UI)
- **Japanese Accent Font:** `Noto Serif JP` (Used sparingly with `aria-hidden="true"` for authentic Japanese tea house stamps like `宇治抹茶` and `茶菓`)

### Spacing & Radius Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--space-2xs` | `0.25rem` (4px) | Micro gaps |
| `--space-xs` | `0.5rem` (8px) | Minimum tap-target separation |
| `--space-sm` | `0.75rem` (12px) | Badge & chip padding |
| `--space-md` | `1rem` (16px) | Card inner rhythm |
| `--space-lg` | `1.5rem` (24px) | Grid gaps |
| `--space-xl` | `2.5rem` (40px) | Sub-section spacing |
| `--space-2xl` | `4.5rem` (72px) | Mobile section padding |
| `--space-3xl` | `6.5rem` (104px) | Desktop section padding |
| `--radius-sm` | `10px` | Buttons & tags |
| `--radius-md` | `18px` | Menu cards |
| `--radius-lg` | `28px` | Hero visual & showcase frames |
| `--radius-pill` | `9999px` | Category pills & CTA buttons |

### Motion Rules (Expressive Tier + `prefers-reduced-motion` Guard)

- **Hero Entrance:** GSAP staggered reveal (`expo.out`, `0.65s`, subtle `y: 18` lift) + gentle floating layered matcha glass visual.
- **Scroll Reveal:** `ScrollTrigger` (`start: 'top 88%'`, `power2.out`, `y: 16`, `stagger: 0.06` on menu cards).
- **Interactive Sweetness Customizer & Menu Filter:** Smooth `220ms` state transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Reduced Motion:** `window.matchMedia('(prefers-reduced-motion: reduce)')` and `@media (prefers-reduced-motion: reduce)` immediately render all elements in final state without motion.

# Design Brief

## Aesthetic & Tone
Professional, productivity-focused CRM. Minimalist design with clear hierarchy, refined spacing, and intentional depth. Deep teal primary colors conveying trustworthiness; warm orange accents for CTAs and highlights.

## Color Palette

| Token | Light | Dark | Usage |
|---|---|---|---|
| Primary | `oklch(0.45 0.14 262)` | `oklch(0.75 0.15 262)` | Navigation, interactive primary actions |
| Secondary | `oklch(0.92 0.02 262)` | `oklch(0.25 0.04 262)` | Neutral accent, subtle backgrounds |
| Accent | `oklch(0.68 0.18 40)` | `oklch(0.78 0.20 40)` | CTAs, highlights, active states |
| Destructive | `oklch(0.55 0.22 25)` | `oklch(0.65 0.19 22)` | Delete, error, alert actions |
| Background | `oklch(0.98 0.01 262)` | `oklch(0.13 0.02 262)` | Page background |
| Card | `oklch(1.0 0 0)` | `oklch(0.17 0.02 262)` | Card sections, elevated surfaces |
| Border | `oklch(0.92 0.02 262)` | `oklch(0.25 0.04 262)` | Dividers, input borders |

## Typography
- **Display**: General Sans — geometric, modern, distinct for headings and UI labels
- **Body**: DM Sans — refined sans-serif for body text and data
- **Mono**: Geist Mono — technical clarity for data display and code

## Structural Zones
- **Header**: Primary background with subtle shadow, elevated navigation
- **Sidebar**: Distinct secondary background with primary accent for active navigation
- **Main Content**: Clean background with card-based sections
- **Cards**: White (light) / slate (dark) with subtle shadow elevation
- **Footer**: Muted background with border-top

## Spacing & Rhythm
- **Density**: Card-based layout with consistent 1rem padding; data tables with tight vertical spacing for high information density
- **Breakpoints**: Mobile-first responsive: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Gutters**: 1rem (sm), 1.5rem (md/lg), 2rem (xl)

## Component Patterns
- **Buttons**: Primary (accent background, dark text) for CTAs; secondary (slate background) for alternatives
- **Input Fields**: Light border on focus, blue ring indicator
- **Cards**: Subtle shadow-elevated, 0.625rem radius, consistent internal padding
- **Tables**: Striped rows (secondary/muted background), hover state on rows
- **Charts**: 5-color palette (orange, teal, blue, violet, purple) for distinct series

## Motion & Interactions
- **Transitions**: 0.3s cubic-bezier(0.4, 0, 0.2, 1) for smooth state changes
- **Hover**: Subtle scale (102%) and shadow elevation on interactive elements
- **Loading**: Pulse animation on data loading states
- **Notifications**: Toast notifications fade-in from top, auto-dismiss after 4s

## Elevation & Depth
- **Shadows**: Subtle (2px blur) for cards; elevated (10px blur) for modals and floating elements
- **Layers**: Background < Card < Header/Sidebar < Modal/Popover

## Differentiation
Clean, professional interface with high contrast for data readability. Refined spacing eliminates visual noise. Warm accent color prevents monotony while maintaining focus on data content.

## Constraints
- No generic gradients; accent colors used sparingly
- High contrast (AA+) for accessibility
- Minimal animation—productivity focus
- Consistent 0.625rem border radius for soft, friendly appearance

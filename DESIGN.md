# Design System — Direct Supplier Tech Commerce

## Surface Modes

- **Public Storefront (`/`):** **Persuade** mode — high-clarity direct-import showcase with deep ruby accents, crisp product specs, brand trust bar, warranty/aftersales assurance, and direct inquiry CTAs.
- **Product Catalog (`/catalog`) & Admin Portal (`/admin/*`):** **Operate** mode — scannable filters, tabular numerals (`tabular-nums`), fast stock toggles, clear status badges, and keyboard-accessible forms.

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#7A000F` | Deep ruby interactive emphasis, active nav states |
| `primary-container` | `#A0151E` | Primary CTAs, bold `PHP` price figures, brand crimson |
| `primary-fixed` | `#FFDAD7` | Soft crimson icon wells & subtle highlights |
| `on-primary` | `#FFFFFF` | Text/icons on crimson surfaces |
| `secondary` | `#575E70` | Secondary body copy, muted metadata |
| `obsidian` | `#111827` | High-contrast titles, dark hero/footer anchors |
| `tertiary` / Amber Gold | `#D97706` | Installment highlights (`GGives`, `Skyro`), featured ribbons |
| `emerald` | `#059669` | `On-Hand`, `In Stock`, `COD Available`, Messenger active indicators |
| `surface` / `background` | `#F7F9FB` | Base off-white canvas |
| `surface-container-lowest` | `#FFFFFF` | Product cards, admin panels, sticky header |
| `surface-container-low` | `#F2F4F6` | Spec pills, subtle section alternates |
| `surface-container` | `#ECEEF0` | Dividers, neutral chips |
| `surface-container-high` | `#E6E8EA` | Hover states, card borders |
| `on-surface` | `#191C1E` | Primary body text |
| `outline-variant` | `#E2BEBB` | Subtle crimson-tinted borders |

## Typography

- **Display / Headings & Prices:** `Outfit` (weights 600–900, tight tracking `-0.02em` to `-0.03em`, `tabular-nums` for all prices and counts).
- **Body & Technical Specs:** `Inter` (weights 400–600, 13px–16px, readable line height).
- **Buttons, Badges & Tabs:** `Plus Jakarta Sans` (weights 600–700).
- **Currency Formatting:** Always render Philippine Pesos clearly (`₱11,500` or `PHP 11,500`).

## Layout, Shape & Elevation

- **Radii:** `8px` (`0.5rem`) for buttons/inputs, `12px` (`0.75rem`) for spec boxes/thumbnails, `16px` (`1rem`) for product cards and panels, `9999px` for status pills (`On-Hand`, `In Stock`, `Sold Out`, `COD`).
- **Elevation:** Flat-crisp 1px borders (`#E2E8F0` / `#E6E8EA`) paired with soft offset ambient shadows (`0 2px 6px -1px rgba(17, 24, 39, 0.06)` and `0 8px 20px -3px rgba(160, 21, 30, 0.10)` for featured elements).
- **Browser Surface Polish:** Custom `::selection` tinted with `#FFDAD7` / `#7A000F`, accessible `:focus-visible` crimson rings, subtle custom scrollbars, and `tabular-nums` on all numeric columns and pagination indicators.

## Craft Rules

- Do not place kicker/eyebrow labels directly above `<h1>`/`<h2>`/`<h3>` headings; let the heading lead directly.
- Use `lucide-react` icons consistently (no emoji/Unicode glyphs standing in for icons).
- Never use gradient text or decorative `border-left` stripes on cards.
- Every interactive control must include clear hover, focus-visible, loading, empty, and error states.

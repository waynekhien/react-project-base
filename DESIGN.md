# Design System Specification (`react-project-base`)

> **Style Direction:** Modern Enterprise SaaS — crisp, restrained, high-clarity interface inspired by Linear, Vercel, and modern Ant Design Pro.
> **Tech Stack:** React 19 · Tailwind CSS v4 (`@theme inline`) · Ant Design v6 + ProLayout · CSS Semantic Custom Properties · Runtime Light/Dark & Dynamic Brand Primary.

---

## 1. Visual Theme & Atmosphere

- **Aesthetic Philosophy:** Calm, high-contrast functional minimalism designed for long-duration admin, CMS, and enterprise workflows. Visual hierarchy relies on **clean surface layering, crisp 1px borders, and disciplined typography** rather than heavy gradients or thick drop shadows.
- **Surface Architecture:** Two-tier neutral separation — a cool Slate canvas (`--canvas`) supporting pure elevated surfaces (`--surface`) for cards, panels, sidebars, and modals, keeping content scannable without visual noise.
- **Dynamic Brand Accent:** Rather than locking the product to a single static hue, the system drives all interactive highlights, active navigation states, focus indicators, brand logo gradients, dynamic favicon, and auth illustrations from a single runtime `--primary` token (default `#1677ff`) configurable by the user.
- **Light, Dark & System Parity:** Every color role is defined semantically for both Light (`:root, .light`) and Dark (`.dark`) themes, with a `System` mode (`NavThemeMode.SYSTEM`) that dynamically follows the OS `prefers-color-scheme` preference. Components never hardcode light/dark utility pairs (`dark:bg-*`), ensuring scoped previews and full-app theme switches work seamlessly.

---

## 2. Color Palette & Semantic Tokens

All UI colors live in `src/styles/tokens.css` (Tailwind v4 `@theme inline`) and are mirrored for Ant Design / ProLayout in `src/constants/theme.constant.ts`.

### 2.1 Brand Accent (`--primary`)

| Role | CSS Variable | Tailwind Class | Light Value | Dark Value | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Primary Brand | `--primary` | `bg-primary`, `text-primary`, `border-primary` | `#1677ff` *(runtime)* | `#1677ff` *(runtime)* | Primary buttons, active borders, selected menu text, links, logo, illustration accent |
| On Primary | `--primary-foreground` | `text-primary-foreground` | `#ffffff` | `#ffffff` | Text and icons placed on solid `bg-primary` fills |
| Primary Tint *(computed)* | `color-mix` / opacity | `bg-primary/10`, `border-primary/30` | `rgba(primary, 0.12)` | `rgba(primary, 0.22)` | Selected menu backgrounds, subtle badges, soft highlights |

#### Curated Primary Presets (`PRIMARY_COLOR_PRESETS`)

| Name | Token Key | HEX | Optical Character |
| :--- | :--- | :--- | :--- |
| Xanh dương *(Default)* | `BLUE` | `#1677ff` | Trustworthy enterprise default |
| Chàm | `INDIGO` | `#4f46e5` | Technical, modern SaaS |
| Tím | `PURPLE` | `#722ed1` | Creative & editorial |
| Xanh ngọc | `CYAN` | `#13c2c2` | Fresh analytics & ops |
| Xanh lá | `GREEN` | `#10b981` | Growth, fintech, healthy status |
| Cam | `ORANGE` | `#fa8c16` | Energetic & warm |
| Đỏ | `RED` | `#f5222d` | Bold brand emphasis |
| Hồng | `PINK` | `#eb2f96` | Expressive modern brand |

*Custom HEX colors are also supported via the HEX-only `ColorPicker` in Settings.*

---

### 2.2 Neutral Surfaces, Typography & Borders

| Group | CSS Variable | Tailwind Class | Light (`:root, .light`) | Dark (`.dark`) | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Surface** | `--canvas` | `bg-canvas` | `#f8fafc` | `#0b1120` | Page & layout background (`body`, `NotFoundPage`) |
| **Surface** | `--surface` | `bg-surface` | `#ffffff` | `#111827` | Cards, ProCard, sidebar, modals, drawers, auth content panel |
| **Surface** | `--surface-subtle` | `bg-surface-subtle` | `#f8fafc` | `#1e293b` | Selected option card tint (`/70`), auth illustration panel |
| **Surface** | `--surface-muted` | `bg-surface-muted` | `#f1f5f9` | `#020617` | Recessed areas, layout thumbnail frames, inset blocks |
| **Surface** | `--surface-hover` | `hover:bg-surface-hover` | `#f1f5f9` | `#1e293b` | Hover background for icon buttons, menu items, list rows |
| **Surface** | `--surface-active` | `bg-surface-active` | `#e2e8f0` | `#334155` | Active/pressed neutral interactive states |
| **Surface** | `--header` | `bg-header` | `rgba(255, 255, 255, 0.92)` | `rgba(17, 24, 39, 0.92)` | Translucent sticky top header |
| **Text** | `--heading` | `text-heading` | `#030712` | `#ffffff` | Page headings, brand title, emphasized hover text |
| **Text** | `--foreground` | `text-foreground` | `#111827` | `#f1f5f9` | Primary body copy |
| **Text** | `--foreground-secondary` | `text-foreground-secondary` | `#334155` | `#cbd5e1` | Secondary labels & subtitles |
| **Text** | `--foreground-muted` | `text-foreground-muted` | `#475569` | `#94a3b8` | Helper descriptions, captions |
| **Text** | `--foreground-subtle` | `text-foreground-subtle` | `#64748b` | `#64748b` | Placeholders, input prefix icons, timestamps, metadata |
| **Text** | `--nav-foreground` | `text-nav-foreground` | `#1e293b` | `#e2e8f0` | Navigation menu labels & sidebar toggle controls |
| **Border** | `--border-default` | `border-default`, `divide-default` | `#e2e8f0` | `#334155` | Standard card, panel, and selector card borders |
| **Border** | `--border-subtle` | `border-subtle`, `divide-subtle` | `#e2e8f0` | `#1f2937` | Hairline inner dividers & structural splits |
| **Border** | `--border-strong` | `border-strong`, `hover:border-strong` | `#cbd5e1` | `#475569` | Interactive hover/emphasized borders |
| **Preview** | `--skeleton` | `bg-skeleton` | `#cbd5e1` | `#334155` | Placeholder bars inside layout previews |
| **Preview** | `--chrome` | `bg-chrome` | `#1e293b` | `#0f172a` | Mini app chrome bars inside preview cards |
| **Preview** | `--chrome-muted` | `bg-chrome-muted` | `#64748b` | `#64748b` | Primary indicator dots/bars on `bg-chrome` |
| **Preview** | `--chrome-subtle` | `bg-chrome-subtle` | `#475569` | `#475569` | Secondary indicator bars on `bg-chrome` |

### 2.3 Feedback & Status Colors (Ant Design v6 Semantics)

Feedback states use Ant Design's semantic status tokens (automatically adapted by `defaultAlgorithm` / `darkAlgorithm`) rather than raw Tailwind palette utilities:

| Status | Ant Design Token | Light Base | Usage |
| :--- | :--- | :--- | :--- |
| **Success** | `colorSuccess` | `#52c41a` | Completed operations, valid indicators, toast success |
| **Info** | `colorInfo` | `colorPrimary` | Neutral notices, info alerts, toast preview |
| **Warning** | `colorWarning` | `#faad14` | Cautionary banners, unsaved state alerts |
| **Error / Danger** | `colorError` | `#ff4d4f` | Form validation messages, destructive actions, failed requests |

---

## 3. Typography Rules

- **Primary Typeface:** `"Montserrat", ui-sans-serif, system-ui, sans-serif` (loaded via Google Fonts variable range `100..900` in `index.html`, mapped to `--font-sans` and Ant Design `token.fontFamily`).
- **Optical Weight Calibration:** Because Montserrat Regular (`400`) renders slightly thin on high-DPI displays—especially with Vietnamese diacritics and light-on-color buttons—the design system applies deliberate weight floors:
  - **Base Body:** `500` (`font-weight: 500` on `body` and default menu items).
  - **Buttons & Active Controls:** `600` (`components.Button.fontWeight: 600` and selected menu items).
  - **Strong Emphasis:** `700` (`token.fontWeightStrong: 700`).

### Type Scale

| Level | Tailwind Class | Size / Line-Height | Weight | Color Token | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Page Title (`H1`) | `text-2xl leading-8 tracking-tight` | `24px / 32px` | `600`–`700` | `text-heading` | Top-level page headers, Auth headings |
| Section Title (`H2`) | `text-lg leading-7` | `18px / 28px` | `600` | `text-heading` | Major modal titles, ProCard section headings |
| Subsection / Card Label | `text-sm leading-6` | `14px / 24px` | `600` | `text-heading` | Brand title in sidebar, setting group titles, option labels |
| Body Default | `text-sm leading-5` | `14px / 20px` | `500` | `text-foreground` | Standard text, table cells, form inputs, menu items |
| Secondary / Caption | `text-xs leading-4` | `12px / 16px` | `500` | `text-foreground-muted` | Field descriptions, helper text, metadata |
| Numeric / Code | `font-mono tabular-nums` | `12px`–`14px` | `500` | `text-foreground` | HEX codes, KPI metrics, IDs, table numeric columns |

---

## 4. Brand Identity, Iconography & Illustrations

### 4.1 Dynamic Brand Logo (`BrandLogo`)
- **Geometry:** Custom faceted **Shield Crest** (`viewBox="3 3 30 30"`, `src/constants/brand-logo.constant.ts`) symbolizing trust, security, and enterprise management.
- **Sizing:** `32px × 32px` (`size-8`) in sidebar/header to align optically with `size-8` header controls.
- **Dynamic Tonal Shading:** Inline SVG component (`src/components/common/brand-logo.tsx`) using `var(--primary)` for the base fill, `color-mix(in srgb, var(--primary) 48%, #ffffff)` for the left highlight gradient, `color-mix(in srgb, var(--primary) 72%, #000000)` for the right depth gradient, and `var(--primary-foreground)` for the inner checkmark. Always uses React `useId()` for `<linearGradient>` IDs to prevent multi-instance DOM collisions.
- **SEO-Safe Dynamic Favicon (`src/lib/favicon.ts`):**
  - Default primary color (`#1677ff`) serves the static `/favicon.svg` URL so search engine crawlers always index a stable favicon asset.
  - Non-default user-selected colors dynamically update `<link rel="icon">` to an inline SVG data URL matching the exact tonal palette.

### 4.2 Iconography (`@ant-design/icons`)
- **Filled-First for Primary UI:** Use **Filled** icons (`HomeFilled`, `SettingFilled`, `BellFilled`, `MailFilled`, `LockFilled`) for primary navigation items and solid CTA buttons to maintain strong optical weight alongside `fontWeight: 600` Montserrat text.
- **Outlined Fallback:** Reserve **Outlined** icons strictly for utility/control icons without filled equivalents (`CheckOutlined`, `UndoOutlined`, `MenuFoldOutlined`, `MenuUnfoldOutlined`).
- **Sizing:** `14px`–`16px` inside buttons and menu items; `10px` inside compact `20px` (`size-5`) selection check badges.

### 4.3 Flat Illustrations (`public/auth/*.svg` + `AuthIllustration`)
- **Style:** Storyset flat vector illustrations (`500×500` viewBox) with a single `#407bff` accent channel.
- **Runtime Theme Sync (`useThemedSvgSrc`):** Automatically replaces `#407bff` with the active `colorPrimary` and remaps light-gray Storyset background furniture/shadows (`#fafafa`–`#e0e0e0`) to cohesive dark slate tones (`#162032`–`#384a63`) in Dark mode, rendered safely via `<img>` SVG data URLs.

---

## 5. Layout Principles, Spacing & Responsiveness

### 5.1 Application Shell (`MainLayout` — Ant Design `ProLayout`)
- **Configurable Navigation Modes:**
  - `Mix` *(Default)*: `56px` fixed translucent top header + `240px` fixed left sidebar.
  - `Side`: Full-height `240px` left sidebar with integrated brand header and collapse toggle.
  - `Top`: Centered horizontal top navigation bar with full-width content area.
- **Content Grid:** Full-width `PageContainer` with `16px` (`gap-4`) vertical spacing between `ProCard` sections; responsive mobile padding reductions (`12px` horizontal, `16px` vertical) below `768px`.

### 5.2 Authentication Shell (`AuthLayout`)
- **Desktop (`>= 768px`, `md:grid-cols-2`):** Strict **50% / 50%** split screen:
  - **Left 50% (`<aside>`):** `bg-surface-subtle` with `border-r border-default`, generous padding (`p-8 lg:p-12`), centered `AuthIllustration` (`max-w-lg`).
  - **Right 50% (`<main>`):** `bg-surface`, vertically and horizontally centered auth flow container (`p-6 sm:p-8 lg:p-12`).
- **Mobile (`< 768px`, `grid-cols-1`):** Left illustration panel is hidden (`hidden md:flex`); content expands to 100% viewport width.

### 5.3 Spacing Scale (`4px` Base Unit)

| Context | Tailwind Utility | Pixels |
| :--- | :--- | :--- |
| Tight icon-text / badge gap | `gap-1.5` / `gap-2` | `6px` / `8px` |
| Control & card grid gutters | `gap-2.5` / `gap-3` | `10px` / `12px` |
| Page section vertical rhythm | `gap-4` / `space-y-4` | `16px` |
| Section divider spacing | `my-5` | `20px` |
| Card / container padding | `p-3` (option tile) · `p-6` (page/auth panel) | `12px` / `24px` |
| Toast viewport edge inset | `TOAST_MESSAGE_OFFSET_TOP` | `24px` |

### 5.4 Responsive Breakpoints
- **Mobile:** `< 768px` (matches `@media (max-width: 767px)` in `src/index.css`; hides auth illustrations, switches ProLayout sider to drawer, tightens container padding).
- **Tablet:** `768px – 1023px` (`md:` — activates 50/50 Auth split and multi-column selector grids).
- **Desktop:** `>= 1024px` (`lg:` — spacious `p-12` padding, full `Mix`/`Side`/`Top` navigation modes).

---

## 6. Elevation, Radius & Scrollbars

### 6.1 Border-First Elevation
Modern Enterprise SaaS favors crisp edges over blur-heavy shadows:
- **Flat Surface Separation:** `1px solid var(--border-default)` or `var(--border-subtle)`.
- **Cards (`ProCard`):** `variant="outlined"` + `shadow-sm` (`0 1px 2px` subtle lift).
- **Interactive Controls & Badges:** `shadow-xs` on selected badges, color swatches, and floating mini-toast pills.
- **Interactive Hover Feedback:** Transition border from `border-default` → `hover:border-strong`, or surface `hover:bg-surface-hover`.

### 6.2 Border Radius Scale

| Element | Class | Value |
| :--- | :--- | :--- |
| Miniature skeleton / preview bars | `rounded-xs` | `2px` |
| Miniature toast pills | `rounded-sm` | `4px` |
| Preview frames & Ant Design default inputs/buttons | `rounded-md` | `6px` |
| Interactive selector cards (`LayoutMode`, `NavTheme`, `ToastPlacement`) | `rounded-lg` | `8px` |
| Large auth cards / hero containers | `rounded-2xl` | `16px` |
| Color swatches, check badges, pill scrollbars | `rounded-full` | `9999px` |

### 6.3 Custom Scrollbars
- Global `6px` rounded pill scrollbar (`--scrollbar-size`, `--scrollbar-radius`, `--scrollbar-thumb*`) automatically synced with Light/Dark mode (`src/styles/scrollbar.css`, documented in `docs/scrollbar.md`).
- Sidebar scroll area reveals scrollbar smoothly on hover without layout shift.
- Optional utilities via `SCROLLBAR_CLASS`: `scrollbar-hidden` and `scrollbar-hover`.

---

## 7. Component Patterns & Interaction Guidelines

### 7.1 Buttons
- **Primary CTA (`type="primary"`):** Solid `--primary` fill, `#ffffff` text, `fontWeight: 600`, subtle `text-shadow: 0 1px 1px rgba(0, 0, 0, 0.14)` for optical contrast on bright brand hues, paired with **Filled** icons.
- **Icon / Toolbar Buttons (`type="text"`):** `size-8` (`32px × 32px`), `text-nav-foreground hover:bg-surface-hover hover:text-heading`.
- **Accessibility & Safety:** Every native `<button>` declares explicit `type="button" | "submit" | "reset"`; submit buttons bind `loading` / `disabled` during async mutations to prevent double submission.

### 7.2 Interactive Visual Selector Cards
Used across Settings (`LayoutModeSelector`, `NavThemeSelector`, `ToastPlacementSelector`):
- **Container:** `rounded-lg border-2 p-3 text-left transition-all cursor-pointer`
  - Active: `border-primary bg-surface-subtle/70 shadow-sm` + `aria-pressed="true"`
  - Inactive: `border-default hover:border-strong` + `aria-pressed="false"`
- **Active Indicator:** `20px` circular badge (`size-5 rounded-full bg-primary text-[10px] text-primary-foreground shadow-xs`) containing `<CheckOutlined />`, positioned where it never obscures miniature UI previews.
- **Scoped Theme Previews:** Wrap light/dark-fixed miniature thumbnails with class `light` or `dark` and keep inner semantic classes unchanged.

### 7.3 Forms & Validation (`React Hook Form + Zod v4 + Ant Design`)
- **Structure:** Native `<form noValidate onSubmit={handleSubmit(onSubmit)}>` wrapping `<Form component={false} layout="vertical">` to combine Ant Design styling with `react-hook-form` state and zero submit conflicts.
- **Field Binding:** Always bind Ant Design controls via `<Controller>` (`validateStatus` + `help` on `<Form.Item>`). Never mix `Form.useForm()` with `react-hook-form` on the same form.
- **Validation Feedback:** Default `mode: 'onSubmit'` with `reValidateMode: 'onChange'`; server field errors map via `setError(field, { type: 'server', message })`.

### 7.4 Toast Notifications (`App.useApp()`)
- **Unified Placement:** Both `notification` and `message` honor the user's selected `toastPlacement` across 6 positions (`topLeft`, `top`, `topRight` *(default)*, `bottomLeft`, `bottom`, `bottomRight`) with `24px` edge margin and directional enter/leave slide transitions (`src/styles/toast-placement.css`).
- **Context-Aware API:** Always invoke `const { message, notification, modal } = App.useApp()` instead of static `message.*` / `notification.*` imports so toasts inherit theme, dark mode, and placement settings.

---

## 8. Do's & Don'ts (Guardrails)

| ✅ Do | ❌ Don't |
| :--- | :--- |
| Use semantic Tailwind tokens (`bg-surface`, `text-heading`, `border-default`, `bg-primary`) | Write raw palette colors (`bg-white`, `text-slate-900`) or manual `dark:bg-*` / `dark:border-*` classes in JSX |
| Keep `src/styles/tokens.css` and `src/constants/theme.constant.ts` strictly in sync | Pass `var(--...)` directly into Ant Design `ConfigProvider` / `ProLayout` color tokens |
| Drive UI primary accents via CSS `--primary` classes (`bg-primary`, `text-primary`, `border-primary`) | Subscribe to `state.layoutSettings.colorPrimary` just to set inline `style={{ color / borderColor }}` |
| Use Filled icons (`*Filled`) for navigation and primary action buttons | Mix thin outlined icons on high-emphasis primary CTA buttons when filled variants exist |
| Keep CSS overrides inside `@layer components` (after `@layer antd` / `@layer antd-pro`) | Resort to `!important` overrides or unlayered global CSS that breaks Tailwind v4 cascade |
| Use `App.useApp()` for toasts/modals and `react-hook-form` + `zod` v4 (`<Controller>`) for forms | Call static `message.success()` or push form keystroke `onChange` state into Redux |

---

## 9. Related Technical Documentation

- Core Coding Standards: [AGENTS.md](./AGENTS.md)
- Theming & Semantic Tokens Rules: [.agents/rules/theming.md](./.agents/rules/theming.md)
- Form & Validation Rules (RHF + Zod v4): [.agents/rules/react-hook-form-zod.md](./.agents/rules/react-hook-form-zod.md)
- Redux Global UI State Rules: [.agents/rules/redux.md](./.agents/rules/redux.md)
- TanStack Query + Axios Rules: [.agents/rules/tanstack-query.md](./.agents/rules/tanstack-query.md)
- Custom Scrollbar Guide: [docs/scrollbar.md](./docs/scrollbar.md)

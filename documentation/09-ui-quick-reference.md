# UI Quick Reference Guide

## Current Design System

### Color Palette

PinnacleAI uses a three-color system based on **Radix UI colors**:

#### 1. **Smoke** (Neutral Grays)
```
Light Mode:
├─ smoke-light-1: #fdfcfc  (Backgrounds)
├─ smoke-light-3: #f1f0f0  (Weak backgrounds)
├─ smoke-light-9: #8e8b8b  (Borders, dividers)
└─ smoke-light-12: #211e1e (Text, foreground)

Dark Mode:
├─ smoke-dark-1: #131010   (Backgrounds)
├─ smoke-dark-3: #252121   (Weak backgrounds)
├─ smoke-dark-9: #716c6b   (Borders, dividers)
└─ smoke-dark-12: #f1ecec  (Text, foreground)
```

#### 2. **Yuzu** (Yellow/Lime Accent)
```
Light Mode:
├─ yuzu-light-3: #f8fac5   (Highlight backgrounds)
├─ yuzu-light-9: #dcde8d   (Brand accent)
└─ yuzu-light-11: #7c7c2c  (Dark accent text)

Dark Mode:
├─ yuzu-dark-9: #fdffca    (Brand accent, glows)
└─ yuzu-dark-12: #eff1bd   (Lighter accent text)
```

#### 3. **Cobalt** (Blue Interactive)
```
Light Mode:
├─ cobalt-light-9: (Primary blue for buttons, links)
└─ cobalt-light-11: (Dark blue for hover)

Dark Mode:
├─ cobalt-dark-9: (Primary blue for buttons, links)
└─ cobalt-dark-11: (Lighter blue for hover)
```

---

## Typography

### Fonts
- **Sans-serif**: Inter (with font-feature-settings: "ss03" 1)
- **Monospace**: IBM Plex Mono (with font-feature-settings: "ss01" 1)

### Font Sizes
```css
--font-size-small: 13px    /* Labels, captions */
--font-size-base: 14px     /* Body text, UI text */
--font-size-large: 16px    /* Headings, emphasis */
--font-size-x-large: 20px  /* Page titles */
```

### Font Weights
```css
--font-weight-regular: 400  /* Normal text */
--font-weight-medium: 500   /* Emphasis, headings */
```

---

## Spacing System

Based on 0.25rem (4px) increments:

```css
--spacing: 0.25rem  (4px base unit)

Usage:
calc(var(--spacing) * 1)  = 4px
calc(var(--spacing) * 2)  = 8px   (Small gaps)
calc(var(--spacing) * 3)  = 12px
calc(var(--spacing) * 4)  = 16px  (Base padding)
calc(var(--spacing) * 6)  = 24px  (Section spacing)
calc(var(--spacing) * 8)  = 32px  (Large spacing)
```

---

## Border Radius

```css
--radius-xs: 0.125rem  (2px)  - Small elements
--radius-sm: 0.25rem   (4px)  - Buttons, inputs
--radius-md: 0.375rem  (6px)  - Cards, panels
--radius-lg: 0.5rem    (8px)  - Modals, dialogs
--radius-xl: 0.625rem  (10px) - Hero sections
```

---

## Shadows

### Small Shadow (xs)
```css
--shadow-xs:
  0 1px 2px -1px rgba(19, 16, 16, 0.04),
  0 1px 2px 0 rgba(19, 16, 16, 0.06),
  0 1px 3px 0 rgba(19, 16, 16, 0.08);
```
**Use for**: Buttons, small cards, tooltips

### Medium Shadow (md)
```css
--shadow-md:
  0 6px 8px -4px rgba(19, 16, 16, 0.12),
  0 4px 3px -2px rgba(19, 16, 16, 0.12),
  0 1px 2px -1px rgba(19, 16, 16, 0.12);
```
**Use for**: Modals, popovers, dropdown menus

### Border Shadows (Interactive States)
```css
--shadow-xs-border-focus:  /* Blue focus ring */
--shadow-xs-border-select: /* Selected state */
```

---

## Component Anatomy

### Button Component
**Files**: `/packages/ui/src/components/Button.tsx` + `Button.css`

**HTML Structure**:
```html
<button
  data-component="button"
  data-variant="primary|secondary|ghost|danger"
  data-size="small|medium|large"
>
  Button Text
</button>
```

**Variants**:
- `primary` - Cobalt blue, white text (main actions)
- `secondary` - Smoke gray background (secondary actions)
- `ghost` - Transparent, hover effect (tertiary actions)
- `danger` - Red variant (destructive actions)

**Sizes**:
- `small` - Compact buttons for tight spaces
- `medium` - Default size
- `large` - Hero/CTA buttons

### Card Component
**Files**: `/packages/ui/src/components/Card.tsx` + `Card.css`

**HTML Structure**:
```html
<div
  data-component="card"
  data-variant="default|elevated|outlined"
>
  <div data-slot="header">Card Header</div>
  <div data-slot="content">Card Content</div>
  <div data-slot="footer">Card Footer</div>
</div>
```

**Variants**:
- `default` - Subtle background, no border
- `elevated` - With shadow
- `outlined` - Border, no shadow

### Dialog/Modal Component
**Files**: `/packages/ui/src/components/Dialog.tsx` + `Dialog.css`

**HTML Structure**:
```html
<Dialog.Root open={isOpen}>
  <Dialog.Portal>
    <Dialog.Overlay data-component="dialog-overlay" />
    <Dialog.Content data-component="dialog-content">
      <Dialog.Title>Dialog Title</Dialog.Title>
      <Dialog.Description>Description text</Dialog.Description>
      <!-- Content -->
      <Dialog.CloseButton />
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

---

## Layout Patterns

### Main App Layout (`packages/app/src/pages/layout.tsx`)

```
┌────────────────────────────────────────────────┐
│  Header (Top navigation, breadcrumbs)         │
├───────────┬────────────────────────────────────┤
│           │                                    │
│  Sidebar  │  Main Content Area                 │
│  (240px)  │                                    │
│           │  <Outlet /> (Router content)       │
│  ┌─────┐  │                                    │
│  │Proj1│  │                                    │
│  │Proj2│  │                                    │
│  └─────┘  │                                    │
│           │                                    │
│  [+New]   │                                    │
│           │                                    │
├───────────┴────────────────────────────────────┤
│  Footer (Status bar, info)                    │
└────────────────────────────────────────────────┘
```

**Key Features**:
- Collapsible sidebar (toggle button)
- Resizable with `<ResizeHandle />`
- Responsive: collapses on mobile (< 768px)
- Drag-and-drop project reordering
- Persists state to localStorage

### Session Page Layout (`packages/app/src/pages/session.tsx`)

```
┌────────────────────────────────────────────────┐
│  Tab Bar: [file1.ts] [file2.tsx] [+]          │
├────────────────────────────┬───────────────────┤
│                            │                   │
│  Code Editor               │  Message Rail     │
│  (60% width)               │  (40% width)      │
│                            │                   │
│  [Code content here...]    │  ┌─────────────┐ │
│                            │  │ User: ...   │ │
│                            │  ├─────────────┤ │
│                            │  │ AI: ...     │ │
│                            │  └─────────────┘ │
├────────────────────────────┴───────────────────┤
│  Terminal (Collapsible)                        │
│  $ npm run dev                                 │
└────────────────────────────────────────────────┘
```

**Key Features**:
- Split-pane with resizable panels
- File tabs with drag-to-reorder
- Integrated terminal (ghostty-web)
- Diff viewer for code review
- Prompt input at bottom

---

## Common UI Patterns

### 1. **Data Attributes Pattern**
All components use `data-*` attributes for styling:

```tsx
// Component.tsx
<div
  data-component="feature-card"
  data-variant={props.variant}
  data-active={isActive()}
>
  Content
</div>
```

```css
/* Component.css */
[data-component="feature-card"] {
  /* Base styles */
}

[data-component="feature-card"][data-variant="premium"] {
  /* Variant styles */
}

[data-component="feature-card"][data-active="true"] {
  /* State styles */
}
```

### 2. **Slot Pattern**
For complex component layouts:

```tsx
<Card>
  <div data-slot="header">
    <h2>Title</h2>
  </div>
  <div data-slot="content">
    <p>Main content</p>
  </div>
  <div data-slot="footer">
    <Button>Action</Button>
  </div>
</Card>
```

```css
[data-slot="header"] {
  padding: var(--spacing) calc(var(--spacing) * 4);
  border-bottom: 1px solid var(--smoke-light-9);
}

[data-slot="content"] {
  padding: calc(var(--spacing) * 4);
}
```

### 3. **Responsive Pattern**
Mobile-first approach with breakpoints:

```css
/* Mobile first (default) */
[data-component="nav"] {
  flex-direction: column;
}

/* Tablet */
@media (min-width: 48rem) {
  [data-component="nav"] {
    flex-direction: row;
  }
}

/* Desktop */
@media (min-width: 64rem) {
  [data-component="nav"] {
    gap: calc(var(--spacing) * 6);
  }
}
```

---

## Practical Examples

### Example 1: Create a Notification Badge

**1. Create Component Files**:
```bash
cd packages/ui/src/components/
touch NotificationBadge.tsx NotificationBadge.css
```

**2. Write Component** (`NotificationBadge.tsx`):
```tsx
import "./NotificationBadge.css";
import { Component, Show } from "solid-js";

export interface NotificationBadgeProps {
  count: number;
  max?: number;
  variant?: "default" | "error" | "warning";
}

export const NotificationBadge: Component<NotificationBadgeProps> = (props) => {
  const displayCount = () => {
    const max = props.max ?? 99;
    return props.count > max ? `${max}+` : props.count;
  };

  return (
    <Show when={props.count > 0}>
      <span
        data-component="notification-badge"
        data-variant={props.variant ?? "default"}
      >
        {displayCount()}
      </span>
    </Show>
  );
};
```

**3. Style Component** (`NotificationBadge.css`):
```css
[data-component="notification-badge"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 calc(var(--spacing) * 1.5);
  border-radius: 10px;
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-medium);
  font-family: var(--font-family-sans);
  line-height: 1;
}

[data-component="notification-badge"][data-variant="default"] {
  background: var(--cobalt-light-9);
  color: white;
}

[data-component="notification-badge"][data-variant="error"] {
  background: #ef4444;
  color: white;
}

[data-component="notification-badge"][data-variant="warning"] {
  background: var(--yuzu-light-9);
  color: var(--yuzu-light-11);
}
```

**4. Export** (Add to `packages/ui/src/components/index.ts`):
```tsx
export * from "./NotificationBadge";
```

**5. Use in App**:
```tsx
import { NotificationBadge } from "@pinnacle/ui";

<IconButton>
  <BellIcon />
  <NotificationBadge count={5} variant="error" />
</IconButton>
```

---

### Example 2: Add Gradient Button Style

**File**: `/packages/ui/src/components/Button.css`

**Add at the end of the file**:
```css
/* Gradient variant */
[data-component="button"][data-variant="gradient"] {
  position: relative;
  background: linear-gradient(
    135deg,
    var(--cobalt-light-9) 0%,
    var(--yuzu-light-9) 100%
  );
  color: white;
  border: none;
  overflow: hidden;
  transition: all 200ms ease;
}

[data-component="button"][data-variant="gradient"]::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    var(--yuzu-light-9) 0%,
    var(--cobalt-light-9) 100%
  );
  opacity: 0;
  transition: opacity 200ms ease;
}

[data-component="button"][data-variant="gradient"]:hover::before {
  opacity: 1;
}

[data-component="button"][data-variant="gradient"] > * {
  position: relative;
  z-index: 1;
}
```

**Usage**:
```tsx
<Button variant="gradient">Get Started</Button>
```

---

### Example 3: Custom Terminal Theme

**File**: `/packages/app/src/pages/session.tsx`

Find the terminal configuration and modify:

```tsx
const terminalTheme = {
  background: "#0d1117",       // GitHub dark background
  foreground: "#c9d1d9",       // Light gray text
  cursor: "#58a6ff",           // Blue cursor
  cursorAccent: "#0d1117",
  selection: "#58a6ff4d",      // Semi-transparent blue
  black: "#484f58",
  red: "#ff7b72",
  green: "#3fb950",
  yellow: "#d29922",
  blue: "#58a6ff",
  magenta: "#bc8cff",
  cyan: "#39c5cf",
  white: "#b1bac4",
  brightBlack: "#6e7681",
  brightRed: "#ffa198",
  brightGreen: "#56d364",
  brightYellow: "#e3b341",
  brightBlue: "#79c0ff",
  brightMagenta: "#d2a8ff",
  brightCyan: "#56d4dd",
  brightWhite: "#f0f6fc",
};
```

---

### Example 4: Add Glassmorphism Effect

**Create a new CSS file**: `/packages/ui/src/styles/effects.css`

```css
/* Glassmorphism utility classes */
.glass {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
}

.glass-dark {
  background: rgba(19, 16, 16, 0.4);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(241, 236, 236, 0.1);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
}

/* Apply to components */
[data-component="card"][data-variant="glass"] {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

**Import in main styles**: `/packages/ui/src/styles/index.css`
```css
@import "./effects.css";
```

**Usage**:
```tsx
<Card variant="glass">
  Glassmorphic card content
</Card>
```

---

## Keyboard Shortcuts (Current Implementation)

### Global Shortcuts
- `Cmd/Ctrl + P` - Open command palette
- `Cmd/Ctrl + K` - Quick search
- `Cmd/Ctrl + B` - Toggle sidebar
- `Cmd/Ctrl + \` - Toggle terminal
- `Esc` - Close dialogs/modals

### Editor Shortcuts
- `Cmd/Ctrl + S` - Save file
- `Cmd/Ctrl + F` - Find in file
- `Cmd/Ctrl + Shift + F` - Find in project
- `Cmd/Ctrl + /` - Toggle comment

### Session Shortcuts
- `Cmd/Ctrl + Enter` - Send prompt
- `Cmd/Ctrl + Shift + R` - Review changes
- `Tab` - Accept suggestion
- `Shift + Tab` - Reject suggestion

---

## Animation Guidelines

### Transition Durations
```css
/* Quick interactions */
--duration-fast: 150ms;    /* Hover effects, button presses */

/* Standard transitions */
--duration-base: 250ms;    /* Modals, panels, dropdowns */

/* Slow animations */
--duration-slow: 350ms;    /* Page transitions, major changes */
```

### Easing Functions
```css
/* Natural feeling */
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);

/* Bouncy effect */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

/* Smooth acceleration */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

### Example Usage
```css
[data-component="modal"] {
  opacity: 0;
  transform: scale(0.95);
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

[data-component="modal"][data-open="true"] {
  opacity: 1;
  transform: scale(1);
}
```

---

## Accessibility Checklist

### Colors
- ✅ Text contrast ratio ≥ 4.5:1 for normal text
- ✅ Text contrast ratio ≥ 3:1 for large text (18px+)
- ✅ Interactive elements have focus indicators
- ✅ Don't rely solely on color to convey information

### Keyboard Navigation
- ✅ All interactive elements are keyboard accessible
- ✅ Tab order follows visual order
- ✅ Focus trap in modals/dialogs
- ✅ Esc key closes dialogs

### Screen Readers
- ✅ Semantic HTML (button, nav, main, article, etc.)
- ✅ ARIA labels for icon buttons
- ✅ ARIA live regions for dynamic content
- ✅ Alt text for images

### Motion
- ✅ Respect `prefers-reduced-motion` setting
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Performance Tips

### 1. **Lazy Load Components**
```tsx
import { lazy } from "solid-js";

const HeavyComponent = lazy(() => import("./HeavyComponent"));

<Suspense fallback={<Spinner />}>
  <HeavyComponent />
</Suspense>
```

### 2. **Memoize Expensive Computations**
```tsx
import { createMemo } from "solid-js";

const filteredList = createMemo(() => {
  return items().filter(item => item.active);
});
```

### 3. **Virtual Scrolling for Long Lists**
```tsx
import { VirtualList } from "virtua/solid";

<VirtualList data={items} itemSize={40}>
  {(item) => <ListItem {...item} />}
</VirtualList>
```

### 4. **Optimize Images**
- Use WebP format where possible
- Provide width/height attributes
- Lazy load images below the fold
- Use responsive images with srcset

---

## Testing UI Changes

### Visual Testing
```bash
# Start dev server
bun run dev

# Test in different browsers
- Chrome/Edge (Chromium)
- Firefox
- Safari (if on macOS)

# Test responsive design
- Mobile (375px width)
- Tablet (768px width)
- Desktop (1440px+ width)
```

### Accessibility Testing
```bash
# Use browser DevTools
- Chrome: Lighthouse Accessibility audit
- Firefox: Accessibility Inspector
- Edge: Accessibility Insights

# Manual testing
- Tab through all interactive elements
- Test with screen reader (VoiceOver, NVDA, JAWS)
- Check color contrast with DevTools
```

### Performance Testing
```bash
# Chrome DevTools Performance tab
1. Open DevTools > Performance
2. Record while interacting with UI
3. Look for:
   - Long tasks (> 50ms)
   - Layout shifts (CLS)
   - Excessive re-renders

# Lighthouse Performance audit
1. Open DevTools > Lighthouse
2. Run audit
3. Target score: > 90
```

---

## Quick Reference: File Locations

### Where to Make Changes

**Want to change...**
- **Global colors** → `/packages/ui/src/styles/colors.css`
- **Font sizes** → `/packages/ui/src/styles/theme.css`
- **Button styles** → `/packages/ui/src/components/Button.css`
- **Card layout** → `/packages/ui/src/components/Card.css`
- **Main layout** → `/packages/app/src/pages/layout.tsx`
- **Session page** → `/packages/app/src/pages/session.tsx`
- **Landing page** → `/packages/console/app/src/routes/index.tsx`
- **Header/nav** → `/packages/console/app/src/component/header.tsx`

### Where to Add New Components
```
/packages/ui/src/components/
├── NewComponent.tsx      # Component logic
├── NewComponent.css      # Component styles
└── index.ts              # Add export here
```

### Where to Add New Pages
```
/packages/app/src/pages/
└── new-page.tsx          # New page component

/packages/console/app/src/routes/
└── new-page.tsx          # New console route
```

---

## Common Issues & Solutions

### Issue: Styles not applying
**Solution**:
1. Ensure CSS file is imported in component
2. Check data attribute syntax matches CSS selector
3. Clear Vite cache: `rm -rf node_modules/.vite`
4. Hard refresh browser (Cmd/Ctrl + Shift + R)

### Issue: Component not rendering
**Solution**:
1. Check component is exported in `index.ts`
2. Verify import path: `@pinnacle/ui` or `@pinnacle/ui/components/ComponentName`
3. Check for TypeScript errors: `bun run typecheck`

### Issue: Dark mode not working
**Solution**:
1. Ensure both light and dark CSS variables are defined
2. Check for hardcoded colors (replace with CSS variables)
3. Test with browser DevTools > Rendering > Emulate CSS media

### Issue: Performance degradation
**Solution**:
1. Use `createMemo` for derived values
2. Lazy load heavy components
3. Use virtual scrolling for long lists
4. Check for unnecessary re-renders in DevTools

---

## Next Steps

After reading this guide, you should:
1. Explore the `/packages/ui/src/components/` directory
2. Try modifying a component's styles
3. Create a simple new component
4. Test changes in both light and dark mode
5. Refer to the main [UI Customization Guide](./08-ui-customization-guide.md) for deeper topics

For questions or contributions, please open an issue on GitHub!

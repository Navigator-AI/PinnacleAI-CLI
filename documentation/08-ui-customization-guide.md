# UI Customization Guide

## Table of Contents
1. [UI Architecture Overview](#ui-architecture-overview)
2. [UI Framework & Technology Stack](#ui-framework--technology-stack)
3. [Project Structure](#project-structure)
4. [Styling System](#styling-system)
5. [Key UI Components](#key-ui-components)
6. [Customization Guide](#customization-guide)
7. [Common UI Tweaks](#common-ui-tweaks)
8. [Best Practices](#best-practices)
9. [Development Workflow](#development-workflow)

---

## UI Architecture Overview

PinnacleAI CLI features **three distinct UI implementations**:

### 1. **Web Application** (`packages/app/`)
- Standalone web UI that connects to local CLI server
- Platform: "web"
- Communicates with localhost:4096
- Entry point: `/packages/app/src/entry.tsx`

### 2. **Desktop Application** (`packages/desktop/`)
- Tauri-based native desktop app
- Platform: "tauri"
- Wraps the web UI with native capabilities
- Entry point: `/packages/desktop/src/index.tsx`
- Features: File dialogs, auto-updater, native menus, system integration

### 3. **Console/Web Portal** (`packages/console/app/`)
- Marketing and authentication website
- Server-side rendered with SolidJS Start
- Entry point: `/packages/console/app/src/app.tsx`
- Routes: download, enterprise, workspace, billing

---

## UI Framework & Technology Stack

### Primary Framework: **Solid.js**
- Reactive JavaScript framework (v1.9.10)
- SolidJS Router for routing
- SolidJS Meta for SEO
- SolidJS Start for SSR (console app)

### Component Library: **Kobalte**
- Built on @kobalte/core for accessible, unstyled UI primitives
- Components: Button, Dialog, Checkbox, Dropdown, Select, Tabs, Toast, Tooltip, and more

### Build Tools
- **Vite** - Fast bundler with HMR
- **TypeScript** - Type safety throughout
- **Tailwind CSS v4** - Utility-first CSS framework

### Key Libraries
- **Syntax Highlighting**: Shiki
- **Markdown**: marked + marked-shiki
- **Terminal**: ghostty-web
- **Drag & Drop**: @thisbeyond/solid-dnd
- **Diffing**: @pierre/diffs, diff
- **Virtual Scrolling**: virtua
- **Icons**: vite-plugin-icons-spritesheet

---

## Project Structure

```
packages/
├── ui/                          # Shared UI Component Library
│   ├── src/
│   │   ├── components/          # 60+ reusable components
│   │   │   ├── Button.tsx       # Each component has .tsx + .css pair
│   │   │   ├── Button.css
│   │   │   ├── Card.tsx
│   │   │   ├── Card.css
│   │   │   └── ... (60+ components)
│   │   ├── styles/              # Global styling
│   │   │   ├── theme.css        # Design tokens
│   │   │   ├── colors.css       # Color palette
│   │   │   ├── tailwind/        # Tailwind configuration
│   │   │   └── fonts/           # Font files
│   │   ├── context/             # UI contexts
│   │   ├── hooks/               # Reusable hooks
│   │   └── assets/              # Icons, fonts, audio
│
├── app/                         # Main Desktop/Web Application
│   ├── src/
│   │   ├── app.tsx              # Root app component
│   │   ├── entry.tsx            # Web entry point
│   │   ├── pages/
│   │   │   ├── layout.tsx       # Main layout (864 lines)
│   │   │   ├── session.tsx      # Session workspace (927 lines)
│   │   │   ├── home.tsx         # Project selection
│   │   │   └── error.tsx        # Error page
│   │   ├── components/          # App-specific components
│   │   └── context/             # App contexts
│
├── desktop/                     # Tauri Desktop Wrapper
│   ├── src/
│   │   └── index.tsx            # Desktop entry with Tauri integration
│   └── src-tauri/               # Rust backend
│
└── console/                     # Web Console/Marketing Site
    └── app/
        ├── src/
        │   ├── app.tsx          # Console root
        │   ├── routes/          # File-based routing
        │   │   ├── index.tsx    # Landing page
        │   │   ├── download.tsx # Download page
        │   │   ├── brand/       # Brand assets page
        │   │   └── ...
        │   └── component/       # Console components
        │       ├── header.tsx   # Site header
        │       ├── footer.tsx   # Site footer
        │       └── ...
```

---

## Styling System

### Hybrid CSS Architecture

PinnacleAI uses a **multi-layered CSS approach**:

#### 1. **CSS Layers** (Organized Cascade)
```css
@layer theme, base, components, utilities;
```

#### 2. **Tailwind CSS v4**
- Primary utility framework
- Custom configuration in `/packages/ui/src/styles/tailwind/`
- Integrated via `@tailwindcss/vite` plugin

#### 3. **CSS Custom Properties** (Design Tokens)
Located in `/packages/ui/src/styles/theme.css`:

```css
:root {
  /* Fonts */
  --font-sans: "Inter", sans-serif;
  --font-mono: "IBM Plex Mono", monospace;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;

  /* Colors - See colors.css */
  --color-smoke-50: ...;
  --color-yuzu-500: ...;
  --color-cobalt-600: ...;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}
```

#### 4. **Component-Scoped CSS**
Each component uses data attributes for styling:

```css
/* Button.css */
[data-component="button"] {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
}

[data-component="button"][data-variant="primary"] {
  background: var(--color-cobalt-600);
  color: white;
}

[data-component="button"][data-size="large"] {
  padding: var(--space-md) var(--space-lg);
  font-size: 16px;
}
```

#### 5. **Color System**
Located in `/packages/ui/src/styles/colors.css`:

**Main Palettes:**
- **Smoke** (grays): smoke-50 to smoke-950
- **Yuzu** (yellow/accent): yuzu-50 to yuzu-950
- **Cobalt** (blue/primary): cobalt-50 to cobalt-950

**Semantic Colors:**
```css
--color-background: var(--color-smoke-50);
--color-foreground: var(--color-smoke-950);
--color-primary: var(--color-cobalt-600);
--color-accent: var(--color-yuzu-500);
--color-border: var(--color-smoke-200);
```

---

## Key UI Components

### Core Components (`packages/ui/src/components/`)

#### Layout Components
- **`Card.tsx`** - Container with shadow/border
- **`Accordion.tsx`** - Collapsible sections
- **`Tabs.tsx`** - Tab navigation
- **`Collapsible.tsx`** - Expandable content
- **`ResizeHandle.tsx`** - Draggable panel dividers

#### Form Components
- **`Button.tsx`** - Primary interaction element
- **`IconButton.tsx`** - Icon-only button
- **`TextField.tsx`** - Text input field
- **`Checkbox.tsx`** - Checkbox input
- **`Select.tsx`** - Dropdown selection
- **`Switch.tsx`** - Toggle switch

#### Display Components
- **`Avatar.tsx`** - User/profile images
- **`Badge.tsx`** - Status indicators
- **`Spinner.tsx`** - Loading indicator
- **`Logo.tsx`** - Brand logo component
- **`FileIcon.tsx`** - File type icons
- **`ProviderIcon.tsx`** - AI provider logos

#### Advanced Components
- **`Code.tsx`** - Syntax-highlighted code viewer
- **`Diff.tsx`** - Side-by-side diff viewer
- **`DiffChanges.tsx`** - Inline diff changes
- **`Markdown.tsx`** - Markdown renderer
- **`SessionTurn.tsx`** - Chat turn display
- **`SessionMessageRail.tsx`** - Message history
- **`MessagePart.tsx`** - Individual message parts

#### Dialog Components
- **`Dialog.tsx`** - Modal dialogs
- **`Popover.tsx`** - Floating popovers
- **`Tooltip.tsx`** - Hover tooltips
- **`Toast.tsx`** - Notification toasts
- **`DropdownMenu.tsx`** - Context menus

---

## Customization Guide

### 1. **Changing Colors**

#### Global Color Scheme
Edit `/packages/ui/src/styles/colors.css`:

```css
/* Change primary color from cobalt to purple */
:root {
  --color-primary: #8b5cf6;  /* Purple-500 */
  --color-primary-hover: #7c3aed;  /* Purple-600 */
  --color-primary-active: #6d28d9;  /* Purple-700 */
}

/* Or use existing palette */
:root {
  --color-primary: var(--color-yuzu-600);  /* Use yuzu as primary */
}
```

#### Component-Specific Colors
Edit the component's CSS file:

```css
/* packages/ui/src/components/Button.css */
[data-component="button"][data-variant="primary"] {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}
```

### 2. **Customizing Typography**

#### Global Font Changes
Edit `/packages/ui/src/styles/theme.css`:

```css
:root {
  /* Replace Inter with custom font */
  --font-sans: "SF Pro Display", -apple-system, sans-serif;

  /* Replace IBM Plex Mono with custom monospace */
  --font-mono: "JetBrains Mono", "Fira Code", monospace;

  /* Font sizes */
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
}
```

#### Add Custom Font Files
1. Place font files in `/packages/ui/src/styles/fonts/`
2. Import in `/packages/ui/src/styles/theme.css`:

```css
@font-face {
  font-family: "Custom Font";
  src: url("./fonts/CustomFont-Regular.woff2") format("woff2");
  font-weight: 400;
}
```

### 3. **Modifying Layout**

#### Main App Layout
Edit `/packages/app/src/pages/layout.tsx`:

```tsx
// Change sidebar width
const [sidebarWidth, setSidebarWidth] = createSignal(280);  // Default: 240px

// Change collapsible behavior
const [sidebarCollapsed, setSidebarCollapsed] = createSignal(false);

// Modify sidebar content order
// Swap project list and session list positions
```

#### Session Page Layout
Edit `/packages/app/src/pages/session.tsx`:

```tsx
// Change default panel sizes
const [leftPanelSize, setLeftPanelSize] = createSignal(60);  // 60% for editor

// Change terminal position (bottom vs right)
// Modify ResizeHandle orientation

// Adjust tab bar height
```

### 4. **Adding New Components**

#### Step 1: Create Component Files
```bash
cd packages/ui/src/components/
touch CustomComponent.tsx CustomComponent.css
```

#### Step 2: Write Component
```tsx
// CustomComponent.tsx
import "./CustomComponent.css";
import { Component } from "solid-js";

export interface CustomComponentProps {
  variant?: "default" | "special";
  size?: "sm" | "md" | "lg";
}

export const CustomComponent: Component<CustomComponentProps> = (props) => {
  return (
    <div
      data-component="custom"
      data-variant={props.variant ?? "default"}
      data-size={props.size ?? "md"}
    >
      {props.children}
    </div>
  );
};
```

#### Step 3: Style Component
```css
/* CustomComponent.css */
[data-component="custom"] {
  padding: var(--space-md);
  border-radius: var(--radius-md);
  background: var(--color-background);
}

[data-component="custom"][data-variant="special"] {
  background: var(--color-primary);
  color: white;
}

[data-component="custom"][data-size="sm"] {
  padding: var(--space-sm);
}
```

#### Step 4: Export Component
Add to `/packages/ui/src/components/index.ts`:

```tsx
export * from "./CustomComponent";
```

### 5. **Customizing Icons**

#### File Icons
Icons are auto-generated via `vite-plugin-icons-spritesheet`.

To customize, edit `/packages/ui/src/assets/icons/`:
- Add new SVG files
- Icons automatically become available as `<Icon name="filename" />`

#### Provider Icons
Provider logos are fetched from models.dev.

To add custom provider icons:
1. Add SVG to `/packages/ui/src/assets/providers/`
2. Update `ProviderIcon.tsx` mapping

### 6. **Theming (Light/Dark Mode)**

#### Add Dark Mode Support
Currently uses system preference detection. To add manual toggle:

1. **Create Theme Context** (`packages/app/src/context/theme.tsx`):

```tsx
import { createContext, useContext, createSignal, ParentComponent } from "solid-js";

type Theme = "light" | "dark" | "system";

const ThemeContext = createContext<{
  theme: () => Theme;
  setTheme: (theme: Theme) => void;
}>();

export const ThemeProvider: ParentComponent = (props) => {
  const [theme, setTheme] = createSignal<Theme>("system");

  // Apply theme to document
  createEffect(() => {
    const current = theme();
    if (current === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      document.documentElement.dataset.theme = systemTheme;
    } else {
      document.documentElement.dataset.theme = current;
    }
  });

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {props.children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext)!;
```

2. **Add Dark Mode Styles** (`packages/ui/src/styles/theme.css`):

```css
:root[data-theme="light"] {
  --color-background: var(--color-smoke-50);
  --color-foreground: var(--color-smoke-950);
}

:root[data-theme="dark"] {
  --color-background: var(--color-smoke-950);
  --color-foreground: var(--color-smoke-50);
}
```

3. **Add Theme Toggle Component**:

```tsx
import { useTheme } from "~/context/theme";

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  return (
    <button onClick={() => setTheme(theme() === "dark" ? "light" : "dark")}>
      {theme() === "dark" ? "🌞" : "🌙"}
    </button>
  );
};
```

---

## Common UI Tweaks

### 1. **Change Sidebar Behavior**

**File:** `/packages/app/src/pages/layout.tsx`

```tsx
// Auto-collapse sidebar on small screens
const isMobile = () => window.innerWidth < 768;

createEffect(() => {
  if (isMobile()) {
    setSidebarCollapsed(true);
  }
});

// Remember sidebar state in localStorage
const [sidebarCollapsed, setSidebarCollapsed] = createSignal(
  localStorage.getItem("sidebar-collapsed") === "true"
);

createEffect(() => {
  localStorage.setItem("sidebar-collapsed", String(sidebarCollapsed()));
});
```

### 2. **Customize Code Syntax Highlighting**

**File:** `/packages/ui/src/components/Code.tsx`

```tsx
import { createHighlighter } from "shiki";

// Change theme
const highlighter = await createHighlighter({
  themes: ["github-dark", "github-light"],  // Change themes
  langs: ["typescript", "javascript", "python"],  // Add languages
});

// Use custom theme
const highlighter = await createHighlighter({
  themes: [{
    name: "custom",
    settings: [
      {
        scope: ["keyword"],
        settings: { foreground: "#ff79c6" }
      },
      // ... more token styles
    ]
  }],
});
```

### 3. **Modify Terminal Appearance**

**File:** `/packages/app/src/pages/session.tsx`

```tsx
// Terminal configuration via ghostty-web
const terminalConfig = {
  fontSize: 14,  // Change font size
  fontFamily: "JetBrains Mono",  // Change font
  theme: "dracula",  // Change theme
  cursorStyle: "block",  // block | underline | bar
  cursorBlink: true,
};
```

### 4. **Adjust Animation Speeds**

**File:** `/packages/ui/src/styles/theme.css`

```css
:root {
  --transition-fast: 150ms;
  --transition-base: 250ms;
  --transition-slow: 350ms;

  /* Use in components */
  transition: all var(--transition-base) ease;
}

/* Disable animations for reduced motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 5. **Customize Button Styles**

**File:** `/packages/ui/src/components/Button.css`

```css
/* Add gradient button variant */
[data-component="button"][data-variant="gradient"] {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

[data-component="button"][data-variant="gradient"]:hover {
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
  transform: translateY(-2px);
}

/* Add glassmorphism effect */
[data-component="button"][data-variant="glass"] {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### 6. **Add Custom Scrollbars**

**File:** `/packages/ui/src/styles/base.css`

```css
/* Webkit browsers (Chrome, Safari) */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--color-smoke-100);
  border-radius: var(--radius-sm);
}

::-webkit-scrollbar-thumb {
  background: var(--color-smoke-400);
  border-radius: var(--radius-sm);
}

::-webkit-scrollbar-thumb:hover {
  background: var(--color-smoke-500);
}

/* Firefox */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--color-smoke-400) var(--color-smoke-100);
}
```

---

## Best Practices

### 1. **Component Design**
- ✅ Use data attributes for styling: `data-component`, `data-variant`, `data-size`
- ✅ Pair each `.tsx` component with a `.css` file
- ✅ Use CSS custom properties for values that might change
- ✅ Keep components small and focused (< 300 lines)
- ❌ Avoid inline styles except for dynamic values
- ❌ Don't use global CSS selectors (use scoped data attributes)

### 2. **Styling**
- ✅ Use design tokens from `theme.css`
- ✅ Follow mobile-first responsive design
- ✅ Test with different screen sizes
- ✅ Support reduced motion preferences
- ❌ Avoid hardcoded colors (use CSS variables)
- ❌ Don't override Tailwind utilities unnecessarily

### 3. **Performance**
- ✅ Use `createMemo` for expensive computations
- ✅ Lazy load heavy components with `lazy()`
- ✅ Use virtual scrolling for long lists (`virtua`)
- ✅ Optimize images and SVGs
- ❌ Avoid unnecessary re-renders
- ❌ Don't load all icons upfront

### 4. **Accessibility**
- ✅ Use semantic HTML elements
- ✅ Provide ARIA labels for icon buttons
- ✅ Ensure keyboard navigation works
- ✅ Test with screen readers
- ✅ Maintain sufficient color contrast (4.5:1 minimum)
- ❌ Don't rely solely on color to convey information

### 5. **State Management**
- ✅ Use Solid's `createSignal` for local state
- ✅ Use `createStore` for complex objects
- ✅ Use Context for global state
- ✅ Persist important state to localStorage
- ❌ Avoid prop drilling (use Context instead)
- ❌ Don't overuse global state

---

## Development Workflow

### 1. **Setup Development Environment**

```bash
# Install dependencies
bun install

# Start development servers
bun run dev

# Build for production
bun run build

# Type checking
bun run typecheck

# Run tests
bun test
```

### 2. **Development Servers**

```bash
# Web app (packages/app)
cd packages/app
bun run dev
# Opens at http://localhost:3000

# Desktop app (packages/desktop)
cd packages/desktop
bun run dev
# Launches Tauri desktop app

# Console (packages/console)
cd packages/console/app
bun run dev
# Opens at http://localhost:3001
```

### 3. **Hot Module Replacement (HMR)**

All packages support HMR via Vite:
- Edit any `.tsx` or `.css` file
- Changes reflect immediately in browser
- Component state is preserved
- No page reload needed

### 4. **Component Development Workflow**

```bash
# 1. Create component
cd packages/ui/src/components/
touch NewComponent.tsx NewComponent.css

# 2. Write component with TypeScript
# 3. Style component with CSS
# 4. Export in index.ts

# 5. Test in Storybook (if available) or in app
cd packages/app
bun run dev

# 6. Import and use
import { NewComponent } from "@pinnacle/ui";
```

### 5. **Debugging**

```tsx
// Use Solid DevTools (browser extension)
import { createSignal } from "solid-js";

const [count, setCount] = createSignal(0);

// Debug renders
createEffect(() => {
  console.log("Count changed:", count());
});

// Debug props
export const Component = (props) => {
  console.log("Props:", props);
  return <div>{props.children}</div>;
};
```

### 6. **Building for Production**

```bash
# Build all packages
bun run build

# Build specific package
cd packages/app
bun run build

# Desktop app (all platforms)
cd packages/desktop
bun run build

# Desktop app (specific platform)
bun run build:mac
bun run build:windows
bun run build:linux
```

---

## File Reference: Key UI Files

### Entry Points
- `/packages/app/src/entry.tsx` - Web app entry
- `/packages/desktop/src/index.tsx` - Desktop app entry
- `/packages/console/app/src/entry-client.tsx` - Console client entry
- `/packages/console/app/src/entry-server.tsx` - Console server entry

### Main Layout Files
- `/packages/app/src/pages/layout.tsx` (864 lines) - Primary layout with sidebar
- `/packages/app/src/pages/session.tsx` (927 lines) - Session workspace
- `/packages/app/src/pages/home.tsx` - Project selection page
- `/packages/app/src/app.tsx` - App root with providers

### Console Pages
- `/packages/console/app/src/routes/index.tsx` - Landing page
- `/packages/console/app/src/routes/download.tsx` - Download page
- `/packages/console/app/src/routes/brand/index.tsx` - Brand assets page
- `/packages/console/app/src/component/header.tsx` - Site header
- `/packages/console/app/src/component/footer.tsx` - Site footer

### Global Styles
- `/packages/ui/src/styles/theme.css` - Design tokens
- `/packages/ui/src/styles/colors.css` - Color palette
- `/packages/ui/src/styles/base.css` - Base styles
- `/packages/ui/src/styles/tailwind/` - Tailwind configuration

### Core Components (Top 20 Most Used)
1. `/packages/ui/src/components/Button.tsx` + `.css`
2. `/packages/ui/src/components/Card.tsx` + `.css`
3. `/packages/ui/src/components/Dialog.tsx` + `.css`
4. `/packages/ui/src/components/TextField.tsx` + `.css`
5. `/packages/ui/src/components/Code.tsx` + `.css`
6. `/packages/ui/src/components/Diff.tsx` + `.css`
7. `/packages/ui/src/components/Tabs.tsx` + `.css`
8. `/packages/ui/src/components/Markdown.tsx` + `.css`
9. `/packages/ui/src/components/Avatar.tsx` + `.css`
10. `/packages/ui/src/components/Spinner.tsx` + `.css`
11. `/packages/ui/src/components/SessionTurn.tsx` + `.css`
12. `/packages/ui/src/components/SessionMessageRail.tsx` + `.css`
13. `/packages/ui/src/components/ResizeHandle.tsx` + `.css`
14. `/packages/ui/src/components/Tooltip.tsx` + `.css`
15. `/packages/ui/src/components/Toast.tsx` + `.css`
16. `/packages/ui/src/components/Select.tsx` + `.css`
17. `/packages/ui/src/components/Checkbox.tsx` + `.css`
18. `/packages/ui/src/components/Badge.tsx` + `.css`
19. `/packages/ui/src/components/FileIcon.tsx` + `.css`
20. `/packages/ui/src/components/Logo.tsx` + `.css`

### Context Providers
- `/packages/app/src/context/layout.tsx` - Layout state
- `/packages/app/src/context/sdk.tsx` - SDK integration
- `/packages/app/src/context/sync.tsx` - Real-time sync
- `/packages/app/src/context/terminal.tsx` - Terminal state
- `/packages/app/src/context/prompt.tsx` - Prompt input
- `/packages/ui/src/context/Dialog.tsx` - Dialog management
- `/packages/ui/src/context/Code.tsx` - Code highlighting
- `/packages/ui/src/context/Diff.tsx` - Diff rendering
- `/packages/ui/src/context/Marked.tsx` - Markdown rendering

---

## Example: Creating a Custom Theme

### Step 1: Define Your Color Palette

Edit `/packages/ui/src/styles/colors.css`:

```css
:root {
  /* Custom "Aurora" theme - Purple & Teal */
  --color-aurora-purple-50: #faf5ff;
  --color-aurora-purple-500: #a855f7;
  --color-aurora-purple-900: #581c87;

  --color-aurora-teal-50: #f0fdfa;
  --color-aurora-teal-500: #14b8a6;
  --color-aurora-teal-900: #134e4a;

  /* Apply to semantic colors */
  --color-primary: var(--color-aurora-purple-500);
  --color-accent: var(--color-aurora-teal-500);
  --color-background: var(--color-aurora-purple-50);
  --color-foreground: var(--color-aurora-purple-900);
}
```

### Step 2: Update Component Styles

Edit component CSS files to use new colors:

```css
/* Button.css */
[data-component="button"][data-variant="primary"] {
  background: var(--color-primary);
  color: white;
}

/* Card.css */
[data-component="card"] {
  background: var(--color-background);
  border: 1px solid var(--color-aurora-purple-500);
}
```

### Step 3: Add Custom Gradients

```css
/* theme.css */
:root {
  --gradient-aurora: linear-gradient(
    135deg,
    var(--color-aurora-purple-500) 0%,
    var(--color-aurora-teal-500) 100%
  );
}

/* Use in components */
[data-component="hero"] {
  background: var(--gradient-aurora);
}
```

### Step 4: Test Across Apps

```bash
# Test in web app
cd packages/app && bun run dev

# Test in desktop app
cd packages/desktop && bun run dev

# Test in console
cd packages/console/app && bun run dev
```

---

## Troubleshooting

### Issue: Styles Not Updating
**Solution:**
1. Clear Vite cache: `rm -rf node_modules/.vite`
2. Restart dev server
3. Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+R)

### Issue: Component Not Rendering
**Solution:**
1. Check import path: `import { Component } from "@pinnacle/ui"`
2. Verify export in `/packages/ui/src/components/index.ts`
3. Check for TypeScript errors: `bun run typecheck`

### Issue: CSS Not Loading
**Solution:**
1. Ensure CSS file is imported in component: `import "./Component.css"`
2. Check CSS file is in same directory as component
3. Verify Vite CSS plugin is configured

### Issue: Dark Mode Not Working
**Solution:**
1. Check for `prefers-color-scheme` media queries
2. Verify CSS variables are defined for both themes
3. Test with system theme toggle

---

## Resources

### Documentation
- **Solid.js Docs**: https://www.solidjs.com/docs
- **Kobalte Docs**: https://kobalte.dev/docs/core/overview/introduction
- **Tailwind CSS Docs**: https://tailwindcss.com/docs
- **Vite Docs**: https://vitejs.dev/guide

### UI Inspiration
- **Radix UI**: https://www.radix-ui.com
- **shadcn/ui**: https://ui.shadcn.com
- **Vercel Design**: https://vercel.com/design

### Tools
- **Solid DevTools**: Browser extension for debugging
- **Vite DevTools**: Built-in with Vite
- **React DevTools**: Works with Solid components (limited)

---

## Contributing

When contributing UI changes:

1. **Follow existing patterns** - Match the style of existing components
2. **Test responsiveness** - Ensure components work on mobile and desktop
3. **Document changes** - Update this guide if adding new patterns
4. **Consider accessibility** - Use semantic HTML and ARIA labels
5. **Optimize performance** - Use memoization and lazy loading when appropriate

---

## Conclusion

PinnacleAI CLI's UI system is built on modern, performant technologies with a focus on:
- **Reactivity** (Solid.js)
- **Accessibility** (Kobalte)
- **Flexibility** (CSS Custom Properties)
- **Developer Experience** (TypeScript, Vite, HMR)

This guide should help you understand the UI architecture and make customizations with confidence. For questions or issues, please refer to the main project documentation or open an issue on GitHub.

Happy customizing! 🎨

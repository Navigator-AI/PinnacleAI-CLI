# UI Documentation Summary

This directory contains comprehensive UI customization guides for PinnacleAI CLI.

---

## Documentation Files

### 1. **UI Customization Guide** (`08-ui-customization-guide.md`)

**For**: Web App, Desktop App, and Console/Marketing Website

Comprehensive guide covering:

- UI architecture (Solid.js, Kobalte, Tailwind CSS v4)
- 3 UI implementations (Web, Desktop, Console)
- 60+ reusable UI components
- Styling system (CSS layers, custom properties)
- Creating custom components
- Theming and dark mode
- Development workflow
- Best practices

**Use this for**: Customizing the graphical web/desktop interfaces

---

### 2. **UI Quick Reference** (`09-ui-quick-reference.md`)

**For**: Web App, Desktop App, and Console

Quick reference guide with:

- Design system (colors, typography, spacing)
- Component anatomy and examples
- Layout patterns with diagrams
- 4 complete practical examples
- Keyboard shortcuts
- Animation guidelines
- Accessibility checklist
- Performance tips
- Troubleshooting

**Use this for**: Quick lookups and copy-paste examples for graphical UIs

---

### 3. **TUI Customization Guide** (`10-tui-customization-guide.md`)

**For**: Terminal User Interface (the actual `pinnacle` command in terminal)

Comprehensive TUI guide covering:

- TUI architecture (OpenTUI + SolidJS)
- 37 built-in color themes
- Creating custom themes (with JSON schema)
- TUI components (logo, prompt, dialogs, toasts)
- Layout customization with flexbox
- Keybinding system
- Advanced customization
- Performance optimization

**Use this for**: Customizing the terminal interface that appears when you run `pinnacle`

---

## Which Guide Should I Use?

### I want to customize the **terminal interface** when I run `pinnacle`:

→ **Read: `10-tui-customization-guide.md`**

This is the Terminal User Interface (TUI) that runs directly in your terminal with:

- ASCII art logo
- Interactive command prompt
- Message display
- File tree sidebar
- Color themes

### I want to customize the **web or desktop application**:

→ **Read: `08-ui-customization-guide.md` + `09-ui-quick-reference.md`**

These are the graphical interfaces accessed via:

- Web browser (http://localhost:3000)
- Desktop app (Tauri application)
- Console website (pinnacle-cli.ai)

---

## Quick Start Guides

### Changing TUI Colors (Terminal Interface)

**Option 1: Use Built-in Theme**

1. Run `pinnacle`
2. Press `Ctrl+X`
3. Type "Switch theme"
4. Select from 37 themes (dracula, tokyonight, nord, etc.)

**Option 2: Create Custom Theme**

```bash
# Create theme file
mkdir -p .pinnacle/themes
nano .pinnacle/themes/my-theme.json
```

```json
{
  "$schema": "https://pinnacle-cli.ai/theme.json",
  "defs": {
    "primary": "#ff6b6b",
    "bg": "#1e1e2e"
  },
  "theme": {
    "primary": { "dark": "primary", "light": "primary" },
    "background": { "dark": "bg", "light": "#ffffff" }
    // ... more properties
  }
}
```

Then switch to it via `Ctrl+X` → "Switch theme"

**See**: `10-tui-customization-guide.md` for complete theme schema

---

### Changing Web/Desktop UI Colors

**Edit**: `/packages/ui/src/styles/colors.css`

```css
:root {
  /* Change primary color */
  --color-primary: #8b5cf6; /* Purple */

  /* Or use existing palette */
  --color-primary: var(--color-yuzu-600);
}
```

**See**: `08-ui-customization-guide.md` Section 6.1

---

### Changing Fonts

**TUI (Terminal)**:
Terminal fonts are controlled by your terminal emulator settings (iTerm2, Alacritty, Windows Terminal, etc.)

**Web/Desktop**:
Edit `/packages/ui/src/styles/theme.css`:

```css
:root {
  --font-family-sans: "SF Pro Display", sans-serif;
  --font-family-mono: "JetBrains Mono", monospace;
}
```

Add font files to `/packages/ui/src/styles/fonts/`

**See**: `08-ui-customization-guide.md` Section 6.2

---

### Customizing TUI Logo

**Edit**: `/packages/pinnacle/src/cli/cmd/tui/component/logo.tsx`

```tsx
export const Logo = () => {
  const theme = useTheme()

  return (
    <box>
      <text color={theme.primary}>
        {`
 ██╗   ██╗ ██████╗ ██╗   ██╗██████╗
 ╚██╗ ██╔╝██╔═══██╗██║   ██║██╔══██╗
  ╚████╔╝ ██║   ██║██║   ██║██████╔╝
   ╚██╔╝  ██║   ██║██║   ██║██╔══██╗
    ██║   ╚██████╔╝╚██████╔╝██║  ██║
    ╚═╝    ╚═════╝  ╚═════╝ ╚═╝  ╚═╝
`}
      </text>
    </box>
  )
}
```

Use https://patorjk.com/software/taag/ to generate ASCII art

**See**: `10-tui-customization-guide.md` Section 4.1

---

### Customizing Keybindings

**Edit**: `.pinnacle/pinnacle.jsonc`

```jsonc
{
  "keybinds": {
    "commandPalette": "ctrl+p",
    "leader": "ctrl+a",
    "leaderKeybinds": {
      "s": "saveSession",
      "t": "switchTheme",
      "m": "switchModel",
    },
  },
}
```

**See**: `10-tui-customization-guide.md` Section 6

---

## Development Workflow

### Working on TUI (Terminal Interface)

```bash
# Build and run TUI
cd packages/pinnacle
bun run build
./dist/pinnacle-cli-linux-x64/bin/pinnacle

# Or run in development
bun run dev
```

**Files to edit**:

- Components: `/packages/pinnacle/src/cli/cmd/tui/component/`
- Themes: `/packages/pinnacle/src/cli/cmd/tui/context/theme/`
- Routes: `/packages/pinnacle/src/cli/cmd/tui/routes/`
- UI: `/packages/pinnacle/src/cli/cmd/tui/ui/`

### Working on Web/Desktop UI

```bash
# Web app
cd packages/app
bun run dev
# Opens at http://localhost:3000

# Desktop app
cd packages/desktop
bun run dev
# Launches Tauri desktop app

# Console website
cd packages/console/app
bun run dev
# Opens at http://localhost:3001
```

**Files to edit**:

- Components: `/packages/ui/src/components/`
- Styles: `/packages/ui/src/styles/`
- App pages: `/packages/app/src/pages/`
- Console pages: `/packages/console/app/src/routes/`

---

## Architecture Overview

```
PinnacleAI CLI
│
├─ TUI (Terminal Interface)
│  ├─ Framework: OpenTUI + SolidJS
│  ├─ Location: packages/pinnacle/src/cli/cmd/tui/
│  ├─ Themes: 37 built-in JSON themes
│  ├─ Entry: `pinnacle` command
│  └─ Customization: Theme JSON files, component editing
│
├─ Web App
│  ├─ Framework: SolidJS + Vite
│  ├─ Location: packages/app/
│  ├─ Styling: Tailwind CSS v4 + CSS custom properties
│  ├─ Entry: http://localhost:3000
│  └─ Customization: CSS variables, component files
│
├─ Desktop App
│  ├─ Framework: Tauri + SolidJS
│  ├─ Location: packages/desktop/
│  ├─ Platform: Native (macOS, Windows, Linux)
│  ├─ Entry: Desktop application binary
│  └─ Customization: Same as Web App (wraps it)
│
└─ Console/Website
   ├─ Framework: SolidJS Start (SSR)
   ├─ Location: packages/console/app/
   ├─ Purpose: Marketing, auth, downloads
   ├─ Entry: pinnacle-cli.ai
   └─ Customization: Routes, components, styles
```

---

## Color Systems

### TUI Color System (Terminal)

- **Theme-based**: JSON files define all colors
- **37 built-in themes**: dracula, tokyonight, nord, gruvbox, etc.
- **Dark/Light variants**: Auto-detects terminal background
- **Customizable**: Create custom theme JSONs
- **Properties**: 50+ color properties for UI, diff, markdown, syntax

### Web/Desktop Color System

- **CSS Custom Properties**: Design tokens in CSS
- **3-palette system**: Smoke (gray), Yuzu (yellow), Cobalt (blue)
- **Radix UI inspired**: Systematic color scales
- **Semantic colors**: background, foreground, primary, accent, etc.
- **Customizable**: Edit CSS variables

---

## Technology Comparison

| Feature         | TUI               | Web/Desktop         |
| --------------- | ----------------- | ------------------- |
| **Framework**   | OpenTUI + SolidJS | SolidJS + Vite      |
| **Rendering**   | Terminal (ANSI)   | Browser (DOM)       |
| **Styling**     | Theme JSON        | CSS + Tailwind      |
| **Components**  | `<box>`, `<text>` | `<div>`, `<button>` |
| **Layout**      | Flexbox (OpenTUI) | CSS Flexbox         |
| **Themes**      | 37 JSON themes    | CSS variables       |
| **Keybinds**    | Terminal input    | Browser events      |
| **Performance** | 60 FPS target     | 60 FPS (Vite HMR)   |

---

## Common Tasks

### I want to change the TUI color scheme

→ `10-tui-customization-guide.md` Section 3 (Built-in Themes) or Section 4 (Custom Themes)

### I want to modify the TUI layout

→ `10-tui-customization-guide.md` Section 5 (Customizing Layout)

### I want to change TUI keybindings

→ `10-tui-customization-guide.md` Section 6 (Keybindings)

### I want to customize the web app colors

→ `08-ui-customization-guide.md` Section 6.1 (Changing Colors)

### I want to add a new component to web app

→ `08-ui-customization-guide.md` Section 6.4 (Adding New Components)
→ `09-ui-quick-reference.md` Example 1 (Notification Badge)

### I want to modify the main app layout

→ `08-ui-customization-guide.md` Section 6.3 (Modifying Layout)

### I want to customize button styles

→ `09-ui-quick-reference.md` Example 2 (Gradient Button)

### I want to create a completely custom theme

→ TUI: `10-tui-customization-guide.md` Section 4
→ Web: `08-ui-customization-guide.md` Section 6.6 (Example Custom Theme)

---

## Resources

### TUI (Terminal)

- OpenTUI: https://github.com/opentui/opentui
- ASCII Art Generator: https://patorjk.com/software/taag/
- Terminal Color Schemes: https://github.com/mbadolato/iTerm2-Color-Schemes

### Web/Desktop

- SolidJS: https://www.solidjs.com/docs
- Kobalte: https://kobalte.dev/docs
- Tailwind CSS: https://tailwindcss.com/docs
- Radix Colors: https://www.radix-ui.com/colors

### Design

- Color Scheme Designer: https://coolors.co/
- Contrast Checker: https://webaim.org/resources/contrastchecker/
- Radix UI Themes: https://www.radix-ui.com/themes

---

## Contributing

When contributing UI changes:

1. **TUI Changes**:
   - Test on multiple terminals (iTerm2, Alacritty, Windows Terminal)
   - Verify theme works in both dark and light modes
   - Test on small (80x24) and large (200x60) terminal sizes
   - Ensure all theme properties are defined

2. **Web/Desktop Changes**:
   - Test on Chrome, Firefox, Safari
   - Verify responsive design (mobile, tablet, desktop)
   - Check accessibility (keyboard navigation, screen readers)
   - Run `bun run typecheck` before committing

3. **Documentation**:
   - Update relevant guide when adding new features
   - Add examples for complex customizations
   - Keep file reference sections up to date

---

## Getting Help

- **General questions**: Open an issue on GitHub
- **Bug reports**: Include terminal/browser info and steps to reproduce
- **Feature requests**: Describe use case and expected behavior
- **TUI issues**: Include `$TERM`, `$COLORTERM`, terminal emulator version
- **Web issues**: Include browser version and console errors

---

## Next Steps

1. **Read** the appropriate guide for your use case
2. **Experiment** with built-in themes and examples
3. **Customize** colors, fonts, and layouts to your preference
4. **Create** custom themes or components
5. **Share** your customizations with the community!

---

**Happy customizing!** 🎨

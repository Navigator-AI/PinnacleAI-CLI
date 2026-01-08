# TUI (Terminal User Interface) Customization Guide

## Table of Contents
1. [TUI Overview](#tui-overview)
2. [TUI Architecture](#tui-architecture)
3. [Built-in Themes (37 Total)](#built-in-themes)
4. [Creating Custom Themes](#creating-custom-themes)
5. [TUI Components](#tui-components)
6. [Customizing Layout](#customizing-layout)
7. [Keybindings](#keybindings)
8. [Advanced Customization](#advanced-customization)

---

## TUI Overview

When you run `pinnacle` in your terminal, you get a **Terminal User Interface (TUI)** - a fully interactive, terminal-based application with:
- ✅ Beautiful ASCII art logo
- ✅ Interactive prompt with syntax highlighting
- ✅ File tree and session management
- ✅ Real-time message display
- ✅ Dialogs, toasts, and notifications
- ✅ 37 built-in color themes
- ✅ Fully customizable appearance

### Technology Stack

**Framework: OpenTUI**
- `@opentui/core` (v0.1.63) - Terminal rendering engine
- `@opentui/solid` (v0.1.63) - SolidJS bindings for OpenTUI
- `opentui-spinner` (v0.0.6) - Spinner component

**UI Framework: SolidJS**
- Reactive component composition
- Same framework as web/desktop apps
- Familiar development experience

---

## TUI Architecture

### File Structure

```
packages/pinnacle/src/cli/cmd/tui/
├── app.tsx                     # Main TUI application entry
├── thread.ts                   # TUI thread command (default)
├── spawn.ts                    # TUI spawn command
│
├── routes/                     # Screens/Routes
│   ├── home.tsx                # Home screen (logo + prompt)
│   └── session/                # Session screen
│       └── index.tsx           # Session workspace
│
├── component/                  # TUI Components
│   ├── logo.tsx                # ASCII logo
│   ├── prompt/                 # Prompt input components
│   │   ├── index.tsx           # Main prompt
│   │   ├── autocomplete.tsx    # Autocomplete
│   │   └── history.tsx         # History navigation
│   ├── border.tsx              # Border decorations
│   ├── dialog-*.tsx            # Various dialogs
│   ├── did-you-know.tsx        # Tips display
│   └── todo-item.tsx           # Todo list items
│
├── ui/                         # Base UI Components
│   ├── dialog.tsx              # Base dialog
│   ├── dialog-alert.tsx        # Alert dialog
│   ├── dialog-confirm.tsx      # Confirmation dialog
│   ├── dialog-prompt.tsx       # Prompt dialog
│   ├── toast.tsx               # Toast notifications
│   └── spinner.ts              # Loading spinners
│
└── context/                    # Context Providers
    ├── theme/                  # Theme system (37 themes)
    │   ├── index.tsx           # Theme provider
    │   ├── pinnacle.json       # Default theme
    │   ├── dracula.json        # Dracula theme
    │   ├── tokyonight.json     # Tokyo Night theme
    │   └── ... (34 more themes)
    ├── keybind.tsx             # Keybinding system
    ├── local.tsx               # Local state
    ├── sync.tsx                # Server sync
    └── sdk.tsx                 # API client
```

### Provider Hierarchy

```
ArgsProvider
  └─ ExitProvider
      └─ KVProvider
          └─ ToastProvider
              └─ RouteProvider
                  └─ SDKProvider
                      └─ SyncProvider
                          └─ ThemeProvider
                              └─ LocalProvider
                                  └─ KeybindProvider
                                      └─ PromptStashProvider
                                          └─ DialogProvider
                                              └─ CommandProvider
                                                  └─ PromptHistoryProvider
                                                      └─ PromptRefProvider
                                                          └─ App
```

### Entry Point Flow

1. User runs `pinnacle` command
2. Binary loads `/packages/pinnacle/src/index.ts`
3. Routes to `TuiThreadCommand` (default `$0` command)
4. Spawns worker thread for server operations
5. Calls `tui()` function from `app.tsx`
6. Detects terminal background (dark/light)
7. Renders TUI with OpenTUI's `render()` function

---

## Built-in Themes

PinnacleAI CLI comes with **37 pre-built themes**:

### Theme Categories

#### Modern Themes
- **pinnacle** (default) - Custom PinnacleAI brand colors
- **cursor** - Cursor editor theme
- **vercel** - Vercel design system
- **mercury** - Clean, modern theme

#### Dark Themes
- **aura** - Purple/blue aura theme
- **ayu** - Warm, balanced dark theme
- **catppuccin** - Soothing pastel theme
- **catppuccin-frappe** - Catppuccin variant
- **catppuccin-macchiato** - Catppuccin variant
- **cobalt2** - Intense blue theme
- **dracula** - Popular purple/pink theme
- **everforest** - Forest green theme
- **gruvbox** - Retro, warm theme
- **kanagawa** - Japanese-inspired theme
- **material** - Material Design dark
- **matrix** - Green matrix theme
- **monokai** - Classic Monokai
- **nightowl** - Night Owl theme
- **nord** - Arctic, bluish theme
- **one-dark** - Atom One Dark
- **orng** - Orange-themed
- **lucent-orng** - Lucent orange variant
- **palenight** - Soft purple theme
- **rosepine** - Rose Pine theme
- **synthwave84** - Neon synthwave
- **tokyonight** - Tokyo Night theme
- **vesper** - Dark, muted theme
- **zenburn** - Low-contrast theme

#### Light Themes
- **github** - GitHub light theme
- **solarized** - Solarized (light/dark)

#### Colorful Themes
- **flexoki** - Colorful, flexible theme

### Switching Themes

**Method 1: Command Palette**
1. Press `Ctrl+X` or `Cmd+K` (opens command palette)
2. Type "Switch theme" or "theme"
3. Select theme from list
4. Theme applies immediately

**Method 2: Configuration File**
Edit `.pinnacle/pinnacle.jsonc`:
```jsonc
{
  "$schema": "https://pinnacle-cli.ai/config.json",
  "theme": "dracula"  // Set your preferred theme
}
```

**Method 3: Runtime Toggle**
- Press `Ctrl+X` → "Toggle appearance" (switches light/dark mode)

### Theme Preview

Each theme includes colors for:
- **UI Elements**: Primary, secondary, accent, borders, backgrounds
- **Status Colors**: Error, warning, success, info
- **Diff Colors**: Added, removed, context, highlights
- **Markdown**: Headings, links, code, emphasis
- **Syntax**: Keywords, strings, functions, comments

---

## Creating Custom Themes

### Step 1: Create Theme File

```bash
# Project-level theme
mkdir -p .pinnacle/themes
touch .pinnacle/themes/my-awesome-theme.json

# OR user-level theme (applies to all projects)
mkdir -p ~/.config/pinnacle/themes
touch ~/.config/pinnacle/themes/my-awesome-theme.json
```

### Step 2: Define Theme Schema

Every theme must follow this structure:

```json
{
  "$schema": "https://pinnacle-cli.ai/theme.json",
  "defs": {
    // Color definitions (hex values)
    "darkBg": "#1a1b26",
    "darkFg": "#c0caf5",
    "lightBg": "#d5d6db",
    "lightFg": "#343b58",
    "blue": "#7aa2f7",
    "cyan": "#7dcfff",
    "green": "#9ece6a",
    "orange": "#ff9e64",
    "purple": "#bb9af7",
    "red": "#f7768e",
    "yellow": "#e0af68",
    "gray1": "#16161e",
    "gray2": "#1f2335",
    "gray3": "#24283b",
    "gray4": "#414868"
  },
  "theme": {
    // Theme properties with dark/light variants
    // Each property needs both "dark" and "light" values
    // Values reference colors from "defs" section

    // Primary UI Colors
    "primary": { "dark": "cyan", "light": "blue" },
    "secondary": { "dark": "purple", "light": "purple" },
    "accent": { "dark": "blue", "light": "cyan" },

    // Status Colors
    "error": { "dark": "red", "light": "red" },
    "warning": { "dark": "orange", "light": "orange" },
    "success": { "dark": "green", "light": "green" },
    "info": { "dark": "cyan", "light": "cyan" },

    // Text Colors
    "text": { "dark": "darkFg", "light": "lightFg" },
    "textMuted": { "dark": "gray4", "light": "#8990b3" },

    // Background Colors
    "background": { "dark": "darkBg", "light": "lightBg" },
    "backgroundPanel": { "dark": "gray1", "light": "#e9e9ed" },
    "backgroundElement": { "dark": "gray2", "light": "#e9e9ec" },
    "backgroundMenu": { "dark": "gray3", "light": "#f0f0f4" },

    // Border Colors
    "border": { "dark": "gray4", "light": "#a8aecb" },
    "borderActive": { "dark": "cyan", "light": "blue" },
    "borderSubtle": { "dark": "gray3", "light": "#c8c8d0" },

    // Selected Item
    "selectedListItemText": { "dark": "cyan", "light": "blue" },

    // Diff Colors
    "diffAdded": { "dark": "green", "light": "#1a7f37" },
    "diffRemoved": { "dark": "red", "light": "#cf222e" },
    "diffContext": { "dark": "darkFg", "light": "lightFg" },
    "diffHunkHeader": { "dark": "blue", "light": "#0969da" },
    "diffHighlightAdded": { "dark": "#1a7f37", "light": "#1a7f37" },
    "diffHighlightRemoved": { "dark": "#cf222e", "light": "#cf222e" },
    "diffAddedBg": { "dark": "#0d4213", "light": "#dafbe1" },
    "diffRemovedBg": { "dark": "#490202", "light": "#ffebe9" },
    "diffContextBg": { "dark": "darkBg", "light": "lightBg" },
    "diffLineNumber": { "dark": "gray4", "light": "#57606a" },
    "diffAddedLineNumberBg": { "dark": "#0d4213", "light": "#ccffd8" },
    "diffRemovedLineNumberBg": { "dark": "#490202", "light": "#ffd7d5" },

    // Markdown Colors
    "markdownText": { "dark": "darkFg", "light": "lightFg" },
    "markdownHeading": { "dark": "blue", "light": "blue" },
    "markdownLink": { "dark": "cyan", "light": "#0969da" },
    "markdownLinkText": { "dark": "cyan", "light": "#0969da" },
    "markdownCode": { "dark": "orange", "light": "#cf222e" },
    "markdownBlockQuote": { "dark": "gray4", "light": "#656d76" },
    "markdownEmph": { "dark": "yellow", "light": "orange" },
    "markdownStrong": { "dark": "red", "light": "red" },
    "markdownHorizontalRule": { "dark": "gray4", "light": "#d0d7de" },
    "markdownListItem": { "dark": "darkFg", "light": "lightFg" },
    "markdownListEnumeration": { "dark": "blue", "light": "blue" },
    "markdownImage": { "dark": "purple", "light": "purple" },
    "markdownImageText": { "dark": "purple", "light": "purple" },
    "markdownCodeBlock": { "dark": "gray2", "light": "#f6f8fa" },

    // Syntax Highlighting
    "syntaxComment": { "dark": "gray4", "light": "#6e7781" },
    "syntaxKeyword": { "dark": "purple", "light": "#cf222e" },
    "syntaxFunction": { "dark": "blue", "light": "#8250df" },
    "syntaxVariable": { "dark": "darkFg", "light": "lightFg" },
    "syntaxString": { "dark": "green", "light": "#0a3069" },
    "syntaxNumber": { "dark": "orange", "light": "#0550ae" },
    "syntaxType": { "dark": "cyan", "light": "#0550ae" },
    "syntaxOperator": { "dark": "red", "light": "#cf222e" },
    "syntaxPunctuation": { "dark": "darkFg", "light": "#24292f" }
  }
}
```

### Step 3: Load Custom Theme

1. **Auto-detection**: PinnacleAI automatically scans for themes in:
   - `.pinnacle/themes/` (project-level, highest priority)
   - `~/.config/pinnacle/themes/` (user-level)
   - Built-in themes (fallback)

2. **Select via Command Palette**:
   - Press `Ctrl+X`
   - Type "Switch theme"
   - Your custom theme appears in the list
   - Select and it applies immediately

3. **Set as Default** (in `.pinnacle/pinnacle.jsonc`):
   ```jsonc
   {
     "theme": "my-awesome-theme"
   }
   ```

### Example: Cyberpunk Theme

```json
{
  "$schema": "https://pinnacle-cli.ai/theme.json",
  "defs": {
    "neonPink": "#ff006e",
    "neonBlue": "#00f5ff",
    "neonPurple": "#9d4edd",
    "neonGreen": "#06ffa5",
    "neonYellow": "#ffbe0b",
    "darkBg": "#0a0e27",
    "darkerBg": "#050816",
    "lightText": "#f0f3ff",
    "mutedText": "#8892b0"
  },
  "theme": {
    "primary": { "dark": "neonBlue", "light": "neonPurple" },
    "secondary": { "dark": "neonPurple", "light": "neonPink" },
    "accent": { "dark": "neonPink", "light": "neonBlue" },
    "error": { "dark": "neonPink", "light": "#cf222e" },
    "warning": { "dark": "neonYellow", "light": "#9a6700" },
    "success": { "dark": "neonGreen", "light": "#1a7f37" },
    "info": { "dark": "neonBlue", "light": "#0969da" },
    "text": { "dark": "lightText", "light": "#24292f" },
    "textMuted": { "dark": "mutedText", "light": "#656d76" },
    "background": { "dark": "darkBg", "light": "#ffffff" },
    "backgroundPanel": { "dark": "darkerBg", "light": "#f6f8fa" },
    "backgroundElement": { "dark": "#0d1b2a", "light": "#f0f0f4" },
    "backgroundMenu": { "dark": "#1b263b", "light": "#e9e9ed" },
    "border": { "dark": "neonPurple", "light": "#d0d7de" },
    "borderActive": { "dark": "neonBlue", "light": "neonPurple" },
    "borderSubtle": { "dark": "#415a77", "light": "#d8dee4" },
    "selectedListItemText": { "dark": "neonBlue", "light": "neonPurple" }
    // ... (add all other required properties)
  }
}
```

---

## TUI Components

### 1. Logo Component

**File**: `/packages/pinnacle/src/cli/cmd/tui/component/logo.tsx`

**Default ASCII Logo**:
```
█▀▀█ █ █▀▀▄ █▀▀▄ █▀▀█ █▀▀ █   █▀▀ █▀▀█ █   █▀▀ █   █
█▄▄█ █ █  █ █  █ █▄▄█ █   █   █▀▀ █▄▄█ █   █   █   █
█    █ █  █ █  █ █  █ █▄▄ █▄▄ █▄▄ █  █ █   █▄▄ █▄▄ █
```

**Customization**:
Edit `/packages/pinnacle/src/cli/cmd/tui/component/logo.tsx`:

```tsx
export const Logo = () => {
  const theme = useTheme();

  return (
    <box>
      <text color={theme.primary}>
{`
 ██╗   ██╗ ██████╗ ██╗   ██╗██████╗     ██╗      ██████╗  ██████╗  ██████╗
 ██║   ██║██╔═══██╗██║   ██║██╔══██╗    ██║     ██╔═══██╗██╔════╝ ██╔═══██╗
 ██║   ██║██║   ██║██║   ██║██████╔╝    ██║     ██║   ██║██║  ███╗██║   ██║
 ██║   ██║██║   ██║██║   ██║██╔══██╗    ██║     ██║   ██║██║   ██║██║   ██║
 ╚██████╔╝╚██████╔╝╚██████╔╝██║  ██║    ███████╗╚██████╔╝╚██████╔╝╚██████╔╝
  ╚═════╝  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝    ╚══════╝ ╚═════╝  ╚═════╝  ╚═════╝
`}
      </text>
    </box>
  );
};
```

**ASCII Art Generators**:
- https://patorjk.com/software/taag/
- https://www.ascii-art-generator.org/
- https://ascii.co.uk/art

### 2. Prompt Component

**File**: `/packages/pinnacle/src/cli/cmd/tui/component/prompt/index.tsx`

**Features**:
- Multi-line textarea with syntax highlighting
- File/image paste support (drag files into terminal)
- Autocomplete with `Tab`
- History navigation with `↑`/`↓` arrows
- Prompt stashing with `Ctrl+S`
- AI-powered improvement with `Alt+I`
- Shell mode (start prompt with `!`)
- File references with `@file.txt`
- Agent references with `@@agent`

**Customization**: Edit prompt styling
```tsx
<textarea
  backgroundColor={theme.backgroundElement}
  borderColor={theme.border}
  padding={{ left: 2, right: 2, top: 1, bottom: 1 }}
  // ... other props
/>
```

### 3. Dialog System

**Files**:
- `/packages/pinnacle/src/cli/cmd/tui/ui/dialog.tsx` - Base dialog
- `/packages/pinnacle/src/cli/cmd/tui/ui/dialog-alert.tsx` - Alert
- `/packages/pinnacle/src/cli/cmd/tui/ui/dialog-confirm.tsx` - Confirmation
- `/packages/pinnacle/src/cli/cmd/tui/ui/dialog-prompt.tsx` - Input prompt

**Available Dialogs**:
- Model selection (`Ctrl+X` → "Switch model")
- Agent selection (`Ctrl+X` → "Switch agent")
- Provider connection (`Ctrl+X` → "Connect provider")
- MCP server status (`Ctrl+X` → "MCP servers")
- Session list (`Ctrl+X` → "Sessions")
- Theme selection (`Ctrl+X` → "Switch theme")
- Help/keybindings (`Ctrl+X` → "Help")

**Custom Dialog Example**:
```tsx
import { DialogAlert } from "~/ui/dialog-alert";

const { show } = useDialog();

// Show alert
show(() => (
  <DialogAlert
    title="Custom Alert"
    description="This is a custom dialog message"
    confirmText="Got it"
  />
));
```

### 4. Toast Notifications

**File**: `/packages/pinnacle/src/cli/cmd/tui/ui/toast.tsx`

**Usage**:
```tsx
import { useToast } from "~/context/toast";

const toast = useToast();

// Success toast
toast.success("File saved successfully!");

// Error toast
toast.error("Failed to save file");

// Warning toast
toast.warning("Unsaved changes detected");

// Info toast
toast.info("Server connected");

// Custom duration
toast.success("Quick message", 2000);  // 2 seconds
```

**Customization**:
Edit `/packages/pinnacle/src/cli/cmd/tui/ui/toast.tsx` to change:
- Position (top-right, bottom-right, etc.)
- Duration (default 3000ms)
- Animation style
- Icon display

### 5. Border Component

**File**: `/packages/pinnacle/src/cli/cmd/tui/component/border.tsx`

Decorative borders around panels:
```tsx
<Border title="Session Files">
  <FileTree />
</Border>
```

**Border Styles**:
- Single line: `─`, `│`, `┌`, `┐`, `└`, `┘`
- Double line: `═`, `║`, `╔`, `╗`, `╚`, `╝`
- Rounded: `─`, `│`, `╭`, `╮`, `╰`, `╯`
- Thick: `━`, `┃`, `┏`, `┓`, `┗`, `┛`

---

## Customizing Layout

### OpenTUI Layout System

OpenTUI uses a flexbox-based layout system similar to CSS:

**Basic Components**:
- `<box>` - Container with flexbox properties
- `<text>` - Text rendering
- `<textarea>` - Multi-line input
- `<scrollbox>` - Scrollable container

### Layout Properties

```tsx
<box
  // Flexbox
  flexDirection="row | column"
  flexGrow={1}
  flexShrink={0}
  gap={2}

  // Alignment
  justifyContent="flex-start | center | flex-end | space-between"
  alignItems="flex-start | center | flex-end | stretch"

  // Sizing
  width={80}          // Fixed width
  height={24}         // Fixed height
  minWidth={20}
  maxWidth={100}

  // Spacing
  padding={{ left: 2, right: 2, top: 1, bottom: 1 }}
  margin={{ left: 1, right: 1 }}

  // Appearance
  backgroundColor={theme.background}
  borderColor={theme.border}
  borderStyle="single | double | rounded | thick"
>
  {/* Children */}
</box>
```

### Example: Custom Session Layout

**File**: `/packages/pinnacle/src/cli/cmd/tui/routes/session/index.tsx`

```tsx
export const SessionRoute = () => {
  const theme = useTheme();

  return (
    <box flexDirection="column" height="100%">
      {/* Header */}
      <box
        height={3}
        backgroundColor={theme.backgroundPanel}
        borderColor={theme.border}
        padding={{ left: 2 }}
      >
        <text>Session: My Project</text>
      </box>

      {/* Main Content */}
      <box flexGrow={1} flexDirection="row">
        {/* Sidebar */}
        <box
          width={30}
          backgroundColor={theme.backgroundElement}
          borderColor={theme.border}
        >
          <FileTree />
        </box>

        {/* Message Area */}
        <box flexGrow={1} padding={{ left: 2, right: 2 }}>
          <MessageRail />
        </box>
      </box>

      {/* Footer/Prompt */}
      <box
        height={5}
        backgroundColor={theme.backgroundPanel}
        borderColor={theme.borderActive}
      >
        <Prompt />
      </box>
    </box>
  );
};
```

### Responsive Layout

Detect terminal size and adjust layout:

```tsx
import { useSize } from "@opentui/solid";

const TerminalSize = () => {
  const size = useSize();

  return (
    <box flexDirection={size.width < 80 ? "column" : "row"}>
      {/* Stacks vertically on narrow terminals */}
      <Sidebar />
      <Content />
    </box>
  );
};
```

---

## Keybindings

### Default Keybindings

**Global**:
- `Ctrl+X` or `Cmd+K` - Open command palette
- `Ctrl+C` - Exit (or cancel current operation)
- `Ctrl+D` - Exit (alternative)
- `Ctrl+L` - Clear screen
- `Esc` - Close dialog/cancel

**Prompt**:
- `Enter` - Send message (Shift+Enter for new line)
- `Ctrl+Enter` - Send message (alternative)
- `Tab` - Accept autocomplete suggestion
- `Shift+Tab` - Reject autocomplete
- `↑` / `↓` - Navigate prompt history
- `Ctrl+S` - Stash current prompt
- `Alt+I` - AI-powered prompt improvement
- `Ctrl+U` - Clear prompt
- `Ctrl+K` - Delete to end of line

**Session**:
- `Ctrl+N` - New session
- `Ctrl+O` - Open session
- `Ctrl+W` - Close session
- `Ctrl+Tab` - Next session
- `Ctrl+Shift+Tab` - Previous session

**Navigation**:
- `j` / `k` - Scroll down/up (vim-style)
- `Page Up` / `Page Down` - Scroll page
- `Home` / `End` - Scroll to top/bottom
- `Ctrl+F` - Search in messages

### Custom Keybindings

**File**: `.pinnacle/pinnacle.jsonc`

```jsonc
{
  "$schema": "https://pinnacle-cli.ai/config.json",
  "keybinds": {
    // Custom command palette keybind
    "commandPalette": "ctrl+p",

    // Custom leader key
    "leader": "ctrl+a",

    // Custom keybinds with leader
    "leaderKeybinds": {
      "s": "saveSession",
      "o": "openSession",
      "n": "newSession",
      "t": "switchTheme",
      "m": "switchModel"
    },

    // Textarea keybinds
    "textareaKeybinds": {
      "ctrl+enter": "submit",
      "alt+enter": "newLine",
      "tab": "autocomplete"
    }
  }
}
```

**Available Actions**:
- `commandPalette` - Open command palette
- `saveSession` - Save current session
- `openSession` - Open session dialog
- `newSession` - Create new session
- `switchTheme` - Theme switcher
- `switchModel` - Model switcher
- `switchAgent` - Agent switcher
- `clearMessages` - Clear message history
- `showHelp` - Show help dialog

### Programmatic Keybindings

**File**: `/packages/pinnacle/src/cli/cmd/tui/context/keybind.tsx`

```tsx
import { useKeybind } from "~/context/keybind";

const MyComponent = () => {
  const { register } = useKeybind();

  // Register custom keybind
  register("ctrl+shift+d", () => {
    console.log("Custom keybind pressed!");
  });

  return <box>My Component</box>;
};
```

---

## Advanced Customization

### 1. Custom Rendering Options

**File**: `/packages/pinnacle/src/cli/cmd/tui/app.tsx`

Modify `render()` call:

```tsx
render(() => <App />, {
  targetFps: 60,              // Frame rate (lower = less CPU)
  gatherStats: false,         // Performance stats
  exitOnCtrlC: false,         // Ctrl+C behavior
  useKittyKeyboard: {},       // Enhanced keyboard protocol
  clearOnExit: true,          // Clear screen on exit
});
```

### 2. Terminal Feature Detection

```tsx
import { getTerminalBackgroundColor } from "~/lib/terminal";

// Detect dark/light mode
const mode = await getTerminalBackgroundColor();
// Returns "dark" or "light"

// Check terminal capabilities
const hasMouseSupport = process.env.TERM?.includes("xterm");
const hasTrueColor = process.env.COLORTERM === "truecolor";
```

### 3. Custom Spinners

**File**: `/packages/pinnacle/src/cli/cmd/tui/ui/spinner.ts`

```tsx
import { Spinner } from "opentui-spinner";

const LoadingSpinner = () => {
  return (
    <Spinner
      type="dots"  // dots, line, arc, circle, bouncingBar
      color={theme.primary}
    />
  );
};
```

**Available Spinner Types**:
- `dots` - ⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏
- `line` - ⠂ ⠒ ⠐ ⠰ ⠠ ⠤ ⠄ ⠆ ⠈ ⠘
- `arc` - ◜ ◠ ◝ ◞ ◡ ◟
- `circle` - ◐ ◓ ◑ ◒
- `bouncingBar` - [    ] [=   ] [==  ] [=== ] [====]

### 4. OSC 52 Clipboard Integration

Copy to system clipboard from TUI:

```tsx
import { copyToClipboard } from "~/lib/clipboard";

// Copy text to clipboard
await copyToClipboard("Hello, World!");

// Works even over SSH!
```

### 5. Terminal Title Updates

Update terminal window title:

```tsx
import { setTerminalTitle } from "~/lib/terminal";

setTerminalTitle("PinnacleAI - Session: My Project");
```

### 6. Custom Context Providers

Create custom state management:

```tsx
// context/myfeature.tsx
import { createContext, useContext } from "solid-js";
import { createStore } from "solid-js/store";

const MyFeatureContext = createContext();

export const MyFeatureProvider = (props) => {
  const [state, setState] = createStore({
    data: [],
  });

  return (
    <MyFeatureContext.Provider value={{ state, setState }}>
      {props.children}
    </MyFeatureContext.Provider>
  );
};

export const useMyFeature = () => useContext(MyFeatureContext);
```

### 7. Performance Optimization

```tsx
// Use createMemo for expensive computations
import { createMemo } from "solid-js";

const filteredMessages = createMemo(() => {
  return messages().filter(m => m.visible);
});

// Lazy load heavy components
import { lazy } from "solid-js";

const HeavyComponent = lazy(() => import("./HeavyComponent"));
```

---

## Troubleshooting

### Issue: Colors Not Displaying Correctly

**Solution**:
1. Check terminal supports 256 colors: `echo $TERM`
2. Should be `xterm-256color` or `screen-256color`
3. Set in shell config: `export TERM=xterm-256color`
4. Check `$COLORTERM`: should be `truecolor` for 16M colors

### Issue: Keybindings Not Working

**Solution**:
1. Some terminals don't support all key combinations
2. Try alternative keybinds in config
3. Check for conflicts with terminal/tmux keybinds
4. Enable Kitty keyboard protocol if supported

### Issue: TUI Flickering

**Solution**:
1. Lower FPS in render options: `targetFps: 30`
2. Check terminal performance (try different terminal)
3. Disable animations in theme

### Issue: Layout Broken on Small Terminals

**Solution**:
1. Minimum recommended terminal size: 80x24
2. Add responsive breakpoints in layout
3. Hide sidebars on narrow terminals

### Issue: Theme Not Loading

**Solution**:
1. Check theme JSON is valid (use JSON validator)
2. Verify theme file location: `.pinnacle/themes/`
3. Check file permissions: `chmod 644 theme.json`
4. Validate against schema: `https://pinnacle-cli.ai/theme.json`

---

## Best Practices

### 1. Theme Design
- ✅ Test theme in both dark and light modes
- ✅ Ensure sufficient contrast (4.5:1 minimum)
- ✅ Define all required theme properties
- ✅ Use semantic color names in "defs"
- ❌ Don't hardcode colors in components

### 2. Layout Design
- ✅ Use flexbox for responsive layouts
- ✅ Test on different terminal sizes (80x24, 120x40, 200x60)
- ✅ Provide fallbacks for small terminals
- ✅ Use scrollboxes for overflowing content
- ❌ Don't assume terminal size

### 3. Performance
- ✅ Use `createMemo` for derived state
- ✅ Lazy load heavy components
- ✅ Limit re-renders with proper reactivity
- ✅ Lower FPS if needed (30-60)
- ❌ Don't render offscreen content

### 4. Accessibility
- ✅ Support keyboard-only navigation
- ✅ Provide alternative keybinds
- ✅ Use clear, descriptive labels
- ✅ Test with screen readers if possible
- ❌ Don't rely solely on color

---

## Examples

### Example 1: Minimal Custom Theme

```json
{
  "$schema": "https://pinnacle-cli.ai/theme.json",
  "defs": {
    "bg": "#1e1e1e",
    "fg": "#d4d4d4",
    "blue": "#569cd6",
    "green": "#6a9955",
    "red": "#f44747"
  },
  "theme": {
    "primary": { "dark": "blue", "light": "blue" },
    "secondary": { "dark": "blue", "light": "blue" },
    "accent": { "dark": "blue", "light": "blue" },
    "error": { "dark": "red", "light": "red" },
    "warning": { "dark": "#ce9178", "light": "#ce9178" },
    "success": { "dark": "green", "light": "green" },
    "info": { "dark": "blue", "light": "blue" },
    "text": { "dark": "fg", "light": "#000000" },
    "textMuted": { "dark": "#858585", "light": "#858585" },
    "background": { "dark": "bg", "light": "#ffffff" },
    "backgroundPanel": { "dark": "#252526", "light": "#f3f3f3" },
    "backgroundElement": { "dark": "#2d2d30", "light": "#e8e8e8" },
    "backgroundMenu": { "dark": "#3c3c3c", "light": "#e0e0e0" },
    "border": { "dark": "#3c3c3c", "light": "#d4d4d4" },
    "borderActive": { "dark": "blue", "light": "blue" },
    "borderSubtle": { "dark": "#2d2d30", "light": "#e0e0e0" },
    "selectedListItemText": { "dark": "blue", "light": "blue" }
    // ... (add remaining properties following same pattern)
  }
}
```

### Example 2: Custom Logo with Gradient

```tsx
export const Logo = () => {
  const theme = useTheme();

  return (
    <box flexDirection="column" alignItems="center" gap={1}>
      <text color={theme.primary}>
{`
  ███╗   ███╗██╗   ██╗     ██████╗██╗     ██╗
  ████╗ ████║╚██╗ ██╔╝    ██╔════╝██║     ██║
  ██╔████╔██║ ╚████╔╝     ██║     ██║     ██║
  ██║╚██╔╝██║  ╚██╔╝      ██║     ██║     ██║
  ██║ ╚═╝ ██║   ██║       ╚██████╗███████╗██║
  ╚═╝     ╚═╝   ╚═╝        ╚═════╝╚══════╝╚═╝
`}
      </text>
      <text color={theme.textMuted}>
        Powered by AI
      </text>
    </box>
  );
};
```

### Example 3: Custom Dashboard Layout

```tsx
const Dashboard = () => {
  const theme = useTheme();
  const size = useSize();

  return (
    <box flexDirection="column" height="100%">
      {/* Header */}
      <box
        height={3}
        backgroundColor={theme.backgroundPanel}
        padding={{ left: 2, right: 2 }}
        borderColor={theme.border}
        borderStyle="single"
        justifyContent="space-between"
      >
        <text color={theme.primary} bold>My Dashboard</text>
        <text color={theme.textMuted}>Ctrl+X for commands</text>
      </box>

      {/* Main content - 3 columns on wide terminals, 1 on narrow */}
      <box flexGrow={1} flexDirection={size.width > 120 ? "row" : "column"} gap={2}>
        <box flexGrow={1} padding={{ all: 2 }}>
          <StatCard title="Sessions" value="24" />
        </box>
        <box flexGrow={1} padding={{ all: 2 }}>
          <StatCard title="Messages" value="1.2k" />
        </box>
        <box flexGrow={1} padding={{ all: 2 }}>
          <StatCard title="Tokens" value="450k" />
        </box>
      </box>
    </box>
  );
};
```

---

## Resources

### Documentation
- **OpenTUI Docs**: https://github.com/opentui/opentui
- **SolidJS Docs**: https://www.solidjs.com/docs
- **Terminal ANSI Codes**: https://en.wikipedia.org/wiki/ANSI_escape_code

### Tools
- **ASCII Art Generator**: https://patorjk.com/software/taag/
- **Color Scheme Designer**: https://coolors.co/
- **JSON Validator**: https://jsonlint.com/

### Inspiration
- **Radix Colors**: https://www.radix-ui.com/colors
- **VSCode Themes**: https://vscodethemes.com/
- **Terminal Themes**: https://github.com/mbadolato/iTerm2-Color-Schemes

---

## Conclusion

The PinnacleAI TUI is built on modern, performant technologies with extensive customization options:
- **37 built-in themes** + unlimited custom themes
- **Flexible layout system** with OpenTUI flexbox
- **Customizable keybindings** for your workflow
- **Rich components** (dialogs, toasts, spinners)
- **Responsive design** adapts to terminal size

This guide should give you everything you need to customize the TUI to match your preferences and workflow!

For questions or contributions, please open an issue on GitHub.

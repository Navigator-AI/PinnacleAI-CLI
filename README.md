<p align="center">
  <a href="https://github.com/Yaswanth-ampolu/pinnacleai-cli">
    <picture>
      <source srcset="packages/console/app/src/asset/brand/wordmark-transparent-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/brand/wordmark-transparent-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/brand/wordmark-transparent-light.svg" alt="PinnacleAI logo" width="400">
    </picture>
  </a>
</p>
<p align="center">An open source AI-powered coding assistant.</p>
<p align="center">
  <a href="https://github.com/Yaswanth-ampolu/pinnacleai-cli"><img alt="GitHub" src="https://img.shields.io/github/stars/Yaswanth-ampolu/pinnacleai-cli?style=flat-square" /></a>
  <a href="https://github.com/Yaswanth-ampolu/pinnacleai-cli/actions/workflows/publish.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/Yaswanth-ampolu/pinnacleai-cli/publish.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <picture>
    <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
    <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
    <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="PinnacleAI Glassmorphic Logo" width="200">
  </picture>
</p>

---

## About PinnacleAI

PinnacleAI is an intelligent CLI tool that provides AI-powered coding assistance directly in your terminal. Built with flexibility and extensibility in mind, it supports multiple AI providers and offers a powerful terminal-based interface.

### Key Features

- 🤖 **Multi-Provider Support** - Works with Claude, OpenAI, Google, and local models
- 🔧 **Built-in Agents** - Specialized agents for different workflows
- 🎨 **Terminal UI** - Powerful and intuitive terminal interface
- 📝 **LSP Support** - Out-of-the-box Language Server Protocol integration
- 🔌 **Extensible** - Plugin system and custom tool support
- 🌐 **Client/Server Architecture** - Run remotely and control from anywhere

---

### Installation

#### Quick Install (Recommended)

**Single User Installation:**

```bash
# Linux/macOS - Installs to ~/.pinnacle/bin
curl -fsSL https://raw.githubusercontent.com/Yaswanth-ampolu/pinnacleai-cli/dev/install.sh | bash
```

**System-Wide Installation (All Users):**

```bash
# Linux/macOS - Installs to /usr/local/bin (requires sudo)
# Recommended for servers with multiple users
curl -fsSL https://raw.githubusercontent.com/Yaswanth-ampolu/pinnacleai-cli/dev/install-system.sh | sudo bash
```

**Windows:**

1. Download `pinnacle-cli-windows-x64.tar.gz` from [Releases](https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases)
2. Extract to get `pinnacle.exe`
3. Add to PATH

#### Via Package Managers

```bash
# npm
npm i -g @pinnacle-cli/core

# Bun
bun install -g @pinnacle-cli/core

# pnpm
pnpm add -g @pinnacle-cli/core

# Yarn
yarn global add @pinnacle-cli/core
```

#### From Binary Releases

Download pre-built binaries from [Releases](https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases):

| Platform    | Architecture             | Download                             |
| ----------- | ------------------------ | ------------------------------------ |
| **Windows** | x64                      | `pinnacle-cli-windows-x64.tar.gz`    |
| **macOS**   | Apple Silicon (M1/M2/M3) | `pinnacle-cli-darwin-arm64.tar.gz`   |
| **macOS**   | Intel                    | `pinnacle-cli-darwin-x64.tar.gz`     |
| **Linux**   | x64 (glibc)              | `pinnacle-cli-linux-x64.tar.gz`      |
| **Linux**   | arm64 (glibc)            | `pinnacle-cli-linux-arm64.tar.gz`    |
| **Linux**   | x64 (musl/Alpine)        | `pinnacle-cli-linux-x64-musl.tar.gz` |

After downloading, extract and add to PATH:

```bash
# Extract
tar -xzf pinnacle-cli-*.tar.gz

# Move to PATH
sudo mv pinnacle-cli-*/bin/pinnacle /usr/local/bin/

# Or for single user
mv pinnacle-cli-*/bin/pinnacle ~/.local/bin/
```

#### From Source

```bash
# Clone the repository
git clone https://github.com/Yaswanth-ampolu/pinnacleai-cli.git
cd pinnacleai-cli

# Install dependencies
bun install

# Build
bun run build

# Link globally
npm link
```

---

### Quick Start

After installation, run:

```bash
pinnacle
```

This will start the interactive terminal interface.

### Configuration

PinnacleAI can be configured via the `.pinnacle` directory in your project or home directory.

Example configuration file (`.pinnacle/pinnacle.jsonc`):

```jsonc
{
  "provider": "anthropic",
  "model": "claude-sonnet-4",
  "apiKey": "your-api-key-here",
}
```

---

### Agents

PinnacleAI includes multiple specialized agents:

- **build** - Full access development agent (default)
  - Complete file system access
  - Can execute commands
  - Ideal for active development

- **plan** - Read-only analysis agent
  - Denies file edits by default
  - Asks permission before running bash commands
  - Perfect for code exploration and planning

- **general** - Complex task handler
  - Multi-step task execution
  - Invoked with `@general` in messages

Switch between agents using the `Tab` key.

---

### Architecture

PinnacleAI is built as a monorepo with the following packages:

- **packages/pinnacle** - Core CLI application
- **packages/app** - Web-based interface
- **packages/console** - Management console
- **packages/desktop** - Desktop application
- **packages/ui** - Shared UI components
- **packages/sdk** - JavaScript SDK

---

### Screenshots

**Terminal Interface**
![Terminal Interface](packages/console/app/src/asset/lander/screenshot.png)

**Desktop App**
![Desktop App](packages/console/app/src/asset/lander/screenshot-splash.png)

---

### Development

```bash
# Install dependencies
bun install

# Run in development mode
bun run dev

# Build all packages
bun run build

# Run tests
bun test
```

---

### Documentation

Comprehensive guides available in the [`documentation/`](./documentation/) directory:

#### User Guides

- **[UI Documentation Index](./documentation/00-ui-documentation-index.md)** - Master guide for all UI customization
- **[UI Customization Guide](./documentation/08-ui-customization-guide.md)** - Web/Desktop UI customization
- **[UI Quick Reference](./documentation/09-ui-quick-reference.md)** - Practical examples and code snippets
- **[TUI Customization Guide](./documentation/10-tui-customization-guide.md)** - Terminal interface theming (37 built-in themes!)
- **[Prompt Improvement Feature](./documentation/PROMPT_IMPROVEMENT_FEATURE.md)** - AI-powered prompt enhancement with Alt+I

#### Installation & Deployment

- **[Release Guide](./RELEASE_GUIDE.md)** - Creating releases and building binaries
- **[System Installation Permissions](./SYSTEM_INSTALL_PERMISSIONS.md)** - Multi-user server installation guide

#### Developer Guides

- **[Project Overview](./documentation/01-project-overview.md)** - Architecture and structure
- **[Build System](./documentation/02-build-system.md)** - Build process and tooling
- **[CLI Architecture](./documentation/03-cli-architecture.md)** - Command-line interface design
- **[AI Providers](./documentation/04-ai-providers.md)** - Multi-provider support
- **[Implementation Guide](./documentation/06-implementation-guide.md)** - Development workflow
- **[Technical Analysis](./documentation/07-technical-analysis.md)** - In-depth technical details

---

### Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

### License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

### Acknowledgments

Built with modern technologies:

- [Bun](https://bun.sh) - Fast all-in-one JavaScript runtime
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [React](https://react.dev/) - UI framework

---

### Support

- 🐛 [Report Issues](https://github.com/Yaswanth-ampolu/pinnacleai-cli/issues)
- 💬 [Discussions](https://github.com/Yaswanth-ampolu/pinnacleai-cli/discussions)
- ⭐ Star this repo if you find it useful!

---

**Made with ❤️ by Yaswanth Ampolu**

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

[![PinnacleAI Terminal UI](packages/console/app/src/asset/lander/screenshot-splash.png)](https://github.com/Yaswanth-ampolu/pinnacleai-cli)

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
  "apiKey": "your-api-key-here"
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

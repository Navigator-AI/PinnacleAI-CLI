<p align="center">
  <a href="https://pinnacle-cli.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Pinnacle logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent.</p>
<p align="center">
  <a href="https://pinnacle-cli.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/pinnacle-cli"><img alt="npm" src="https://img.shields.io/npm/v/pinnacle-cli?style=flat-square" /></a>
  <a href="https://github.com/sst/pinnacle/actions/workflows/publish.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/sst/pinnacle/publish.yml?style=flat-square&branch=dev" /></a>
</p>

[![Pinnacle Terminal UI](packages/web/src/assets/lander/screenshot.png)](https://pinnacle-cli.ai)

---

### Installation

```bash
# YOLO
curl -fsSL https://pinnacle-cli.ai/install | bash

# Package managers
npm i -g pinnacle-cli@latest        # or bun/pnpm/yarn
scoop bucket add extras; scoop install extras/pinnacle  # Windows
choco install pinnacle             # Windows
brew install pinnacle              # macOS and Linux
paru -S pinnacle-bin               # Arch Linux
mise use -g github:sst/pinnacle # Any OS
nix run nixpkgs#pinnacle           # or github:sst/pinnacle for latest dev branch
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

Pinnacle is also available as a desktop application. Download directly from the [releases page](https://github.com/sst/pinnacle/releases) or [pinnacle-cli.ai/download](https://pinnacle-cli.ai/download).

| Platform              | Download                              |
| --------------------- | ------------------------------------- |
| macOS (Apple Silicon) | `pinnacle-desktop-darwin-aarch64.dmg` |
| macOS (Intel)         | `pinnacle-desktop-darwin-x64.dmg`     |
| Windows               | `pinnacle-desktop-windows-x64.exe`    |
| Linux                 | `.deb`, `.rpm`, or AppImage           |

```bash
# macOS (Homebrew)
brew install --cask pinnacle-desktop
```

#### Installation Directory

The install script respects the following priority order for the installation path:

1. `$PINNACLE_INSTALL_DIR` - Custom installation directory
2. `$XDG_BIN_DIR` - XDG Base Directory Specification compliant path
3. `$HOME/bin` - Standard user binary directory (if exists or can be created)
4. `$HOME/.pinnacle/bin` - Default fallback

```bash
# Examples
PINNACLE_INSTALL_DIR=/usr/local/bin curl -fsSL https://pinnacle-cli.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://pinnacle-cli.ai/install | bash
```

### Agents

Pinnacle includes two built-in agents you can switch between,
you can switch between these using the `Tab` key.

- **build** - Default, full access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes

Also, included is a **general** subagent for complex searches and multi-step tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about [agents](https://pinnacle-cli.ai/docs/agents).

### Documentation

For more info on how to configure Pinnacle [**head over to our docs**](https://pinnacle-cli.ai/docs).

### Contributing

If you're interested in contributing to Pinnacle, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

### Building on Pinnacle

If you are working on a project that's related to Pinnacle and is using "pinnacle" as a part of its name; for example, "pinnacle-dashboard" or "pinnacle-mobile", please add a note to your README to clarify that it is not built by the Pinnacle team and is not affiliated with us in any way.

### FAQ

#### How is this different than Claude Code?

It's very similar to Claude Code in terms of capability. Here are the key differences:

- 100% open source
- Not coupled to any provider. Although we recommend the models we provide through [Pinnacle Zen](https://pinnacle-cli.ai/zen); Pinnacle can be used with Claude, OpenAI, Google or even local models. As models evolve the gaps between them will close and pricing will drop so being provider-agnostic is important.
- Out of the box LSP support
- A focus on TUI. Pinnacle is built by neovim users and the creators of [terminal.shop](https://terminal.shop); we are going to push the limits of what's possible in the terminal.
- A client/server architecture. This for example can allow Pinnacle to run on your computer, while you can drive it remotely from a mobile app. Meaning that the TUI frontend is just one of the possible clients.

#### What's the other repo?

The other confusingly named repo has no relation to this one. You can [read the story behind it here](https://x.com/thdxr/status/1933561254481666466).

---

**Join our community** [Discord](https://discord.gg/pinnacle) | [X.com](https://x.com/pinnacle)

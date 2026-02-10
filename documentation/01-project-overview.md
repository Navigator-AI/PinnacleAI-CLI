# Pinnacle Project Overview

## Project Structure Analysis

Pinnacle is a sophisticated AI-powered development tool built with modern web technologies. Here's the comprehensive breakdown:

### Core Architecture

**Technology Stack:**

- **Runtime**: Bun (JavaScript/TypeScript runtime)
- **Language**: TypeScript with strict configuration
- **Build System**: Custom build scripts using Bun's compiler
- **Package Manager**: Bun with workspace support
- **Monorepo**: Turborepo for task orchestration

### Project Layout

```
pinnacleai-cli/
├── packages/                    # Monorepo packages
│   ├── pinnacle/                # Main CLI application
│   ├── console/                # Web console interface
│   ├── desktop/                # Desktop app (Tauri-based)
│   ├── web/                    # Marketing website
│   ├── ui/                     # Shared UI components
│   ├── util/                   # Utility libraries
│   └── sdk/                    # SDKs for different platforms
├── infra/                      # Infrastructure as Code (SST)
├── .pinnacle/                  # Configuration and customization
├── scripts/                    # Build and deployment scripts
└── nix/                        # Nix package configuration
```

### Key Components

1. **CLI Core** (`packages/pinnacle/`)
   - Main entry point: `src/index.ts`
   - Command structure using yargs
   - Agent-based architecture
   - Built-in TUI (Terminal User Interface)

2. **Agent System**
   - Multiple agents: build, plan, general
   - Switchable via Tab key
   - Permission-based access control

3. **Provider Integration**
   - Multiple AI providers supported
   - OpenAI, Anthropic, Google, etc.
   - Custom provider system

4. **Tool System**
   - Extensible tool architecture
   - File operations, shell commands, LSP integration
   - Custom tool development support

### Build System

- **Cross-platform compilation** for Linux, macOS, Windows
- **Multiple architectures**: x64, ARM64
- **Binary distribution** via npm packages
- **Desktop app** built with Tauri
- **Web deployment** using SST (Serverless Stack)

### Configuration

- **JSON-based configuration** (`.pinnacle/pinnacle.jsonc`)
- **Theme support** with custom color schemes
- **Plugin system** for extensions
- **MCP (Model Context Protocol)** integration

## Key Features Identified

1. **Multi-Agent Architecture**: Different agents for different tasks
2. **Cross-Platform**: Runs on all major operating systems
3. **Extensible**: Plugin and tool system
4. **Modern UI**: Both TUI and web interfaces
5. **AI Provider Agnostic**: Works with multiple AI services
6. **LSP Integration**: Language server protocol support
7. **Version Control Integration**: Git and other VCS support
8. **Session Management**: Persistent conversation history

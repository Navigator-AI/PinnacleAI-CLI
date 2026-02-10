# Build System & Development Workflow

## Build Architecture

### Primary Build Tool: Bun

- **Runtime**: Bun 1.3.5+ (specified in package.json)
- **Compilation**: Uses Bun's native compiler for cross-platform binaries
- **Package Management**: Bun workspaces for monorepo management

### Build Process (`packages/pinnacle/script/build.ts`)

#### Target Platforms

```typescript
const allTargets = [
  { os: "linux", arch: "arm64" },
  { os: "linux", arch: "x64" },
  { os: "linux", arch: "x64", avx2: false },
  { os: "linux", arch: "arm64", abi: "musl" },
  { os: "linux", arch: "x64", abi: "musl" },
  { os: "darwin", arch: "arm64" },
  { os: "darwin", arch: "x64" },
  { os: "win32", arch: "x64" },
]
```

#### Build Steps

1. **Clean**: Remove existing dist directory
2. **Install Dependencies**: Platform-specific binaries for @opentui/core and @parcel/watcher
3. **Compile**: For each target platform:
   - Create binary using Bun.build()
   - Include SolidJS plugin for UI components
   - Bundle with external sourcemaps
   - Generate platform-specific package.json

#### Key Build Features

- **Conditional Compilation**: Browser conditions for web compatibility
- **Worker Integration**: Includes parser workers for syntax highlighting
- **Binary Optimization**: Separate baseline builds for older CPUs
- **Cross-compilation**: Single build process for all platforms

### Development Scripts

#### Core Commands

```json
{
  "dev": "bun run --cwd packages/pinnacle --conditions=browser src/index.ts",
  "build": "bun run script/build.ts",
  "typecheck": "bun turbo typecheck",
  "test": "bun test"
}
```

#### Turborepo Configuration

```json
{
  "tasks": {
    "typecheck": {},
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    }
  }
}
```

## Package Distribution

### Binary Distribution Strategy

1. **Platform-specific packages**: Each target gets its own npm package
2. **Wrapper script**: Main package includes platform detection (`bin/pinnacle`)
3. **Fallback mechanism**: Searches node_modules for correct binary

### Installation Methods Supported

- **curl script**: Direct download and install
- **npm/yarn/pnpm/bun**: Package manager installation
- **Homebrew**: macOS and Linux
- **Scoop/Chocolatey**: Windows package managers
- **Nix**: Functional package manager
- **Desktop app**: Standalone application

## Development Environment Setup

### Prerequisites

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install
```

### Development Workflow

```bash
# Start development server
bun run dev

# Type checking
bun run typecheck

# Build for current platform
bun run build --single

# Build for all platforms
bun run build

# Run tests
bun test
```

### Workspace Structure

- **Shared dependencies**: Managed via catalog in root package.json
- **Cross-package references**: Using workspace:\* protocol
- **Consistent tooling**: Shared TypeScript, Prettier, ESLint configs

## Infrastructure (SST)

### Deployment Architecture

- **Serverless**: Built on AWS/Cloudflare
- **Multi-stage**: Production, staging, development
- **Infrastructure as Code**: TypeScript-based SST configuration

### Key Infrastructure Components

1. **Console**: Web-based interface
2. **Enterprise**: Business features
3. **API**: Backend services
4. **CDN**: Asset distribution

## Build Optimization

### Performance Features

- **Incremental builds**: Only rebuild changed packages
- **Parallel compilation**: Multiple targets simultaneously
- **Binary caching**: Reuse compiled artifacts
- **Tree shaking**: Remove unused code

### Size Optimization

- **External dependencies**: Keep large deps external
- **Code splitting**: Separate workers and main code
- **Compression**: Optimized binary output

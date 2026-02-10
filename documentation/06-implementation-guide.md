# Implementation Guide: Getting Started

## Prerequisites

Before starting the transformation, ensure you have:

```bash
# Required tools
- Bun 1.3.5+ (JavaScript runtime)
- Node.js 18+ (for compatibility)
- Git (version control)
- A code editor (VS Code recommended)

# Install Bun
curl -fsSL https://bun.sh/install | bash

# Verify installation
bun --version
```

## Step 1: Initial Setup & Analysis

### 1.1 Understand Current State

```bash
# Navigate to project
cd /home/yaswanth/programming/pinnacleai-cli

# Install dependencies
bun install

# Test current build
bun run dev

# Run type checking
bun run typecheck

# Test build process
cd packages/opencode && bun run build --single
```

### 1.2 Create Development Branch

```bash
# Create development branch
git checkout -b pinnacle-development

# Create backup of current state
git tag pinnacle-backup-$(date +%Y%m%d)
```

## Step 2: Core Configuration (Start Here)

### 2.1 Update Root Package Configuration

```bash
# Edit package.json
```

```json
{
  "name": "pinnacle-cli",
  "description": "AI-powered development tool - Pinnacle CLI",
  "repository": {
    "type": "git",
    "url": "https://github.com/your-org/pinnacle-cli"
  }
}
```

### 2.2 Rename Main Package

```bash
# Rename the main package directory (if needed)
# Note: May already be named 'pinnacle'
cd packages/pinnacle

# Update package.json in the directory
```

Edit `packages/pinnacle/package.json`:

```json
{
  "name": "pinnacle",
  "bin": {
    "pinnacle": "./bin/pinnacle"
  }
}
```

### 2.3 Update Binary Script

```bash
# Rename binary file (if needed)
# Note: May already be named 'pinnacle'
# Check: packages/pinnacle/bin/
```

Edit `packages/pinnacle/bin/pinnacle`:

```javascript
// Change all references from 'opencode' to 'pinnacle'
const base = "pinnacle-" + platform + "-" + arch
const binary = platform === "windows" ? "pinnacle.exe" : "pinnacle"

// Update error message
console.error('Install the "' + base + '" package for your platform')
```

### 2.4 Update Build Script

Edit `packages/pinnacle/script/build.ts`:

```typescript
// Change package name reference
const name = [
  "pinnacle",  // Changed from pkg.name
  item.os === "win32" ? "windows" : item.os,
  item.arch,
  item.avx2 === false ? "baseline" : undefined,
  item.abi === undefined ? undefined : item.abi,
].filter(Boolean).join("-")

// Update compile target
compile: {
  target: name.replace("pinnacle", "bun") as any,
  outfile: `dist/${name}/bin/pinnacle`,  // Changed from opencode
  execArgv: [`--user-agent=pinnacle/${Script.version}`, "--"],
}

// Update defines
define: {
  PINNACLE_VERSION: `'${Script.version}'`,  // Changed from OPENCODE_VERSION
  PINNACLE_CHANNEL: `'${Script.channel}'`,  // Changed from OPENCODE_CHANNEL
}
```

## Step 3: Source Code Transformation

### 3.1 Update Main Entry Point

Edit `packages/pinnacle/src/index.ts`:

```typescript
// Update CLI configuration
const cli = yargs(hideBin(process.argv))
  .parserConfiguration({ "populate--": true })
  .scriptName("pinnacle") // Changed from "opencode"
  .wrap(100)

// Update environment variables
process.env.AGENT = "1"
process.env.PINNACLE = "1" // Changed from OPENCODE

// Update logging
Log.Default.info("pinnacle", {
  // Changed from "opencode"
  version: Installation.VERSION,
  args: process.argv.slice(2),
})
```

### 3.2 Update Installation Module

Edit `packages/pinnacle/src/installation/index.ts`:

```typescript
// Update global declarations
declare global {
  const PINNACLE_VERSION: string    // Changed from OPENCODE_VERSION
  const PINNACLE_CHANNEL: string    // Changed from OPENCODE_CHANNEL
}

// Update constants
export const VERSION = typeof PINNACLE_VERSION === "string" ? PINNACLE_VERSION : "local"
export const CHANNEL = typeof PINNACLE_CHANNEL === "string" ? PINNACLE_CHANNEL : "local"
export const USER_AGENT = `pinnacle/${CHANNEL}/${VERSION}/${Flag.PINNACLE_CLIENT}`

// Update installation methods
case "curl":
  cmd = $`curl -fsSL https://pinnacle-cli.ai/install | bash`.env({
    ...process.env,
    VERSION: target,
  })
  break
case "npm":
  cmd = $`npm install -g pinnacle@${target}`
  break
// ... update other package managers
```

### 3.3 Update Configuration System

```bash
# Rename configuration directory (if needed)
# Note: May already be named '.pinnacle'
# Check: .pinnacle/ directory
```

Edit `.pinnacle/pinnacle.jsonc` (renamed from opencode.jsonc):

```json
{
  "$schema": "https://pinnacle-cli.ai/config.json",
  "instructions": ["STYLE_GUIDE.md"],
  "provider": {
    "pinnacle": {
      "options": {}
    }
  },
  "mcp": {},
  "tools": {}
}
```

## Step 4: Update Dependencies & References

### 4.1 Update Workspace References

Edit root `package.json`:

```json
{
  "workspaces": {
    "packages": ["packages/*", "packages/console/*", "packages/sdk/js", "packages/slack"]
  },
  "dependencies": {
    "@pinnacle-cli/plugin": "workspace:*", // Changed from @opencode-ai
    "@pinnacle-cli/script": "workspace:*",
    "@pinnacle-cli/sdk": "workspace:*"
  }
}
```

### 4.2 Update Package Dependencies

For each package in the workspace, update references:

```bash
# Find and replace in all package.json files
find packages -name "package.json" -exec sed -i 's/@opencode-ai/@pinnacle-cli/g' {} \;
```

### 4.3 Update Import Statements

```bash
# Update TypeScript imports
find packages -name "*.ts" -exec sed -i 's/@opencode-ai/@pinnacle-cli/g' {} \;
find packages -name "*.ts" -exec sed -i 's/opencode/pinnacle-cli/g' {} \;
```

## Step 5: Testing & Validation

### 5.1 Build Test

```bash
# Test the build process
cd packages/pinnacle
bun run build --single

# Verify binary was created
ls -la dist/pinnacle-*/bin/pinnacle
```

### 5.2 Functionality Test

```bash
# Test the CLI
./dist/pinnacle-*/bin/pinnacle --version
./dist/pinnacle-*/bin/pinnacle --help

# Test development mode
bun run dev
```

### 5.3 Type Checking

```bash
# Run type checking
bun run typecheck

# Fix any type errors that arise
```

## Step 6: Documentation Updates

### 6.1 Update README

Create new `README.md`:

````markdown
# Pinnacle CLI

The AI-powered development tool for modern developers.

## Installation

```bash
# Quick install
curl -fsSL https://pinnacle-cli.ai/install | bash

# Package managers
npm i -g pinnacle@latest
brew install pinnacle
```
````

## Usage

```bash
# Start interactive session
pinnacle

# Run specific command
pinnacle generate "Create a React component"
```

````

### 6.2 Update Documentation
```bash
# Update all markdown files
find . -name "*.md" -exec sed -i 's/OpenCode/Pinnacle CLI/g' {} \;
find . -name "*.md" -exec sed -i 's/opencode/pinnacle-cli/g' {} \;
````

## Step 7: Final Validation

### 7.1 Complete Build Test

```bash
# Build for all platforms
cd packages/pinnacle
bun run build

# Verify all binaries
ls -la dist/
```

### 7.2 Integration Test

```bash
# Test installation script (if available)
# Test package manager installations
# Test configuration migration
```

### 7.3 Commit Changes

```bash
# Stage all changes
git add .

# Commit transformation
git commit -m "Update Pinnacle CLI configuration

- Update all packages and binaries
- Update configuration system
- Update CLI interface
- Update build system
- Maintain all functionality"

# Create release tag
git tag v1.0.0-pinnacle
```

## Next Steps

After completing the basic transformation:

1. **Custom Features**: Add unique Pinnacle features
2. **Performance Optimization**: Improve startup time and memory usage
3. **Enhanced UI**: Create custom themes and branding
4. **Distribution**: Set up package distribution infrastructure
5. **Documentation**: Create comprehensive user documentation
6. **Testing**: Implement comprehensive test suite

## Troubleshooting

### Common Issues

1. **Build Failures**: Check TypeScript errors and dependency issues
2. **Binary Not Found**: Verify binary naming and path resolution
3. **Configuration Errors**: Check JSON syntax and schema validation
4. **Import Errors**: Ensure all package references are updated

### Debug Commands

```bash
# Check build output
bun run build --single --verbose

# Debug type issues
bun run typecheck --verbose

# Test specific functionality
bun test
```

This guide provides a systematic approach to enhancing Pinnacle CLI while maintaining all functionality and ensuring a smooth workflow.

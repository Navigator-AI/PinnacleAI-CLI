# Development Strategy: Pinnacle CLI

## Development Overview

This document outlines the complete strategy for developing and enhancing Pinnacle CLI, building upon the core functionality while establishing our own identity and improvements.

## Phase 1: Foundation Setup (Week 1-2)

### 1.1 Project Configuration

```bash
# Core configuration tasks
- Update all "opencode" references to "pinnacle"
- Update package names: opencode → pinnacle
- Change binary names: opencode → pinnacle
- Update configuration: .opencode → .pinnacle
- Update documentation links and references
- Modify installation scripts and URLs
```

### 1.2 Repository Structure

```bash
# Key files to modify
├── package.json                 # Change name, description, repository
├── packages/pinnacle/           # Main package directory
├── .pinnacle/                   # Configuration directory
├── install                      # Update installation script
└── README.md                    # Complete rewrite
```

### 1.3 Build System Updates

```typescript
// packages/pinnacle/script/build.ts
const allTargets = [
  // Keep same target platforms
  { os: "linux", arch: "arm64" },
  { os: "linux", arch: "x64" },
  // ... etc
]

// Update binary names
const name = [
  "pinnacle", // Changed from pkg.name
  item.os === "win32" ? "windows" : item.os,
  item.arch,
  // ... rest unchanged
]
  .filter(Boolean)
  .join("-")
```

## Phase 2: Core Functionality Migration (Week 3-4)

### 2.1 CLI Command Structure

Keep the existing command architecture but rebrand:

```typescript
// src/index.ts
const cli = yargs(hideBin(process.argv))
  .scriptName("pinnacle") // Changed from "opencode"
  .usage("\n" + UI.logo()) // New Pinnacle logo
```

### 2.2 Agent System Preservation

Maintain the three-agent system:

- **build**: Full access development agent
- **plan**: Read-only analysis agent
- **general**: Complex task agent

### 2.3 Tool System Migration

Keep all existing tools but update branding:

- File operations (read, write, edit)
- Shell execution (bash)
- LSP integration
- Code search and analysis
- Web capabilities

## Phase 3: Provider Integration (Week 5-6)

### 3.1 AI Provider Support

Maintain compatibility with all existing providers:

- OpenAI, Anthropic, Google, Azure
- Specialized providers (Groq, Perplexity, etc.)
- Custom/enterprise providers

### 3.2 Configuration Migration

```json
// .pinnacle/pinnacle.jsonc (renamed from opencode.jsonc)
{
  "$schema": "https://pinnacle-cli.ai/config.json",
  "provider": {
    "pinnacle": {
      // Our default provider
      "options": {}
    }
  },
  "instructions": ["STYLE_GUIDE.md"],
  "tools": {},
  "mcp": {}
}
```

## Phase 4: Customization & Improvements (Week 7-8)

### 4.1 Unique Features to Add

1. **Enhanced Code Analysis**
   - Better static analysis integration
   - Custom linting rules
   - Security scanning

2. **Improved TUI Experience**
   - Custom themes and branding
   - Enhanced keyboard shortcuts
   - Better visual feedback

3. **Advanced Session Management**
   - Session templates
   - Collaborative sessions
   - Session analytics

### 4.2 Performance Optimizations

1. **Faster Startup**
   - Lazy loading of components
   - Optimized binary size
   - Reduced dependencies

2. **Better Resource Management**
   - Memory optimization
   - CPU usage monitoring
   - Network efficiency

## Phase 5: Distribution & Deployment (Week 9-10)

### 5.1 Package Distribution

```bash
# New package names
npm: pinnacle-cli
brew: pinnacle
scoop: pinnacle
chocolatey: pinnacle
```

### 5.2 Installation Methods

```bash
# Primary installation
curl -fsSL https://pinnacle.ai/install | bash

# Package managers
npm i -g pinnacle-cli@latest
brew install pinnacle
scoop install pinnacle
```

### 5.3 Infrastructure Setup

- New domain: pinnacle.ai
- CDN for binary distribution
- Documentation site
- API endpoints for updates

## Technical Implementation Details

### File Renaming Strategy

```bash
# Automated renaming script
find . -type f -name "*.ts" -o -name "*.js" -o -name "*.json" | \
  xargs sed -i 's/opencode/pinnacle/g'

find . -type f -name "*.md" | \
  xargs sed -i 's/OpenCode/Pinnacle/g'

# Directory renaming
mv .opencode .pinnacle
mv packages/opencode packages/pinnacle
```

### Configuration Migration

```typescript
// Migration utility
export function migrateConfig() {
  const oldPath = path.join(os.homedir(), ".opencode")
  const newPath = path.join(os.homedir(), ".pinnacle")

  if (fs.existsSync(oldPath) && !fs.existsSync(newPath)) {
    fs.renameSync(oldPath, newPath)
    console.log("Migrated configuration from .opencode to .pinnacle")
  }
}
```

### Brand Identity Updates

```typescript
// New branding constants
export const PINNACLE_VERSION = "1.0.0"
export const PINNACLE_CHANNEL = "stable"
export const USER_AGENT = `pinnacle/${PINNACLE_CHANNEL}/${PINNACLE_VERSION}`

// New logo and UI elements
export const UI = {
  logo: () => `
    ╔═══════════════════════════════════════╗
    ║              PINNACLE CLI             ║
    ║         AI-Powered Development        ║
    ╚═══════════════════════════════════════╝
  `,
  // ... other UI elements
}
```

## Quality Assurance

### Testing Strategy

1. **Functionality Testing**
   - All existing commands work
   - Agent switching functions
   - Tool operations succeed
   - Provider integrations work

2. **Cross-Platform Testing**
   - Linux (x64, ARM64, musl)
   - macOS (Intel, Apple Silicon)
   - Windows (x64)

3. **Integration Testing**
   - Installation methods
   - Configuration migration
   - Update mechanisms

### Validation Checklist

- [ ] All commands renamed and functional
- [ ] Configuration files migrated
- [ ] Build system produces correct binaries
- [ ] Installation scripts work
- [ ] Documentation updated
- [ ] Tests pass on all platforms
- [ ] No OpenCode references remain
- [ ] New branding applied consistently

## Risk Mitigation

### Potential Issues

1. **Dependency Conflicts**: Some packages may have hardcoded references
2. **Binary Compatibility**: Ensure all platforms build correctly
3. **Configuration Migration**: Handle edge cases in config migration
4. **Update Mechanism**: Ensure smooth updates

### Mitigation Strategies

1. **Thorough Testing**: Test on all supported platforms
2. **Gradual Rollout**: Beta testing with limited users
3. **Rollback Plan**: Ability to revert changes if needed
4. **Documentation**: Comprehensive migration guide

## Success Metrics

### Technical Metrics

- Build success rate: 100% across all platforms
- Test coverage: Maintain existing coverage
- Performance: No regression in startup time or memory usage
- Compatibility: All existing features work

### User Experience Metrics

- Installation success rate: >95%
- Configuration migration success: >98%
- User satisfaction: Positive feedback on improvements
- Adoption rate: Steady growth in user base

This transformation strategy ensures we maintain all the powerful features while establishing Pinnacle CLI as our own unique and improved development tool.

#!/bin/bash
# Script to create GitHub release and upload binaries via API

set -e

# Configuration
REPO="Yaswanth-ampolu/pinnacleai-cli"
TAG="v1.0.201"
RELEASE_NAME="v1.0.201 - Performance & Documentation Update"
DIST_DIR="packages/pinnacle/dist"

# Check if GITHUB_TOKEN is set
if [ -z "$GITHUB_TOKEN" ]; then
    echo "Error: GITHUB_TOKEN environment variable not set"
    echo "Please create a GitHub token at: https://github.com/settings/tokens"
    echo "Then run: export GITHUB_TOKEN='your_token_here'"
    exit 1
fi

echo "Creating GitHub release $TAG..."

# Read release notes
RELEASE_NOTES=$(cat <<'EOF'
## 🚀 What's New

### ⚡ Performance Improvements
- **65% smaller logo files**: Optimized glassmorphic logo SVGs from 1.9MB to 675KB each using SVGO
- Faster load times for web console and desktop app
- Improved visual asset compression across the board

### 📚 Comprehensive UI Documentation
Added extensive documentation for customizing PinnacleAI's UI:
- **TUI Customization Guide** - Complete guide for terminal interface theming and customization
- **Web/Desktop UI Guide** - In-depth documentation for graphical interface customization
- **Quick Reference** - Practical examples and copy-paste snippets
- **37 Built-in TUI Themes** documented (dracula, tokyonight, nord, gruvbox, catppuccin, etc.)

### 🎨 Enhanced Visual Branding
- Showcased glassmorphic ornate logo in README files
- Theme-aware logos for both dark and light modes
- Improved brand asset organization

### 🧹 GitHub Actions Cleanup
- Streamlined CI/CD workflows
- Backed up unused workflows for future use
- Kept only essential automation active

### 📦 Windows Build Support
- Full Windows x64 support with `pinnacle.exe`
- Cross-platform builds for all major platforms:
  - **Windows**: x64 (+ baseline)
  - **macOS**: Apple Silicon (arm64), Intel (x64)
  - **Linux**: x64, arm64 (glibc + musl variants)

## 📦 Installation

### Quick Install Script
\`\`\`bash
# Linux/macOS
curl -fsSL https://raw.githubusercontent.com/Yaswanth-ampolu/pinnacleai-cli/dev/install.sh | bash

# Windows (PowerShell)
# Download pinnacle.exe from releases and add to PATH
\`\`\`

### Package Managers
\`\`\`bash
npm i -g @pinnacle-cli/core
bun install -g @pinnacle-cli/core
pnpm add -g @pinnacle-cli/core
yarn global add @pinnacle-cli/core
\`\`\`

### Manual Installation
Download the appropriate binary for your platform below, extract, and add to PATH

## 📚 Documentation

### New Documentation Files
- [UI Documentation Index](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/00-ui-documentation-index.md)
- [UI Customization Guide](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/08-ui-customization-guide.md)
- [UI Quick Reference](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/09-ui-quick-reference.md)
- [TUI Customization Guide](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/10-tui-customization-guide.md)

### Existing Documentation
- [Prompt Improvement Feature](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/PROMPT_IMPROVEMENT_FEATURE.md)
- [Project Overview](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/01-project-overview.md)

## 🎨 Customization Examples

### Change TUI Theme
\`\`\`bash
# Run pinnacle
pinnacle

# Press Ctrl+X
# Type "Switch theme"
# Choose from 37 themes!
\`\`\`

### Create Custom TUI Theme
\`\`\`bash
mkdir -p .pinnacle/themes
# Create your-theme.json following the guide
\`\`\`

See the [TUI Customization Guide](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/10-tui-customization-guide.md) for details!

## 🔧 Platform Support

| Platform | Architecture | Binary Name |
|----------|-------------|-------------|
| Windows | x64 | `pinnacle.exe` |
| Windows | x64 (baseline) | `pinnacle.exe` |
| macOS | Apple Silicon (arm64) | `pinnacle` |
| macOS | Intel (x64) | `pinnacle` |
| Linux | x64 (glibc) | `pinnacle` |
| Linux | arm64 (glibc) | `pinnacle` |
| Linux | x64 (musl) | `pinnacle` |
| Linux | arm64 (musl) | `pinnacle` |

## 🐛 Previous Updates (v1.0.200)
- ✨ AI-Powered Prompt Improvement (Alt+I)
- 🎨 Updated branding
- 🐛 Fixed invalid parentID field in user messages

---

**Full Changelog**: https://github.com/Yaswanth-ampolu/pinnacleai-cli/compare/v1.0.200...v1.0.201
EOF
)

# Create release
echo "Creating release via API..."
RESPONSE=$(curl -s -X POST \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  https://api.github.com/repos/$REPO/releases \
  -d @- <<EOF
{
  "tag_name": "$TAG",
  "name": "$RELEASE_NAME",
  "body": $(echo "$RELEASE_NOTES" | jq -Rs .),
  "draft": false,
  "prerelease": false
}
EOF
)

RELEASE_ID=$(echo "$RESPONSE" | grep -o '"id": [0-9]*' | head -1 | grep -o '[0-9]*')

if [ -z "$RELEASE_ID" ]; then
    echo "Error creating release. Response:"
    echo "$RESPONSE"
    exit 1
fi

echo "Release created with ID: $RELEASE_ID"
echo ""

# Upload binaries
echo "Uploading binaries..."
for file in $DIST_DIR/*.tar.gz; do
    filename=$(basename "$file")
    echo "→ Uploading $filename..."

    curl -s -X POST \
      -H "Authorization: token $GITHUB_TOKEN" \
      -H "Content-Type: application/gzip" \
      --data-binary @"$file" \
      "https://uploads.github.com/repos/$REPO/releases/$RELEASE_ID/assets?name=$filename" \
      > /dev/null

    echo "  ✓ Uploaded $filename"
done

echo ""
echo "✅ Release published successfully!"
echo "View at: https://github.com/$REPO/releases/tag/$TAG"

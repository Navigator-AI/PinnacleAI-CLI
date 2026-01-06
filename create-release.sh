#!/bin/bash
# Script to create GitHub release and upload binaries via API

set -e

# Configuration
REPO="Yaswanth-ampolu/pinnacleai-cli"
TAG="v1.0.200"
RELEASE_NAME="v1.0.200 - AI-Powered Prompt Improvement Feature"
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

### ✨ AI-Powered Prompt Improvement Feature
Press **Alt+I** while typing a prompt to enhance it with AI before submission!

**How it works:**
1. Type your prompt in the input box
2. Press **Alt+I** (or **Option+I** on Mac)
3. AI improves your prompt using your connected model
4. Choose to **Accept**, **Edit**, or **Cancel** the improved version

**Features:**
- 🤖 Uses your currently connected AI model (Anthropic, OpenAI, etc.)
- 📜 Scrollable dialog for long improved prompts
- ⌨️ Quick keyboard shortcuts: a (accept), e (edit), c or Esc (cancel)
- 💡 Visual hint showing "alt+i improve" in the input area
- 🧹 Automatic cleanup of temporary sessions

### 🎨 Updated Branding
- Consistent **PINNACLEAI CLI** branding across TUI and help text
- Updated ASCII logo throughout the application

## 🐛 Bug Fixes
- Fixed invalid parentID field in user messages

## 📦 Installation

### Quick Install (Linux/macOS)
\`\`\`bash
curl -fsSL https://raw.githubusercontent.com/Yaswanth-ampolu/pinnacleai-cli/dev/install.sh | bash
\`\`\`

### Manual Installation
Download the appropriate binary for your platform below, extract, and add to PATH

### Usage
\`\`\`bash
pinnacle
\`\`\`

## 📚 Documentation
- [Prompt Improvement Feature Guide](https://github.com/Yaswanth-ampolu/pinnacleai-cli/blob/dev/documentation/PROMPT_IMPROVEMENT_FEATURE.md)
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

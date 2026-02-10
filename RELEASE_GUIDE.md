# Creating a New Release - Step by Step Guide

## Overview

This guide walks you through creating a new release (v1.0.201) with:

- ✅ All binaries for Windows, macOS, and Linux
- ✅ Automatic GitHub release creation
- ✅ Binary uploads to GitHub releases
- ✅ Installation script updates

---

## Prerequisites

### 1. GitHub Personal Access Token

You need a GitHub token with `repo` permissions.

**Create token:**

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name it: "PinnacleAI Release Token"
4. Select scopes: `repo` (full control of private repositories)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)

**Set token as environment variable:**

```bash
export GITHUB_TOKEN='your_token_here'
```

**Make it permanent (optional):**

```bash
# Add to ~/.bashrc or ~/.zshrc
echo 'export GITHUB_TOKEN="your_token_here"' >> ~/.bashrc
source ~/.bashrc
```

---

## Step-by-Step Release Process

### Step 1: Commit All Changes

```bash
cd /home/yaswanth/programming/pinnacleai-cli

# Check status
git status

# Add all changes
git add .

# Commit with descriptive message
git commit -m "release: v1.0.201 - Performance & Documentation Update

- Optimized logo SVG files (65% size reduction)
- Added comprehensive UI/TUI documentation (4 new guides)
- Cleaned up GitHub Actions workflows
- Updated branding and README
"

# Push to dev branch
git push origin dev
```

### Step 2: Build All Binaries

This creates binaries for **all platforms** (Windows, macOS, Linux):

```bash
cd /home/yaswanth/programming/pinnacleai-cli/packages/pinnacle

# Build all platform binaries
bun run build

# This creates:
# - Windows: pinnacle-cli-windows-x64/ (contains pinnacle.exe)
# - macOS: pinnacle-cli-darwin-arm64/, pinnacle-cli-darwin-x64/
# - Linux: pinnacle-cli-linux-x64/, pinnacle-cli-linux-arm64/, etc.
```

**Build time:** ~5-10 minutes (builds for all platforms)

**Output location:** `/home/yaswanth/programming/pinnacleai-cli/packages/pinnacle/dist/`

### Step 3: Create Tar Archives

The release script expects `.tar.gz` files. Create them:

```bash
cd /home/yaswanth/programming/pinnacleai-cli/packages/pinnacle/dist

# Create tar.gz for each platform
for dir in pinnacle-cli-*/; do
    dirname="${dir%/}"
    tar -czf "${dirname}.tar.gz" "$dirname"
    echo "Created ${dirname}.tar.gz"
done

# Verify archives
ls -lh *.tar.gz
```

**Expected files:**

- `pinnacle-cli-windows-x64.tar.gz` (contains pinnacle.exe)
- `pinnacle-cli-windows-x64-baseline.tar.gz`
- `pinnacle-cli-darwin-arm64.tar.gz`
- `pinnacle-cli-darwin-x64.tar.gz`
- `pinnacle-cli-linux-x64.tar.gz`
- `pinnacle-cli-linux-arm64.tar.gz`
- ... (11 total archives)

### Step 4: Run Release Script

```bash
cd /home/yaswanth/programming/pinnacleai-cli

# Make script executable
chmod +x create-release.sh

# Run the release script
./create-release.sh
```

**What the script does:**

1. ✅ Creates GitHub release with tag `v1.0.201`
2. ✅ Adds comprehensive release notes
3. ✅ Uploads all `.tar.gz` binaries to the release
4. ✅ Makes release public (not draft)

**Expected output:**

```
Creating GitHub release v1.0.201...
Creating release via API...
Release created with ID: 123456789

Uploading binaries...
→ Uploading pinnacle-cli-windows-x64.tar.gz...
  ✓ Uploaded pinnacle-cli-windows-x64.tar.gz
→ Uploading pinnacle-cli-darwin-arm64.tar.gz...
  ✓ Uploaded pinnacle-cli-darwin-arm64.tar.gz
...

✅ Release published successfully!
View at: https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases/tag/v1.0.201
```

### Step 5: Verify Release

1. **Go to releases page:**

   ```
   https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases
   ```

2. **Check that v1.0.201 is published** with:
   - ✅ Comprehensive release notes
   - ✅ All 11 binary tar.gz files attached
   - ✅ Windows, macOS, Linux variants

3. **Test installation:**

   ```bash
   # Linux/macOS
   curl -fsSL https://raw.githubusercontent.com/Yaswanth-ampolu/pinnacleai-cli/dev/install.sh | bash

   # Should download and install v1.0.201
   ```

4. **Verify version:**
   ```bash
   pinnacle --version
   # Should show: 1.0.201
   ```

---

## Alternative: Using GitHub Actions (Automated)

If you have the `publish.yml` workflow enabled (currently backed up), you can automate this:

### Option A: Push Tag to Trigger Build

```bash
# Create and push tag
git tag v1.0.201
git push origin v1.0.201

# GitHub Actions will automatically:
# 1. Build all binaries
# 2. Create release
# 3. Upload binaries
```

### Option B: Manual Workflow Dispatch

1. Go to: https://github.com/Yaswanth-ampolu/pinnacleai-cli/actions
2. Select "Publish" workflow (if re-enabled from backup)
3. Click "Run workflow"
4. Enter tag: `v1.0.201`
5. Click "Run workflow"

**Note:** Currently `publish.yml` is backed up as `publish.yml.backup`. To use this method, rename it back:

```bash
mv .github/workflows/publish.yml.backup .github/workflows/publish.yml
git add .github/workflows/publish.yml
git commit -m "chore: re-enable publish workflow"
git push
```

---

## Extracting Windows .exe for Users

Users can extract `pinnacle.exe` from the tar.gz:

### Windows Users:

**Option 1: 7-Zip (Recommended)**

```powershell
# Download pinnacle-cli-windows-x64.tar.gz from releases
# Right-click → 7-Zip → Extract Here (twice)
# Navigate to pinnacle-cli-windows-x64/bin/pinnacle.exe
```

**Option 2: PowerShell**

```powershell
# Download tar.gz file
Invoke-WebRequest -Uri "https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases/download/v1.0.201/pinnacle-cli-windows-x64.tar.gz" -OutFile "pinnacle.tar.gz"

# Extract (requires tar support in Windows 10+)
tar -xzf pinnacle.tar.gz

# Move to user bin directory
Move-Item pinnacle-cli-windows-x64\bin\pinnacle.exe $env:USERPROFILE\bin\

# Add to PATH (if not already)
$env:PATH += ";$env:USERPROFILE\bin"
```

**Option 3: Provide Direct .exe Download (Better UX)**

Create a separate Windows installer or provide direct .exe download:

```bash
# In release script, upload pinnacle.exe directly (not just tar.gz)
cd packages/pinnacle/dist/pinnacle-cli-windows-x64/bin

# Upload standalone .exe
curl -s -X POST \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Content-Type: application/octet-stream" \
  --data-binary @pinnacle.exe \
  "https://uploads.github.com/repos/$REPO/releases/$RELEASE_ID/assets?name=pinnacle-windows-x64.exe" \
  > /dev/null
```

---

## Post-Release Checklist

After creating the release:

- [ ] Verify release is published on GitHub
- [ ] Test installation script on Linux
- [ ] Test Windows .exe download and extraction
- [ ] Update documentation if needed
- [ ] Announce release (Discord, Twitter, etc.)
- [ ] Monitor for installation issues

---

## Troubleshooting

### Issue: "GITHUB_TOKEN not set"

**Solution:**

```bash
export GITHUB_TOKEN='your_token_here'
./create-release.sh
```

### Issue: "Release already exists"

**Solution:**
Delete the release and tag first:

```bash
# Delete tag locally
git tag -d v1.0.201

# Delete tag remotely
git push origin :refs/tags/v1.0.201

# Delete release on GitHub (or via web interface)
gh release delete v1.0.201

# Try again
./create-release.sh
```

### Issue: "No tar.gz files found"

**Solution:**

```bash
cd packages/pinnacle/dist
for dir in pinnacle-cli-*/; do
    tar -czf "${dir%/}.tar.gz" "$dir"
done
```

### Issue: "Binary doesn't work on Windows"

**Solution:**

- Ensure you're building with correct target: `win32` in build.ts
- Check that `pinnacle.exe` is the actual executable
- Test on Windows VM before release

---

## Quick Command Summary

```bash
# Full release process (copy-paste friendly)

# 1. Set token
export GITHUB_TOKEN='your_token_here'

# 2. Commit changes
git add .
git commit -m "release: v1.0.201 - Performance & Documentation Update"
git push origin dev

# 3. Build binaries
cd packages/pinnacle
bun run build

# 4. Create archives
cd dist
for dir in pinnacle-cli-*/; do tar -czf "${dir%/}.tar.gz" "$dir"; done

# 5. Run release script
cd ../../..
chmod +x create-release.sh
./create-release.sh

# 6. Verify
# Visit: https://github.com/Yaswanth-ampolu/pinnacleai-cli/releases
```

---

## What Gets Uploaded

### Binaries Included in Release:

| File                                          | Platform | Arch          | Notes                        |
| --------------------------------------------- | -------- | ------------- | ---------------------------- |
| `pinnacle-cli-windows-x64.tar.gz`             | Windows  | x64           | Contains `pinnacle.exe`      |
| `pinnacle-cli-windows-x64-baseline.tar.gz`    | Windows  | x64           | Baseline (older CPUs)        |
| `pinnacle-cli-darwin-arm64.tar.gz`            | macOS    | Apple Silicon | M1/M2/M3 Macs                |
| `pinnacle-cli-darwin-x64.tar.gz`              | macOS    | Intel         | Intel Macs                   |
| `pinnacle-cli-darwin-x64-baseline.tar.gz`     | macOS    | Intel         | Older Intel Macs             |
| `pinnacle-cli-linux-x64.tar.gz`               | Linux    | x64           | glibc (Ubuntu, Debian, etc.) |
| `pinnacle-cli-linux-x64-baseline.tar.gz`      | Linux    | x64           | Baseline glibc               |
| `pinnacle-cli-linux-x64-musl.tar.gz`          | Linux    | x64           | musl (Alpine, etc.)          |
| `pinnacle-cli-linux-x64-baseline-musl.tar.gz` | Linux    | x64           | Baseline musl                |
| `pinnacle-cli-linux-arm64.tar.gz`             | Linux    | arm64         | glibc (Raspberry Pi, etc.)   |
| `pinnacle-cli-linux-arm64-musl.tar.gz`        | Linux    | arm64         | musl                         |

---

**Ready to create the release?** Follow the steps above! 🚀

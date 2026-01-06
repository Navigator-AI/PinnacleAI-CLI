#!/bin/bash
# PinnacleAI CLI Installation Script
# This script detects your OS/architecture and installs the appropriate binary

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Version to install (can be overridden with PINNACLE_VERSION env var)
VERSION="${PINNACLE_VERSION:-v1.0.200}"
REPO="Yaswanth-ampolu/pinnacleai-cli"

# Installation directory (can be overridden with PINNACLE_INSTALL_DIR env var)
INSTALL_DIR="${PINNACLE_INSTALL_DIR:-$HOME/.pinnacle}"
BIN_DIR="$INSTALL_DIR/bin"

echo -e "${GREEN}"
echo "█▀▀█ █ █▀▀▄ █▀▀▄ █▀▀█ █▀▀ █   █▀▀ █▀▀█ █   █▀▀ █   █"
echo "█▄▄█ █ █  █ █  █ █▄▄█ █   █   █▀▀ █▄▄█ █   █   █   █"
echo "█    █ █  █ █  █ █  █ █▄▄ █▄▄ █▄▄ █  █ █   █▄▄ █▄▄ █"
echo -e "${NC}"
echo "PinnacleAI CLI Installer"
echo ""

# Detect OS
OS="$(uname -s)"
case "$OS" in
    Linux*)     OS='linux';;
    Darwin*)    OS='darwin';;
    MINGW*|MSYS*|CYGWIN*) OS='windows';;
    *)
        echo -e "${RED}Error: Unsupported operating system: $OS${NC}"
        exit 1
        ;;
esac

# Detect architecture
ARCH="$(uname -m)"
case "$ARCH" in
    x86_64|amd64)   ARCH='x64';;
    aarch64|arm64)  ARCH='arm64';;
    *)
        echo -e "${RED}Error: Unsupported architecture: $ARCH${NC}"
        exit 1
        ;;
esac

# Detect libc variant for Linux
VARIANT=""
if [ "$OS" = "linux" ]; then
    if ldd --version 2>&1 | grep -q musl; then
        VARIANT="-musl"
    fi
fi

# Construct download filename
FILENAME="pinnacle-cli-${OS}-${ARCH}${VARIANT}.tar.gz"
DOWNLOAD_URL="https://github.com/${REPO}/releases/download/${VERSION}/${FILENAME}"

echo -e "${YELLOW}Detected platform:${NC} $OS-$ARCH$VARIANT"
echo -e "${YELLOW}Installing version:${NC} $VERSION"
echo ""

# Create installation directory
echo -e "${YELLOW}→${NC} Creating installation directory: $BIN_DIR"
mkdir -p "$BIN_DIR"

# Download binary
echo -e "${YELLOW}→${NC} Downloading PinnacleAI CLI..."
TMP_DIR="$(mktemp -d)"
TMP_FILE="$TMP_DIR/$FILENAME"

if command -v curl &> /dev/null; then
    curl -fsSL "$DOWNLOAD_URL" -o "$TMP_FILE"
elif command -v wget &> /dev/null; then
    wget -q "$DOWNLOAD_URL" -O "$TMP_FILE"
else
    echo -e "${RED}Error: Neither curl nor wget is available. Please install one of them.${NC}"
    exit 1
fi

# Extract binary
echo -e "${YELLOW}→${NC} Extracting..."
tar -xzf "$TMP_FILE" -C "$TMP_DIR"

# Move binary to installation directory
echo -e "${YELLOW}→${NC} Installing to $BIN_DIR/pinnacle..."
mv "$TMP_DIR/pinnacle-cli-${OS}-${ARCH}${VARIANT}/bin/pinnacle" "$BIN_DIR/pinnacle"
chmod +x "$BIN_DIR/pinnacle"

# Cleanup
rm -rf "$TMP_DIR"

# Add to PATH if not already there
SHELL_CONFIG=""
if [ -n "$BASH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.bashrc"
elif [ -n "$ZSH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.zshrc"
elif [ -f "$HOME/.profile" ]; then
    SHELL_CONFIG="$HOME/.profile"
fi

if [ -n "$SHELL_CONFIG" ]; then
    if ! grep -q "$BIN_DIR" "$SHELL_CONFIG" 2>/dev/null; then
        echo -e "${YELLOW}→${NC} Adding to PATH in $SHELL_CONFIG..."
        echo "" >> "$SHELL_CONFIG"
        echo "# PinnacleAI CLI" >> "$SHELL_CONFIG"
        echo "export PATH=\"$BIN_DIR:\$PATH\"" >> "$SHELL_CONFIG"

        echo -e "${GREEN}✓${NC} Added to PATH. Please run: ${YELLOW}source $SHELL_CONFIG${NC}"
    else
        echo -e "${GREEN}✓${NC} Already in PATH"
    fi
fi

# Verify installation
if "$BIN_DIR/pinnacle" --version &> /dev/null; then
    echo ""
    echo -e "${GREEN}✓ Installation successful!${NC}"
    echo ""
    echo "Run 'pinnacle' to get started!"
    echo ""
    echo "For help, run: pinnacle --help"
    echo "Documentation: https://github.com/$REPO"
    echo ""

    # Show PATH info if not in current PATH
    if ! command -v pinnacle &> /dev/null; then
        echo -e "${YELLOW}Note:${NC} Please restart your terminal or run:"
        echo -e "  ${YELLOW}export PATH=\"$BIN_DIR:\$PATH\"${NC}"
        echo ""
    fi
else
    echo -e "${RED}✗ Installation failed. Please try again or report the issue.${NC}"
    exit 1
fi

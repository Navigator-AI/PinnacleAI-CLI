#!/bin/bash
# PinnacleAI CLI System-Wide Installation Script
# Installs to /usr/local/bin for all users
# Requires sudo/root access

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Version to install (can be overridden with PINNACLE_VERSION env var)
VERSION="${PINNACLE_VERSION:-v1.0.201}"
REPO="Yaswanth-ampolu/pinnacleai-cli"

# System-wide installation directory
INSTALL_DIR="/usr/local/bin"

echo -e "${GREEN}"
echo "█▀▀█ █ █▀▀▄ █▀▀▄ █▀▀█ █▀▀ █   █▀▀ █▀▀█ █   █▀▀ █   █"
echo "█▄▄█ █ █  █ █  █ █▄▄█ █   █   █▀▀ █▄▄█ █   █   █   █"
echo "█    █ █  █ █  █ █  █ █▄▄ █▄▄ █▄▄ █  █ █   █▄▄ █▄▄ █"
echo -e "${NC}"
echo "PinnacleAI CLI System-Wide Installer"
echo "Installing to: ${BLUE}${INSTALL_DIR}${NC}"
echo ""

# Check if running as root or with sudo
if [ "$EUID" -ne 0 ] && [ -z "$SUDO_USER" ]; then
    echo -e "${RED}Error: This script requires root privileges${NC}"
    echo -e "${YELLOW}Please run with sudo:${NC}"
    echo -e "  ${BLUE}sudo bash install-system.sh${NC}"
    echo ""
    exit 1
fi

# Detect OS
OS="$(uname -s)"
case "$OS" in
    Linux*)     OS='linux';;
    Darwin*)    OS='darwin';;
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
echo -e "${YELLOW}Installation path:${NC} ${INSTALL_DIR}/pinnacle"
echo ""

# Check if already installed
if [ -f "${INSTALL_DIR}/pinnacle" ]; then
    CURRENT_VERSION=$(${INSTALL_DIR}/pinnacle --version 2>/dev/null | grep -oP '\d+\.\d+\.\d+' || echo "unknown")
    echo -e "${YELLOW}⚠ PinnacleAI CLI is already installed (version: ${CURRENT_VERSION})${NC}"
    read -p "Do you want to overwrite it? [y/N] " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Installation cancelled."
        exit 0
    fi
    echo -e "${YELLOW}→${NC} Removing old installation..."
    rm -f "${INSTALL_DIR}/pinnacle"
fi

# Download binary
echo -e "${YELLOW}→${NC} Downloading PinnacleAI CLI from GitHub releases..."
TMP_DIR="$(mktemp -d)"
TMP_FILE="$TMP_DIR/$FILENAME"

if command -v curl &> /dev/null; then
    curl -fsSL "$DOWNLOAD_URL" -o "$TMP_FILE" || {
        echo -e "${RED}Error: Failed to download from $DOWNLOAD_URL${NC}"
        echo -e "${YELLOW}Please check:${NC}"
        echo "  1. Internet connection"
        echo "  2. Release exists: https://github.com/${REPO}/releases/tag/${VERSION}"
        rm -rf "$TMP_DIR"
        exit 1
    }
elif command -v wget &> /dev/null; then
    wget -q "$DOWNLOAD_URL" -O "$TMP_FILE" || {
        echo -e "${RED}Error: Failed to download from $DOWNLOAD_URL${NC}"
        rm -rf "$TMP_DIR"
        exit 1
    }
else
    echo -e "${RED}Error: Neither curl nor wget is available.${NC}"
    echo "Please install curl or wget and try again."
    rm -rf "$TMP_DIR"
    exit 1
fi

# Extract binary
echo -e "${YELLOW}→${NC} Extracting..."
tar -xzf "$TMP_FILE" -C "$TMP_DIR" || {
    echo -e "${RED}Error: Failed to extract archive${NC}"
    rm -rf "$TMP_DIR"
    exit 1
}

# Install binary to system location
echo -e "${YELLOW}→${NC} Installing to ${INSTALL_DIR}/pinnacle..."
EXTRACTED_BIN="$TMP_DIR/pinnacle-cli-${OS}-${ARCH}${VARIANT}/bin/pinnacle"

if [ ! -f "$EXTRACTED_BIN" ]; then
    echo -e "${RED}Error: Binary not found in archive${NC}"
    echo "Expected: $EXTRACTED_BIN"
    rm -rf "$TMP_DIR"
    exit 1
fi

# Copy to system directory
cp "$EXTRACTED_BIN" "${INSTALL_DIR}/pinnacle"

# Set proper permissions
# Owner: read+write+execute (root)
# Group: read+execute (all users in group)
# Others: read+execute (ALL USERS CAN RUN IT)
chmod 755 "${INSTALL_DIR}/pinnacle"

# Set ownership to root
chown root:root "${INSTALL_DIR}/pinnacle"

# Cleanup
rm -rf "$TMP_DIR"

# Check SELinux status (RHEL/CentOS specific)
if command -v getenforce &> /dev/null && [ "$(getenforce 2>/dev/null)" = "Enforcing" ]; then
    echo -e "${YELLOW}→${NC} SELinux is enforcing, setting proper context..."
    if command -v chcon &> /dev/null; then
        chcon -t bin_t "${INSTALL_DIR}/pinnacle" 2>/dev/null || {
            echo -e "${YELLOW}⚠ Could not set SELinux context. You may need to run:${NC}"
            echo -e "  ${BLUE}sudo chcon -t bin_t ${INSTALL_DIR}/pinnacle${NC}"
        }
    fi
fi

# Verify installation
echo -e "${YELLOW}→${NC} Verifying installation..."
if "${INSTALL_DIR}/pinnacle" --version &> /dev/null; then
    INSTALLED_VERSION=$("${INSTALL_DIR}/pinnacle" --version 2>&1 | grep -oP '\d+\.\d+\.\d+' || echo "unknown")

    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✓ Installation successful!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${BLUE}Version installed:${NC} ${INSTALLED_VERSION}"
    echo -e "${BLUE}Binary location:${NC} ${INSTALL_DIR}/pinnacle"
    echo -e "${BLUE}Available to:${NC} ALL USERS on this system"
    echo ""
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}📋 User Permissions${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${GREEN}✓${NC} Any user can run: ${BLUE}pinnacle${NC}"
    echo -e "${GREEN}✓${NC} Each user has their own config in: ${BLUE}~/.config/pinnacle/${NC}"
    echo -e "${GREEN}✓${NC} Each user has their own API keys and sessions"
    echo -e "${GREEN}✓${NC} No additional permissions needed"
    echo ""
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}🚀 Quick Start${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "Any user can now run:"
    echo -e "  ${BLUE}pinnacle${NC}                 # Start the CLI"
    echo -e "  ${BLUE}pinnacle --help${NC}          # Show help"
    echo -e "  ${BLUE}pinnacle --version${NC}       # Show version"
    echo ""
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}📚 Documentation${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "GitHub: https://github.com/${REPO}"
    echo "Docs:   https://github.com/${REPO}/tree/dev/documentation"
    echo ""

    # Check if /usr/local/bin is in PATH
    if ! echo "$PATH" | grep -q "/usr/local/bin"; then
        echo -e "${YELLOW}⚠ Warning: /usr/local/bin is not in your PATH${NC}"
        echo -e "Add it to your PATH by adding this to ${BLUE}/etc/profile${NC} or ${BLUE}~/.bashrc${NC}:"
        echo -e "  ${BLUE}export PATH=\"/usr/local/bin:\$PATH\"${NC}"
        echo ""
    fi
else
    echo -e "${RED}✗ Installation verification failed${NC}"
    echo "The binary was installed but failed to execute."
    echo "Please check permissions and SELinux settings."
    exit 1
fi

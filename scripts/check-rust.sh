#!/bin/bash
# Check if Rust/Cargo is installed and available

if ! command -v cargo &> /dev/null; then
    echo "❌ Rust/Cargo is not installed or not in PATH"
    echo ""
    echo "To install Rust, run:"
    echo "  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
    echo ""
    echo "Then restart your terminal or run:"
    echo "  source \$HOME/.cargo/env"
    exit 1
fi

echo "✅ Rust/Cargo is installed:"
cargo --version
rustc --version
exit 0


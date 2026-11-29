#!/usr/bin/env bash
set -euo pipefail

# Ensure macOS Homebrew / NVM / local Node & Python binaries are on PATH even in non-login shells
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
if [ -d "$HOME/.nvm/versions/node" ]; then
  latest_nvm_node="$(ls "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1 || true)"
  if [ -n "$latest_nvm_node" ]; then
    export PATH="$HOME/.nvm/versions/node/$latest_nvm_node/bin:$PATH"
  fi
fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TOOLS_DIR="$REPO_ROOT/.tools"
ECC_DIR="$TOOLS_DIR/ecc"
EGM_SRC_DIR="$TOOLS_DIR/egm-src"
AGENTSHIELD_DIR="$TOOLS_DIR/agentshield"
EGM_TARGET_DIR="$REPO_ROOT/.egm"
GRAVITAS_SRC_DIR="$TOOLS_DIR/gravitas-src"
GRAVITAS_VENV_DIR="$TOOLS_DIR/gravitas-venv"
GRAVITAS_TARGET_DIR="$REPO_ROOT/.gravitas-core"

ECC_REPO="https://github.com/affaan-m/ECC.git"
ECC_SHA="4adeee6732a12d1540f49a4d50a38ce8c97f9a53"

EGM_REPO="https://github.com/google/elephant-goldfish-model.git"
EGM_SHA="46933754e63c0424daa9c270d7e0734245d79560"

GRAVITAS_REPO="https://github.com/udaysharmadev/Gravitas.git"
GRAVITAS_SHA="e0d22cd4f7639b1af3899bc3e70d314b2ae6339a"

REFRESH_EGM=0
REFRESH_GRAVITAS=0
for arg in "$@"; do
  case "$arg" in
    --refresh-egm) REFRESH_EGM=1 ;;
    --refresh-gravitas) REFRESH_GRAVITAS=1 ;;
  esac
done

for required_cmd in git node npm python3; do
  if ! command -v "$required_cmd" >/dev/null 2>&1; then
    echo "ERROR: Required runtime '$required_cmd' not found on PATH ($PATH)" >&2
    exit 1
  fi
done

mkdir -p "$TOOLS_DIR" "$TOOLS_DIR/memory-vault" "$REPO_ROOT/docs/egm-artifacts"

echo "[1/4] Provisioning affaan-m/ECC @ $ECC_SHA in .tools/ecc ..."
if [ ! -d "$ECC_DIR/.git" ]; then
  git clone --filter=blob:none --no-checkout "$ECC_REPO" "$ECC_DIR"
fi
git -C "$ECC_DIR" fetch --depth 1 origin "$ECC_SHA"
git -C "$ECC_DIR" checkout --detach "$ECC_SHA"

if [ ! -d "$ECC_DIR/node_modules/ajv" ]; then
  (cd "$ECC_DIR" && npm ci --ignore-scripts --no-audit --no-fund)
fi

echo "[2/4] Provisioning ecc-agentshield in .tools/agentshield ..."
mkdir -p "$AGENTSHIELD_DIR"
if [ ! -f "$AGENTSHIELD_DIR/package.json" ]; then
  cat > "$AGENTSHIELD_DIR/package.json" <<'EOF'
{
  "name": "azuretasks-agentshield-runner",
  "private": true,
  "description": "Isolated local runner for ecc-agentshield configuration security scanning"
}
EOF
fi
if [ ! -x "$AGENTSHIELD_DIR/node_modules/.bin/ecc-agentshield" ] && [ ! -x "$AGENTSHIELD_DIR/node_modules/.bin/agentshield" ]; then
  (cd "$AGENTSHIELD_DIR" && npm install --ignore-scripts --no-audit --no-fund ecc-agentshield)
fi

echo "[3/4] Fetching google/elephant-goldfish-model @ $EGM_SHA in .tools/egm-src ..."
if [ ! -d "$EGM_SRC_DIR/.git" ]; then
  git clone --filter=blob:none --no-checkout "$EGM_REPO" "$EGM_SRC_DIR"
fi
git -C "$EGM_SRC_DIR" fetch --depth 1 origin "$EGM_SHA"
git -C "$EGM_SRC_DIR" checkout --detach "$EGM_SHA"

echo "[4/4] Syncing canonical EGM runtime bundle into .egm/ ..."
if [ ! -f "$EGM_TARGET_DIR/plugin.json" ] || [ "$REFRESH_EGM" -eq 1 ]; then
  rm -rf "$EGM_TARGET_DIR"
  mkdir -p "$EGM_TARGET_DIR/scripts"
  for item in \
    plugin.json \
    LICENSE \
    README.md \
    .claude-plugin \
    .codex-plugin \
    .plugin \
    .agents \
    com.github.copilot \
    skills \
    agents \
    resources \
    docs; do
    cp -R "$EGM_SRC_DIR/$item" "$EGM_TARGET_DIR/$item"
  done
  # Remove marketing website docs/site assets not needed at plugin runtime while keeping harness & design docs
  rm -rf "$EGM_TARGET_DIR/docs/site" "$EGM_TARGET_DIR/docs/assets"
  cp "$EGM_SRC_DIR/scripts/pack_plugin.py" "$EGM_TARGET_DIR/scripts/pack_plugin.py"
  cat > "$EGM_TARGET_DIR/UPSTREAM_VERSION.json" <<EOF
{
  "repository": "https://github.com/google/elephant-goldfish-model",
  "version": "0.1.1",
  "commit": "$EGM_SHA",
  "license": "Apache-2.0"
}
EOF
fi

echo "[5/6] Provisioning udaysharmadev/Gravitas @ $GRAVITAS_SHA in .tools/gravitas-src & .tools/gravitas-venv ..."
if [ ! -d "$GRAVITAS_SRC_DIR/.git" ]; then
  git clone --filter=blob:none --no-checkout "$GRAVITAS_REPO" "$GRAVITAS_SRC_DIR"
fi
git -C "$GRAVITAS_SRC_DIR" fetch --depth 1 origin "$GRAVITAS_SHA"
git -C "$GRAVITAS_SRC_DIR" checkout --detach "$GRAVITAS_SHA"

if [ ! -x "$GRAVITAS_VENV_DIR/bin/gravitas" ]; then
  if [ -f "$REPO_ROOT/new-app/certs/zscaler.pem" ]; then
    export SSL_CERT_FILE="$REPO_ROOT/new-app/certs/zscaler.pem"
  fi
  if command -v uv >/dev/null 2>&1; then
    uv venv --clear --python python3 "$GRAVITAS_VENV_DIR"
    uv pip install --system-certs --python "$GRAVITAS_VENV_DIR/bin/python" "$GRAVITAS_SRC_DIR"
  else
    python3 -m venv --clear "$GRAVITAS_VENV_DIR"
    "$GRAVITAS_VENV_DIR/bin/pip" install --disable-pip-version-check "$GRAVITAS_SRC_DIR"
  fi
fi

echo "[6/6] Syncing canonical Gravitas Core bundle into .gravitas-core/ ..."
if [ ! -f "$GRAVITAS_TARGET_DIR/UPSTREAM_VERSION.json" ] || [ "$REFRESH_GRAVITAS" -eq 1 ]; then
  rm -rf "$GRAVITAS_TARGET_DIR"
  mkdir -p "$GRAVITAS_TARGET_DIR/skills" "$GRAVITAS_TARGET_DIR/agents"
  cp "$GRAVITAS_SRC_DIR/LICENSE" "$GRAVITAS_TARGET_DIR/LICENSE"
  cp "$GRAVITAS_SRC_DIR/README.md" "$GRAVITAS_TARGET_DIR/README.md"
  cp -R "$GRAVITAS_SRC_DIR/skills/gravitas" "$GRAVITAS_TARGET_DIR/skills/gravitas"
  cp -R "$GRAVITAS_SRC_DIR/skills/gravitas-highstakes" "$GRAVITAS_TARGET_DIR/skills/gravitas-highstakes"
  cp -R "$GRAVITAS_SRC_DIR/schemas" "$GRAVITAS_TARGET_DIR/schemas"
  cp -R "$GRAVITAS_SRC_DIR/templates" "$GRAVITAS_TARGET_DIR/templates"
  cp -R "$GRAVITAS_SRC_DIR/plugins/gravitas-antigravity/rules" "$GRAVITAS_TARGET_DIR/rules"
  cp "$GRAVITAS_SRC_DIR/plugins/gravitas-antigravity/agents/investigator.md" "$GRAVITAS_TARGET_DIR/agents/investigator.md"
  cp "$GRAVITAS_SRC_DIR/plugins/gravitas-antigravity/agents/verifier.md" "$GRAVITAS_TARGET_DIR/agents/verifier.md"
  cp "$GRAVITAS_SRC_DIR/plugins/gravitas-antigravity/agents/impact-auditor.md" "$GRAVITAS_TARGET_DIR/agents/impact-auditor.md"
  cp "$GRAVITAS_SRC_DIR/adapters/opencode/agents/test-adversary.md" "$GRAVITAS_TARGET_DIR/agents/test-adversary.md"
  cat > "$GRAVITAS_TARGET_DIR/UPSTREAM_VERSION.json" <<EOF
{
  "repository": "https://github.com/udaysharmadev/Gravitas",
  "version": "4.0.0",
  "commit": "$GRAVITAS_SHA",
  "license": "MIT",
  "status": "Research Preview"
}
EOF
fi

echo "Bootstrap complete:"
echo "  ECC version:      $(tr -d '[:space:]' < "$ECC_DIR/VERSION") ($ECC_SHA)"
echo "  EGM version:      0.1.1 ($EGM_SHA)"
echo "  Gravitas version: 4.0.0 ($GRAVITAS_SHA)"

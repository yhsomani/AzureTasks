#!/usr/bin/env node
if (!process.env.CLAUDECODE && !process.env.ECC_FORCE_HOOKS) process.exit(0);
const path = require("path");
const root = path.resolve(__dirname, "../..");
process.env.PATH = "/opt/homebrew/bin:/usr/local/bin:" + (process.env.PATH || "");
process.env.CLAUDE_PLUGIN_ROOT = root;
const bootstrap = path.join(root, "scripts/hooks/plugin-hook-bootstrap.js");
process.argv.splice(1, 1, bootstrap, "node");
require(bootstrap);

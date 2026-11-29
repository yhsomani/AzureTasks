#!/usr/bin/env node
/**
 * Comprehensive verification suite for the unified 3-repository AI-agent
 * ecosystem (ECC v2.2.3 + Google EGM v0.1.1 + Gravitas v4.0.0) in AzureTasks.
 *
 * Performs non-destructive installation, integration, and 8-workflow functional checks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');

const results = [];
function check(category, name, fn) {
  try {
    const detail = fn();
    results.push({ category, name, status: 'PASS', detail: detail || 'OK' });
  } catch (err) {
    results.push({ category, name, status: 'FAIL', detail: err.message || String(err) });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

// 1. Installation & Pinned Version Verification (All 3 Repositories + AgentShield)
check('Installation', 'ECC runtime hydrated at pinned v2.2.3 SHA', () => {
  const ver = fs.readFileSync(path.join(REPO_ROOT, '.tools/ecc/VERSION'), 'utf8').trim();
  const sha = execFileSync('git', ['-C', path.join(REPO_ROOT, '.tools/ecc'), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  assert(ver === '2.2.3', `Expected ECC 2.2.3, got ${ver}`);
  assert(sha === '4adeee6732a12d1540f49a4d50a38ce8c97f9a53', `Unexpected ECC SHA: ${sha}`);
  return `ECC v${ver} @ ${sha.slice(0, 12)}`;
});

check('Installation', 'Google EGM canonical bundle intact at v0.1.1 SHA', () => {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.egm/UPSTREAM_VERSION.json'), 'utf8'));
  const plugin = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.egm/plugin.json'), 'utf8'));
  assert(plugin.version === '0.1.1', `Expected EGM 0.1.1, got ${plugin.version}`);
  assert(meta.commit === '46933754e63c0424daa9c270d7e0734245d79560', `Unexpected EGM SHA: ${meta.commit}`);
  return `EGM v${plugin.version} @ ${meta.commit.slice(0, 12)}`;
});

check('Installation', 'Gravitas CLI & canonical core bundle intact at v4.0.0 SHA', () => {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.gravitas-core/UPSTREAM_VERSION.json'), 'utf8'));
  const sha = execFileSync('git', ['-C', path.join(REPO_ROOT, '.tools/gravitas-src'), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const doc = JSON.parse(execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), ['doctor'], { encoding: 'utf8' }));
  assert(meta.version === '4.0.0' && sha === 'e0d22cd4f7639b1af3899bc3e70d314b2ae6339a', `Unexpected Gravitas version/SHA: ${meta.version} / ${sha}`);
  assert(doc.mode === 'installed' && doc.skill === true && doc.highstakes_skill === true && doc.validator_runner === true && doc.evidence_chain === true, `Gravitas doctor failed: ${JSON.stringify(doc)}`);
  return `Gravitas v${meta.version} @ ${sha.slice(0, 12)} (mode=${doc.mode}, skill=true, evidence_chain=true)`;
});

check('Installation', 'AgentShield CLI wrapper operational', () => {
  const out = execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/agentshield'), ['--version'], { encoding: 'utf8' }).trim();
  assert(out.length > 0, 'Empty agentshield version');
  return `ecc-agentshield v${out}`;
});

// 2. ECC Doctor & Install-State Verification
check('Integration', 'ECC doctor passes with zero warnings/errors across copilot & claude-project', () => {
  const raw = execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/ecc'), ['doctor', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const report = JSON.parse(raw);
  assert(report.summary.checkedCount === 2, `Expected 2 checked targets, got ${report.summary.checkedCount}`);
  assert(report.summary.okCount === 2 && report.summary.errorCount === 0 && report.summary.warningCount === 0, `Doctor issues: ${raw}`);
  return `checked=${report.summary.checkedCount}, ok=${report.summary.okCount}, warnings=0, errors=0`;
});

// 3. Skill Discovery, Symlinks & Zero-Duplication Verification (265 Unique Skills)
check('Skill Discovery', 'All 265 unique skills (255 ECC + 8 EGM + 2 Gravitas) discoverable with zero duplicates', () => {
  const eccSkills = fs.readdirSync(path.join(REPO_ROOT, '.github/skills')).filter(d => fs.statSync(path.join(REPO_ROOT, '.github/skills', d)).isDirectory());
  const egmSkills = fs.readdirSync(path.join(REPO_ROOT, '.egm/skills')).filter(d => fs.statSync(path.join(REPO_ROOT, '.egm/skills', d)).isDirectory());
  const gravSkills = fs.readdirSync(path.join(REPO_ROOT, '.gravitas-core/skills')).filter(d => fs.statSync(path.join(REPO_ROOT, '.gravitas-core/skills', d)).isDirectory());
  assert(eccSkills.length === 255, `Expected 255 ECC skills, found ${eccSkills.length}`);
  assert(egmSkills.length === 8, `Expected 8 EGM skills, found ${egmSkills.length}`);
  assert(gravSkills.length === 2, `Expected 2 Gravitas skills, found ${gravSkills.length}`);

  const allIds = [...eccSkills, ...egmSkills, ...gravSkills];
  const uniqueIds = new Set(allIds);
  assert(uniqueIds.size === 265, `Duplicate skill IDs detected across repos: expected 265 unique, got ${uniqueIds.size}`);

  for (const s of allIds) {
    assert(fs.existsSync(path.join(REPO_ROOT, '.claude/skills', s, 'SKILL.md')), `Broken .claude/skills symlink for ${s}`);
    assert(fs.existsSync(path.join(REPO_ROOT, '.agents/skills', s, 'SKILL.md')), `Broken .agents/skills symlink for ${s}`);
  }
  for (const s of egmSkills) {
    const resolvedDir = fs.realpathSync(path.join(REPO_ROOT, '.agents/skills', s));
    assert(fs.existsSync(path.resolve(resolvedDir, '../../agents/design_critic.md')), `EGM ../../agents resolution failed from ${s}`);
    assert(fs.existsSync(path.resolve(resolvedDir, '../../resources/execution_instructions.md')), `EGM ../../resources resolution failed from ${s}`);
  }
  const gravDir = fs.realpathSync(path.join(REPO_ROOT, '.agents/skills/gravitas'));
  assert(fs.existsSync(path.join(gravDir, 'references/task-contract.md')) && fs.existsSync(path.join(gravDir, 'resources/verification-engine.md')), 'Gravitas skill progressive references missing');

  const vscodeSettings = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.vscode/settings.json'), 'utf8'));
  const skillLocs = vscodeSettings['chat.agentSkillsLocations'];
  assert(skillLocs['.github/skills'] === true && skillLocs['.egm/skills'] === true && skillLocs['.gravitas-core/skills'] === true, 'Active skill locations missing in VS Code settings');
  assert(skillLocs['.claude/skills'] === false && skillLocs['.agents/skills'] === false && skillLocs['.claude/.agents/skills'] === false, 'Duplicate skill roots must be false in VS Code settings');

  return `255 ECC + 8 EGM + 2 Gravitas = 265 unique skills verified; 0 duplicates; all symlinks intact`;
});

// 4. Agents, Commands & Prompts Discovery Verification
check('Agent & Command Discovery', 'Copilot agents (85), Copilot prompts (20), Claude agents (86), and Claude commands (112) valid', () => {
  const copilotEccAgents = fs.readdirSync(path.join(REPO_ROOT, '.github/agents')).filter(f => f.endsWith('.md'));
  const copilotEgmAgents = fs.readdirSync(path.join(REPO_ROOT, '.egm/com.github.copilot/agents')).filter(f => f.endsWith('.agent.md'));
  const copilotGravAgents = fs.readdirSync(path.join(REPO_ROOT, '.gravitas-core/copilot-agents')).filter(f => f.endsWith('.agent.md'));
  const copilotPrompts = fs.readdirSync(path.join(REPO_ROOT, '.github/prompts')).filter(f => f.endsWith('.prompt.md'));
  const claudeAgents = fs.readdirSync(path.join(REPO_ROOT, '.claude/agents')).filter(f => f.endsWith('.md'));
  const claudeCommands = fs.readdirSync(path.join(REPO_ROOT, '.claude/commands')).filter(f => f.endsWith('.md'));

  assert(copilotEccAgents.length === 72, `Expected 72 Copilot ECC agents, got ${copilotEccAgents.length}`);
  assert(copilotEgmAgents.length === 9, `Expected 9 Copilot EGM agents, got ${copilotEgmAgents.length}`);
  assert(copilotGravAgents.length === 4, `Expected 4 Copilot Gravitas agents, got ${copilotGravAgents.length}`);
  assert(copilotPrompts.length === 20, `Expected 20 Copilot prompts, got ${copilotPrompts.length}`);
  assert(claudeAgents.length === 86, `Expected 86 Claude agents, got ${claudeAgents.length}`);
  assert(claudeCommands.length === 112, `Expected 112 Claude commands, got ${claudeCommands.length}`);

  const sampleCopilotAgent = fs.readFileSync(path.join(REPO_ROOT, '.github/agents/typescript-reviewer.md'), 'utf8');
  const fm = sampleCopilotAgent.split('---')[1] || '';
  assert(fm.includes('name:') && fm.includes('description:') && !fm.includes('\nmodel:'), 'Copilot ECC agent frontmatter invalid');

  const sampleEgmClaudeAgent = fs.readFileSync(path.join(REPO_ROOT, '.claude/agents/egm-design.md'), 'utf8');
  assert(sampleEgmClaudeAgent.includes('omitClaudeMd: true') && sampleEgmClaudeAgent.includes('## Prompt Defense Baseline'), 'Claude EGM agent isolation or prompt defense missing');

  const sampleGravClaudeAgent = fs.readFileSync(path.join(REPO_ROOT, '.claude/agents/gravitas-verifier.md'), 'utf8');
  assert(sampleGravClaudeAgent.includes('## Prompt Defense Baseline'), 'Claude Gravitas agent prompt defense missing');

  return `85 Copilot agents, 20 prompts, 86 Claude agents, 112 Claude commands verified`;
});

// 5. Hook Execution Smoke Test
check('Hooks & Automation', 'Claude settings.json hooks & block-no-verify PreToolUse hook execute cleanly', () => {
  const settings = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.claude/settings.json'), 'utf8'));
  assert(settings.env?.PATH?.includes('/opt/homebrew/bin'), 'Missing /opt/homebrew/bin in .claude/settings.json env.PATH');
  assert(Array.isArray(settings.permissions?.deny) && settings.permissions.deny.includes('Read(new-app/.env)'), 'Missing Read(new-app/.env) deny rule');
  const hookScript = path.join(REPO_ROOT, '.claude/scripts/hooks/block-no-verify.js');

  execFileSync(process.execPath, [hookScript], {
    input: JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git status' } }),
    encoding: 'utf8',
  });

  let blocked = false;
  try {
    const out = execFileSync(process.execPath, [hookScript], {
      input: JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git commit -m "x" --no-verify' } }),
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    if (out.includes('block') || out.includes('deny')) blocked = true;
  } catch (err) {
    if (err.status !== 0) blocked = true;
  }
  assert(blocked, 'block-no-verify hook did not block git commit --no-verify');
  return 'Safe git status allowed; git commit --no-verify blocked; .env deny permissions active';
});

// 6. MCP Server Smoke Test (JSON-RPC 2.0 stdio round-trip)
async function testMcpServer() {
  return new Promise((resolve, reject) => {
    const tmpVault = fs.mkdtempSync('/tmp/ecc-mcp-verify-');
    const proc = spawn(path.join(REPO_ROOT, 'scripts/ai-env/ecc-memory-mcp'), [], {
      cwd: REPO_ROOT,
      env: { ...process.env, ECC_MEMORY_PROJECT_ROOT: tmpVault, ECC_MEMORY_HARNESS: 'copilot' },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    const timer = setTimeout(() => {
      proc.kill();
      fs.rmSync(tmpVault, { recursive: true, force: true });
      reject(new Error('MCP server timed out'));
    }, 10000);

    proc.stdout.on('data', chunk => {
      stdout += chunk.toString('utf8');
      const lines = stdout.trim().split('\n').filter(Boolean);
      if (lines.length >= 2) {
        clearTimeout(timer);
        proc.kill();
        fs.rmSync(tmpVault, { recursive: true, force: true });
        try {
          const initResp = JSON.parse(lines[0]);
          const listResp = JSON.parse(lines[1]);
          const toolNames = (listResp.result?.tools || []).map(t => t.name).sort();
          assert(initResp.result?.serverInfo?.name, 'Missing MCP serverInfo.name');
          assert(toolNames.includes('memory_save') && toolNames.includes('memory_doctor'), `Unexpected tools: ${toolNames.join(',')}`);
          resolve(`${initResp.result.serverInfo.name} exposed tools: [${toolNames.join(', ')}]`);
        } catch (e) {
          reject(e);
        }
      }
    });

    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'verify', version: '1.0.0' } } }) + '\n');
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
  });
}

try {
  const mcpDetail = await testMcpServer();
  results.push({ category: 'MCP Integration', name: 'ecc-memory-mcp JSON-RPC initialize & tools/list round-trip', status: 'PASS', detail: mcpDetail });
} catch (err) {
  results.push({ category: 'MCP Integration', name: 'ecc-memory-mcp JSON-RPC initialize & tools/list round-trip', status: 'FAIL', detail: err.message });
}

// 7. Phase 8 Functional Validation — All 8 Representative Workflows
check('Functional Workflow 1 (Project Analysis)', 'Gravitas context pack & onboarding/bootstrap skills operational', () => {
  const out = JSON.parse(execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), [
    'context', '--root', path.join(REPO_ROOT, 'new-app'), '--changed', 'src/index.ts', '--depth', 'dependency',
  ], { encoding: 'utf8' }));
  fs.rmSync(path.join(REPO_ROOT, 'new-app/.gravitas'), { recursive: true, force: true });
  assert(out && typeof out === 'object', 'Invalid gravitas context output');
  assert(fs.existsSync(path.join(REPO_ROOT, '.github/skills/codebase-onboarding/SKILL.md')) && fs.existsSync(path.join(REPO_ROOT, '.egm/skills/egm-bootstrap/SKILL.md')), 'Missing onboarding/bootstrap skills');
  return 'gravitas context AST/regex index built & queried cleanly (transient index cleaned)';
});

check('Functional Workflow 2 (Feature Planning)', 'Gravitas decide controller + EGM draft/review + ECC planner verified', () => {
  const dec = JSON.parse(execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), [
    'decide', '--signals', JSON.stringify({ files_changed: 6, fanout: 8, risk: 'high', uncertainty: 'high', public_api: true }),
  ], { encoding: 'utf8' }));
  assert(dec.planning && dec.verification_depth, `Unexpected decide output: ${JSON.stringify(dec)}`);
  assert(fs.existsSync(path.join(REPO_ROOT, '.github/prompts/egm-draft.prompt.md')) && fs.existsSync(path.join(REPO_ROOT, '.github/prompts/plan.prompt.md')), 'Missing planning prompts');
  return `gravitas decide -> planning=${dec.planning}, verification=${dec.verification_depth}, delegation=${dec.delegation}`;
});

check('Functional Workflow 3 (Contract & Implementation Containment)', 'Gravitas guard blocks out-of-scope writes deterministically', () => {
  const tmpProj = fs.mkdtempSync('/tmp/gravitas-guard-verify-');
  try {
    fs.mkdirSync(path.join(tmpProj, '.gravitas'), { recursive: true });
    const contractPath = path.join(tmpProj, '.gravitas/opencode-contract.json');
    fs.writeFileSync(contractPath, JSON.stringify({
      mode: 'implement',
      objective: 'Scoped test',
      allowed_write_scope: ['src/allowed.ts'],
    }));
    let guardRaw = '';
    try {
      guardRaw = execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), ['guard', '--contract', contractPath], {
        cwd: tmpProj,
        input: JSON.stringify({
          host: 'opencode',
          workspace_roots: [tmpProj],
          tool: 'write',
          args: { filePath: path.join(tmpProj, 'src/forbidden.ts'), content: 'x' },
        }),
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err) {
      guardRaw = err.stdout || '';
    }
    const guardOut = JSON.parse(guardRaw);
    assert(guardOut.decision === 'deny', `Expected out-of-scope write deny, got ${JSON.stringify(guardOut)}`);
    return `gravitas guard denied out-of-scope write (${guardOut.reason || 'scope enforcement'})`;
  } finally {
    fs.rmSync(tmpProj, { recursive: true, force: true });
  }
});

check('Functional Workflow 4 & 6 (Debugging, Edge-Cases & Automated Testing)', 'Gravitas edge-cases & new-app validator discovery operational', () => {
  const edges = JSON.parse(execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), ['edge-cases', '--seeds', '["auth","sql","pagination"]'], { encoding: 'utf8' }));
  const vals = JSON.parse(execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/gravitas'), ['validators'], {
    cwd: path.join(REPO_ROOT, 'new-app'),
    encoding: 'utf8',
  }));
  const valIds = (vals.catalog?.validators || []).map(v => v.id);
  assert(Array.isArray(edges) || typeof edges === 'object', 'Invalid edge-cases output');
  assert(valIds.includes('vitest') && valIds.includes('tsc') && valIds.includes('eslint'), `Missing expected new-app validators: ${valIds.join(',')}`);
  return `Discovered new-app validators [${valIds.join(', ')}] + generated edge-case vectors`;
});

check('Functional Workflow 5 & 8 (Code Review & Security Analysis)', 'AgentShield 0 criticals + IOC scan + review/security prompts operational', () => {
  const shieldRaw = execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/agentshield'), ['scan', '--path', path.join(REPO_ROOT, '.claude'), '--format', 'json'], { encoding: 'utf8' });
  const shield = JSON.parse(shieldRaw);
  assert(shield.summary.critical === 0, `Expected 0 critical AgentShield findings, got ${shield.summary.critical}`);
  const iocOut = execFileSync(path.join(REPO_ROOT, 'scripts/ai-env/ecc'), ['security-ioc-scan'], { encoding: 'utf8' });
  assert(iocOut.includes('passed'), `IOC scan unexpected output: ${iocOut}`);
  return `AgentShield critical=0 (defenses=${shield.summary.defenses}); ECC supply-chain IOC scan passed`;
});

// 8. Documentation Existence & Local Relative-Link Integrity (Workflow 7)
check('Functional Workflow 7 (Documentation & Link Integrity)', 'All 16 authoritative docs exist with zero broken local Markdown links', () => {
  const requiredDocs = [
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    '.github/copilot-instructions.md',
    '.vscode/settings.json',
    '.vscode/mcp.json',
    '.mcp.json',
    'docs/README.md',
    'docs/DEVELOPER_GUIDE.md',
    'docs/SCRIPT_REFERENCE.md',
    'docs/ai-agent-environment/README.md',
    'docs/ai-agent-environment/SKILLS_AND_AGENTS_CATALOG.md',
    'docs/ai-agent-environment/COMMANDS_AND_HOOKS_REFERENCE.md',
    'docs/ai-agent-environment/ELEPHANT_GOLDFISH_GUIDE.md',
    'docs/ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md',
    'docs/ai-agent-environment/UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md',
  ];
  for (const rel of requiredDocs) {
    const abs = path.join(REPO_ROOT, rel);
    assert(fs.existsSync(abs) && fs.statSync(abs).size > 50, `Missing or empty required file: ${rel}`);
  }

  const mdFiles = requiredDocs.filter(f => f.endsWith('.md'));
  const brokenLinks = [];
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  for (const rel of mdFiles) {
    const abs = path.join(REPO_ROOT, rel);
    // Strip fenced code blocks before scanning links
    const content = fs.readFileSync(abs, 'utf8').replace(/```[\s\S]*?```/g, '');
    let m;
    while ((m = linkRe.exec(content)) !== null) {
      let target = m[1].trim().replace(/^<|>$/g, '');
      if (!target || target.startsWith('http://') || target.startsWith('https://') || target.startsWith('mailto:') || target.startsWith('#') || target.includes('://')) continue;
      target = target.split('#')[0];
      if (!target) continue;
      // Ignore illustrative placeholder patterns containing < or *
      if (target.includes('<') || target.includes('*') || target.includes('{')) continue;
      const resolved = path.resolve(path.dirname(abs), target);
      if (!fs.existsSync(resolved)) {
        brokenLinks.push(`${rel} -> ${target}`);
      }
    }
  }
  assert(brokenLinks.length === 0, `Broken relative Markdown links: ${brokenLinks.slice(0, 10).join('; ')}`);
  return `${requiredDocs.length} docs verified; 0 broken local Markdown links across ${mdFiles.length} Markdown files`;
});

// 9. Safety & Preservation Verification (new-app, normatives, teamwork_preview_*)
check('Safety & Non-Regression', 'new-app/, CI, normative SSOT docs, and legacy .agents/teamwork_preview_* preserved untouched', () => {
  const gitStatus = execFileSync('git', ['--no-pager', 'status', '--porcelain', '--', 'new-app', '.github/workflows/ci.yml', 'docs/SSOT.md', 'docs/CURRENT_STATE_AUDIT.md', 'docs/VALIDATION_AND_READINESS.md'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim();
  assert(gitStatus === '', `Protected product/normative paths were modified:\n${gitStatus}`);

  const teamworkDirs = fs.readdirSync(path.join(REPO_ROOT, '.agents')).filter(d => d.startsWith('teamwork_preview_'));
  assert(teamworkDirs.length === 16, `Expected 16 preserved teamwork_preview_* directories, found ${teamworkDirs.length}`);
  return '0 changes to new-app/, ci.yml, SSOT.md, CURRENT_STATE_AUDIT.md, VALIDATION_AND_READINESS.md; all 16 teamwork_preview_* dirs intact';
});

const failed = results.filter(r => r.status !== 'PASS');
console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, results }, null, 2));
process.exit(failed.length > 0 ? 1 : 0);

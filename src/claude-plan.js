'use strict';
// Which Claude plan this machine's Claude Code is signed in with.
//
// Claude Code caches the account profile in ~/.claude.json (oauthAccount):
// planDisplayName ("Pro", "Max", "Ultra"…), organizationType and the rate-limit
// tier. It's a plain local file — no credential read, no network — so it fits
// the statusLine source's ToS-clean rule. We read ONLY the plan fields; the
// e-mail, names and ids in the same object are never touched or kept.
//
// What the plan changes in the app:
//   - the plan name shows next to the wordmark;
//   - the estimated Fable cap only exists on Max and Ultra (Fable may use up to
//     half of the weekly limit there); other known plans don't get the row.
// The 5-hour row is NOT driven from here: it follows the data itself (Ultra
// verified accounts simply stop receiving it).

const fs = require('fs');
const path = require('path');
const os = require('os');
const { configDir } = require('./claude-paths');

// With CLAUDE_CONFIG_DIR set, Claude Code keeps .claude.json inside that dir.
function candidates() {
  const out = [];
  if (process.env.CLAUDE_CONFIG_DIR) out.push(path.join(configDir(), '.claude.json'));
  out.push(path.join(os.homedir(), '.claude.json'));
  return out;
}

// 'pro' | 'max' | 'ultra' | 'team' | 'enterprise' | 'free' | null (unknown)
function planKey(name, orgType, tier) {
  const s = [name, orgType, tier].filter(Boolean).join(' ').toLowerCase();
  if (!s) return null;
  if (/\bultra\b|max_20x/.test(s)) return 'ultra';
  if (/\bmax\b|claude_max|max_5x/.test(s)) return 'max';
  if (/\bpro\b|claude_pro/.test(s)) return 'pro';
  if (/enterprise/.test(s)) return 'enterprise';
  if (/team/.test(s)) return 'team';
  if (/\bfree\b/.test(s)) return 'free';
  return null;
}

// { key, name } or null when nothing readable says which plan this is.
function readPlan() {
  for (const fp of candidates()) {
    let o;
    try { o = (JSON.parse(fs.readFileSync(fp, 'utf8')) || {}).oauthAccount; } catch (_) { continue; }
    if (!o || typeof o !== 'object') continue;
    const name = typeof o.planDisplayName === 'string' ? o.planDisplayName.trim() : '';
    const key = planKey(name, o.organizationType, o.organizationRateLimitTier);
    if (!key && !name) continue;
    return { key, name: name || (key ? key[0].toUpperCase() + key.slice(1) : '') };
  }
  return null;
}

// Does the "Fable may use up to half of the week" rule apply? Unknown plan:
// yes (don't hide a real figure because the profile file is missing).
function hasFableCap(plan) {
  return !plan || !plan.key || plan.key === 'max' || plan.key === 'ultra';
}

module.exports = { readPlan, planKey, hasFableCap };

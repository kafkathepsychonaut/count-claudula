'use strict';
// Single source of truth for where Claude Code keeps its files. Every module that
// needs one of these paths gets it here, so they can't disagree.
//
// Resolution order:
//   1. CLAUDE_CONFIG_DIR from our own environment
//   2. CLAUDE_CONFIG_DIR recovered from the user's login shell (see shell-env.js —
//      a GUI launch doesn't inherit shell exports)
//   3. ~/.claude
// Steps 1 and 2 are the same lookup: hydrateEnv() folds the shell's value into
// process.env, so everything downstream reads one variable.

const os = require('os');
const path = require('path');
const { hydrateEnv } = require('./shell-env');

function configDir() {
  hydrateEnv(); // memoized; a no-op on Windows and after the first call
  return process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
}

function credPath()     { return path.join(configDir(), '.credentials.json'); }
function projectsDir()  { return path.join(configDir(), 'projects'); }
function settingsPath() { return path.join(configDir(), 'settings.json'); }

module.exports = { configDir, credPath, projectsDir, settingsPath };

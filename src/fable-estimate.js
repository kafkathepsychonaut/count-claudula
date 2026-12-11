'use strict';
// ESTIMATED Fable weekly cap, for the statusLine source.
//
// Max and Ultra let Fable use at most HALF of the weekly limit; past that the
// account moves to usage credits or another model. The real figure exists only
// on the Anthropic endpoint (`limits[]`, "Fable · week"): Claude Code's
// statusLine payload forwards five_hour and seven_day and nothing per-model
// (checked against 100+ captures on 2.1.341, Dec 2026; an open feature request
// asks Anthropic to forward it). So on the ToS-clean source we derive it:
//
//   fable share of the week = Fable's weighted cost / everyone's weighted cost
//   fable % of its cap      = seven_day% × share / 50%
//
// Costs come from the local JSONL (same per-model API prices as the cost pane),
// restricted to the current weekly window (resets_at − 7 days → now).
//
// FABLE_WEIGHT: Fable spends the weekly allowance faster than its API price
// says. 2.4 was fitted on real readings of one Ultra account in Dec 2026 and
// checked against a reading left out of the fit; with plain API prices
// (weight 1) those readings contradict each other.
//
// Known blind spots, which is why the UI always prefixes "~": usage on
// claude.ai web/desktop or on another machine never reaches this JSONL, and
// the weight is fitted on one account. Anything the endpoint reports wins.

const FABLE_WEIGHT = 2.4;
const FABLE_CAP_SHARE = 0.5; // Fable may use up to 50% of the weekly limit
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// costs: { fable: $, total: $ } over the current weekly window.
// Returns the Fable share of the weekly usage (0..1), or null when there was no
// Fable use at all in the window (then there is nothing to show).
function fableShare(costs) {
  if (!costs) return null;
  const f = Number(costs.fable) || 0;
  const total = Number(costs.total) || 0;
  if (!(f > 0) || !(total >= f)) return null;
  const wf = f * FABLE_WEIGHT;
  return wf / ((total - f) + wf);
}

// Percent of the Fable cap used, rounded, or null.
function fablePercent(sevenDayPct, share) {
  if (typeof sevenDayPct !== 'number' || !Number.isFinite(sevenDayPct)) return null;
  if (typeof share !== 'number' || !(share > 0)) return null;
  return Math.round((sevenDayPct * share) / FABLE_CAP_SHARE);
}

// Start of the weekly window that ends at resetsAt (ISO string or epoch secs).
function windowStartMs(resetsAt) {
  const t = typeof resetsAt === 'number' ? resetsAt * 1000 : Date.parse(resetsAt);
  return Number.isFinite(t) ? t - WEEK_MS : null;
}

module.exports = { fableShare, fablePercent, windowStartMs, FABLE_WEIGHT, FABLE_CAP_SHARE };

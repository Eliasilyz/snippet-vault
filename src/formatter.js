'use strict';

/**
 * Formats an ISO date string into a human-readable short date.
 *
 * @param {string} isoString - An ISO 8601 date string (e.g. "2024-01-15T10:30:00.000Z").
 * @returns {string} A formatted date string like "2024-01-15".
 */
function formatDate(isoString) {
  if (!isoString) {return 'unknown';}
  try {
    return new Date(isoString).toISOString().slice(0, 10);
  } catch {
    return 'invalid date';
  }
}

/**
 * Truncates a string to a maximum length, appending "…" if truncated.
 *
 * @param {string} str - The input string.
 * @param {number} [maxLength=60] - Maximum character length before truncation.
 * @returns {string} The (possibly truncated) string.
 */
function truncate(str, maxLength = 60) {
  if (!str) {return '';}
  if (str.length <= maxLength) {return str;}
  return str.slice(0, maxLength - 1) + '…';
}

// Each row contains the edit distances from a prefix of a to every prefix of b.
function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(
        previous[j] + 1,
        row[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = row;
  }
  return previous[b.length];
}

/**
 * Suggest the first closest stored name within three edits of a failed lookup.
 * @param {string} name - Name supplied on the command line.
 * @param {{name: string}[]} snippets - Available snippets in vault order.
 * @returns {string|null} The stored spelling, or null if no name is close.
 */
function suggestName(name, snippets) {
  const query = name.toLowerCase();
  let best = null;
  let limit = 3;
  for (const snippet of snippets) {
    const candidate = snippet.name.toLowerCase();
    if (Math.abs(query.length - candidate.length) > limit) {continue;}
    const distance = editDistance(query, candidate);
    if (distance <= limit) {
      best = snippet.name;
      limit = distance - 1;
    }
  }
  return best;
}

/**
 * Format a missing snippet error without acting on the suggested name.
 * @param {string} name - Requested snippet.
 * @param {{name: string}[]} snippets - Available snippets.
 * @returns {string} Error and recovery instructions for stderr.
 */
function formatMissingSnippet(name, snippets) {
  const suggestion = suggestName(name, snippets);
  const lines = [`Error: No snippet found with the name "${name}".`];
  if (suggestion) {
    lines.push(`Did you mean: "${suggestion}"?`);
  }
  lines.push('Use `snippet list` to see all available snippets.');
  return lines.join('\n');
}

module.exports = { formatDate, truncate, suggestName, formatMissingSnippet };

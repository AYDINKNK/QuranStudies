/**
 * OCR Text Cleaning Utility
 *
 * Reusable text cleaning function for OCR-sourced religious/academic texts.
 * Originally developed for Clear Quran translation (archive.org DJVU → JSON).
 *
 * Usage:
 *   const { cleanOCRText, analyzeArtifacts } = require('./clean-ocr-text');
 *   const cleaned = cleanOCRText(rawText);
 *   const report = analyzeArtifacts(jsonData); // bulk analysis
 */

// ─── Common OCR Artifact Patterns ───────────────────────────────────────────
// These patterns emerge from DJVU/PDF OCR processing, especially from
// archive.org scans. Footnote markers, special characters, and symbol
// misreadings are the most common issues.

const ARTIFACT_PATTERNS = [
  // 1. Footnote markers: apostrophe/quote + digits + delimiter (! / ])
  //    Handles ASCII quotes, smart quotes (U+2018/2019/201C), comma
  //    Optional leading special char, optional trailing special chars
  {
    name: 'footnote-marker',
    regex: /[',\u2018\u2019\u201C,][?*#@%=&~^_/\\\u00A3\u00A9\u00AE\u00B0\u2122]?[0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9]*[0-9]+[\u00AE\u00B0\u00A9\u2122]*[!/\]]/g,
    replacement: ''
  },
  // 2. Footnote with em-dash: '4/—a → —a
  {
    name: 'footnote-emdash',
    regex: /[',\u2018\u2019][0-9]+\/(?=\u2014)/g,
    replacement: ''
  },
  // 3. Currency symbol artifacts: £!, °£!, etc.
  {
    name: 'currency-artifact',
    regex: /[\u00B0\u00AE\u00A9\u2122]*\u00A3[\u00B0\u00AE\u00A9\u2122]*[0-9]*!/g,
    replacement: ''
  },
  // 4. Pipe-delimited markers: |®!, |222!, |22], |282]
  {
    name: 'pipe-marker',
    regex: /\|[0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9#%=@&*~/]+[!\]]/g,
    replacement: ''
  },
  // 5. Exclamation-delimited markers: !Z®!, !*2!, !=2!, !stuff]
  {
    name: 'excl-marker',
    regex: /![0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9#%=@&*~/]+[!\]]/g,
    replacement: ''
  },
  // 6. Garbled words: digits fused into words (youll228], Hel4230])
  {
    name: 'garbled-word',
    regex: /(?<=[a-z])\d+\]/g,
    replacement: ''
  },
  // 7. Standalone footnote refs: digits + ] after punctuation
  {
    name: 'standalone-footnote',
    regex: /(?<=[\s.,;:!?\u201D"/])\d+\]/g,
    replacement: ''
  },
  // 8. Double/triple exclamation marks
  {
    name: 'multi-excl',
    regex: /!{2,}/g,
    replacement: ''
  },
  // 9. Pipe misread as capital I (OCR artifact)
  {
    name: 'pipe-as-I',
    regex: /\| (?=[a-z])/g,
    replacement: 'I '
  },
  // 10. Specific garbled separator pattern
  {
    name: 'garbled-separator',
    regex: /1\u00B099/g,
    replacement: ''
  },
  // 11. Underscore artifacts: _scolding, __and
  {
    name: 'underscore',
    regex: /_+(?=[a-z\s])/g,
    replacement: ''
  },
  // 12. Curly braces and contents: {222, Lawy{ul
  {
    name: 'curly-brace',
    regex: /\{[^}]*\}|\{|\}/g,
    replacement: ''
  },
  // 13. Guillemets and section sign: « » §
  {
    name: 'guillemet-section',
    regex: /[\u00AB\u00BB\u00A7]/g,
    replacement: ''
  },
  // 14. Dollar + digit
  {
    name: 'dollar-digit',
    regex: /\$(?=\d)/g,
    replacement: ''
  },
  // 15. Slash-tilde patterns: /~-)
  {
    name: 'slash-tilde',
    regex: /\/~[-0-9)]*/g,
    replacement: ''
  },
  // 16. Orphaned asterisks after words: easily* → easily
  {
    name: 'orphaned-asterisk',
    regex: /(?<=[a-zA-Z])\*(?=[\s,.])/g,
    replacement: ''
  },
  // 17. Isolated OCR artifact characters: ® ™ ° © £
  {
    name: 'isolated-special',
    regex: /[\u00AE\u2122\u00B0\u00A9\u00A3]/g,
    replacement: ''
  },
  // 18. Collapse whitespace
  {
    name: 'whitespace',
    regex: /\s+/g,
    replacement: ' '
  },
];

/**
 * Clean OCR text by removing all known artifact patterns.
 * @param {string} text - Raw OCR text
 * @param {Object} [options] - Optional configuration
 * @param {string[]} [options.skip] - Pattern names to skip
 * @param {Array} [options.extra] - Additional {regex, replacement} pairs
 * @returns {string} Cleaned text
 */
function cleanOCRText(text, options = {}) {
  if (!text) return "";

  const { skip = [], extra = [] } = options;

  let result = text;

  for (const pattern of ARTIFACT_PATTERNS) {
    if (skip.includes(pattern.name)) continue;
    result = result.replace(pattern.regex, pattern.replacement);
  }

  // Apply any extra custom patterns
  for (const { regex, replacement } of extra) {
    result = result.replace(regex, replacement || '');
  }

  return result.trim();
}

/**
 * Analyze a dataset for OCR artifacts. Returns a report with counts per pattern.
 * @param {Object} data - JSON data: { "groupId": { "itemId": "text" } }
 * @returns {Object} Analysis report
 */
function analyzeArtifacts(data) {
  const report = {
    totalItems: 0,
    affectedItems: 0,
    patternCounts: {},
    samples: {},
  };

  // Detection patterns (broader than cleaning patterns)
  const detectors = [
    { name: 'footnote-marker', regex: /[\u2018\u2019'"][0-9]+[!/\]]/ },
    { name: 'special-chars', regex: /[\u00AE\u00B0\u00A9\u2122\u00A3\u00A5\u00AB\u00BB\u00A7]/ },
    { name: 'excl-marker', regex: /![A-Z0-9=]+[!\]]/ },
    { name: 'garbled-word', regex: /[a-z]\d{2,}\]/ },
    { name: 'pipe-as-I', regex: /\| [a-z]/ },
    { name: 'double-excl', regex: /!!/ },
    { name: 'underscore', regex: /(?:^|\s)_[a-z]/ },
  ];

  for (const groupId of Object.keys(data)) {
    const group = data[groupId];
    for (const itemId of Object.keys(group)) {
      report.totalItems++;
      const text = group[itemId];
      let hasArtifact = false;

      for (const det of detectors) {
        if (det.regex.test(text)) {
          hasArtifact = true;
          report.patternCounts[det.name] = (report.patternCounts[det.name] || 0) + 1;
          if (!report.samples[det.name]) {
            report.samples[det.name] = [];
          }
          if (report.samples[det.name].length < 3) {
            const match = text.match(det.regex);
            report.samples[det.name].push({
              location: `${groupId}:${itemId}`,
              match: match[0],
              context: text.substring(Math.max(0, match.index - 20), match.index + 30)
            });
          }
        }
      }

      if (hasArtifact) report.affectedItems++;
    }
  }

  report.affectedPercent = ((report.affectedItems / report.totalItems) * 100).toFixed(1) + '%';
  return report;
}

/**
 * Verify cleaning quality - returns items that still have artifacts after cleaning.
 * @param {Object} data - JSON data: { "groupId": { "itemId": "text" } }
 * @returns {Array} List of items still containing artifacts
 */
function verifyClean(data) {
  const issues = [];
  const artifactCheck = /[\u00AE\u00B0\u00A9\u2122\u00A3\u00A5\u00AB\u00BB\u00A7]|[\u2018\u2019'][0-9]+[!/\]]|![0-9A-Z=]+[!\]]|[a-z]\d{2,}\]|!!|\| [a-z]/;

  for (const groupId of Object.keys(data)) {
    const group = data[groupId];
    for (const itemId of Object.keys(group)) {
      const cleaned = cleanOCRText(group[itemId]);
      if (artifactCheck.test(cleaned)) {
        const match = cleaned.match(artifactCheck);
        issues.push({
          location: `${groupId}:${itemId}`,
          artifact: match[0],
          context: cleaned.substring(Math.max(0, match.index - 20), match.index + 30)
        });
      }
    }
  }

  return issues;
}

module.exports = { cleanOCRText, analyzeArtifacts, verifyClean, ARTIFACT_PATTERNS };

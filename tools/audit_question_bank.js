const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const questionsPath = path.join(root, 'data', 'questions.js');
const source = fs.readFileSync(questionsPath, 'utf8')
  .replace('const QUESTION_BANK =', 'var QUESTION_BANK =')
  .replace('const UNREADABLE_QUESTIONS =', 'var UNREADABLE_QUESTIONS =')
  .replace('const EXCLUDED_QUESTIONS =', 'var EXCLUDED_QUESTIONS =')
  .replace('const REMOVED_QUESTIONS =', 'var REMOVED_QUESTIONS =');

const context = {};
vm.createContext(context);
vm.runInContext(source, context, { filename: questionsPath });

const bank = context.QUESTION_BANK || [];
const unreadable = context.UNREADABLE_QUESTIONS || [];
const excluded = context.EXCLUDED_QUESTIONS || [];
const removed = context.REMOVED_QUESTIONS || [];
const expectedPdf = 'Geography_All_Units_Best_Source_Checked_Final.pdf';
const includedUnits = new Set([1, 2, 3, 4, 5, 6, 7, 9, 10]);
const allowedVersions = new Set(['main', 'A', 'B', 'B-corrected']);
const unitPageRanges = {
  1: [4, 9],
  2: [11, 18],
  3: [20, 28],
  4: [30, 37],
  5: [39, 45],
  6: [47, 54],
  7: [56, 61],
  9: [65, 69],
  10: [71, 76]
};

const errors = [];
const warnings = [];
const byUnit = {};
const byType = {};
const mapSets = {};
const mediumLow = [];
const ids = new Set();

function issue(list, id, message) {
  list.push(`${id || '<unknown>'}: ${message}`);
}

function idLooksValid(q) {
  if (q.type === 'map_label') {
    return /^u\d+-(main|a|b|b-corrected)-map-[a-z0-9-]+-\d{3}$/.test(q.id);
  }
  return /^u\d+-(main|a|b|b-corrected)-q\d{3}$/.test(q.id);
}

for (const q of bank) {
  byUnit[q.unit] = (byUnit[q.unit] || 0) + 1;
  byType[q.type] = (byType[q.type] || 0) + 1;
  if (q.confidence && q.confidence !== 'high') mediumLow.push(q.id);

  if (!includedUnits.has(q.unit)) issue(errors, q.id, `unit ${q.unit} should not be in QUESTION_BANK`);
  if (ids.has(q.id)) issue(errors, q.id, 'duplicate id');
  ids.add(q.id);
  if (!idLooksValid(q)) issue(errors, q.id, 'id does not follow final sync format');

  if (q.sourcePdf !== expectedPdf) issue(errors, q.id, 'sourcePdf must be the final PDF');
  if (!Number.isInteger(q.sourcePage)) issue(errors, q.id, 'sourcePage must be an integer');
  if (!allowedVersions.has(q.testVersion)) issue(errors, q.id, `unexpected testVersion ${q.testVersion}`);
  if (!q.answerSource) issue(warnings, q.id, 'missing answerSource');

  const range = unitPageRanges[q.unit];
  if (range && (q.sourcePage < range[0] || q.sourcePage > range[1])) {
    issue(warnings, q.id, `sourcePage ${q.sourcePage} is outside expected Unit ${q.unit} range ${range[0]}-${range[1]}`);
  }

  if (!q.question || !q.answer) issue(errors, q.id, 'missing question or answer');

  if (q.type === 'multiple_choice') {
    if (!Array.isArray(q.choices) || !q.answerLetter) issue(errors, q.id, 'multiple_choice missing choices or answerLetter');
    const idx = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(q.answerLetter || '');
    if (idx < 0 || !q.choices || q.choices[idx] !== q.answer) issue(errors, q.id, 'answerLetter does not match answer');
  }

  if (q.type === 'map_label') {
    mapSets[q.setName || 'unknown'] = (mapSets[q.setName || 'unknown'] || 0) + 1;
    if (q.labelNumber == null) issue(errors, q.id, 'map_label missing labelNumber');
    if (!q.image) issue(errors, q.id, 'map_label missing image');
    if (q.image && !fs.existsSync(path.join(root, q.image))) issue(errors, q.id, `map image missing: ${q.image}`);
  } else if (q.image) {
    issue(warnings, q.id, 'non-map question should not rely on image');
  }
}

for (const unit of includedUnits) {
  if (!byUnit[unit]) issue(errors, `unit-${unit}`, 'included unit has no questions');
}
if (byUnit[8]) issue(errors, 'unit-8', 'Unit 8 appears in QUESTION_BANK');
if (!excluded.some(q => q.unit === 8)) issue(errors, 'excluded-unit-8', 'Unit 8 exclusion record missing');

const summary = {
  total: bank.length,
  byUnit,
  byType,
  mapSets,
  unreadable: unreadable.length,
  excluded: excluded.length,
  removed: removed.length,
  mediumLow: mediumLow.length,
  errors: errors.length,
  warnings: warnings.length
};

console.log(JSON.stringify(summary, null, 2));
if (warnings.length) {
  console.log('\nWarnings:');
  for (const warning of warnings) console.log(`- ${warning}`);
}
if (errors.length) {
  console.error('\nErrors:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

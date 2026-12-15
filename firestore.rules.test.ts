import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesText = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules includes default-deny global safety net and strict validation helpers', () => {
  assert.match(rulesText, /rules_version = '2';/);
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesText, /isValidUserProfile\(/);
  assert.match(rulesText, /isValidProduct\(/);
  assert.match(rulesText, /isValidChatMessage\(/);
  assert.match(rulesText, /isValidOrder\(/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /resource\.data\.userId == request\.auth\.uid/);
});

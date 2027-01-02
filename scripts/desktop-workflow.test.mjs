import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflow = readFileSync(new URL('../.github/workflows/desktop.yml', import.meta.url), 'utf8');
const reusableWorkflow = 'happyvertical/smrt/.github/workflows/desktop-consumer-build.yml';
const approvedRevision = '5bf61ceed75af91537694a94674cca0373d1e653';

function settings(name) {
  const entries = new RegExp(`^ +${name}: +([^\\r\\n]+)$`, 'gm');
  return Array.from(workflow.matchAll(entries), ([, value]) => value.trim());
}

test('the unsigned fixture requests only its existing Linux desktop target', () => {
  assert.deepEqual(settings('targets'), ['x86_64-unknown-linux-gnu']);
  assert.deepEqual(settings('release'), ['false']);
  assert.doesNotMatch(workflow, /^ +runs-on\s*:/m);
});

test('the fixture calls the reviewed SMRT workflow at an immutable revision', () => {
  assert.match(approvedRevision, /^[a-f0-9]{40}$/);
  assert.deepEqual(settings('uses'), [`${reusableWorkflow}@${approvedRevision}`]);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function editor() {
  const fields = {};
  const state = { stored: [], writable: true };
  const app = {
    Blob, Date: { now: () => 100 },
    $: id => fields[id] ??= { value: '', focus() {} },
    window: { addEventListener(type, fn) { state[type] = fn; } },
    read: () => state.stored,
    save(key, notes) {
      if (state.writable) state.stored = notes;
      return state.writable;
    },
    confirm: () => true, escapeText: String,
    download(file) { state.file = file; }
  };
  runInNewContext(readFileSync(join(__dirname, '../js/app.js'), 'utf8'), app);
  return { fields, state, app };
}

test('rapid edits keep distinct notes and backup includes filtered entries', async () => {
  const { fields, state } = editor();
  fields.title.value = 'One';
  fields.title.oninput();
  fields.new.onclick();
  fields.body.value = 'Two';
  fields.body.oninput();
  fields.query.value = 'Two';
  fields.query.oninput();
  assert.equal(state.stored.length, 2);
  assert.doesNotMatch(fields.list.innerHTML, /One/);
  fields.backup.onclick();
  const result = JSON.parse(await state.file.text());
  assert.equal(result.notes.length, 2);
  assert.equal(result.notes[1].title, 'One');
  assert.equal(result.notes[0].body, 'Two');
});

test('failed saves stay visible across navigation until a successful write', () => {
  const { fields, state, app } = editor();
  state.writable = false;
  fields.title.value = 'Draft';
  fields.title.oninput();
  fields.new.onclick();
  assert.match(fields.status.textContent, /Unsaved/);
  let warned = false;
  state.beforeunload({ preventDefault() { warned = true; } });
  assert.ok(warned);
  app.openNote({ id: 100, title: 'Draft', body: '' });
  state.writable = true;
  fields.body.oninput();
  assert.equal(fields.status.textContent, 'Saved locally');
  state.beforeunload({ preventDefault() { assert.fail('Already saved'); } });
});

test('a failed deletion is not described as saved', () => {
  const { fields, state } = editor();
  fields.title.value = 'First';
  fields.title.oninput();
  state.writable = false;
  fields.delete.onclick();
  assert.match(fields.status.textContent, /Unsaved/);
  assert.equal(state.stored.length, 1);
});

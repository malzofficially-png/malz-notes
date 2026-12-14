'use strict';

let notes = read('notes', []);
let active;
let unsaved = false;

function list() {
  const query = $('query').value.toLowerCase();
  const matches = notes.filter(n => (n.title + ' ' + n.body).toLowerCase().includes(query));
  $('list').innerHTML = matches.map(n =>
    '<button data-id="' + Number(n.id) + '" aria-pressed="' + (active === n.id) + '">' +
    '<b>' + escapeText(n.title || 'Untitled') + '</b>' +
    '<span>' + escapeText(n.body.slice(0, 70) || 'Empty note') + '</span></button>'
  ).join('') || '<p class="empty">' + (query ? 'No matches' : 'Write your first note.') + '</p>';
  const words = ($('body').value.match(/\S+/g) || []).length;
  $('count').textContent = words + (words === 1 ? ' word' : ' words');
  $('delete').disabled = $('export').disabled = !active;
  $('backup').disabled = !notes.length;
  $('status').textContent = unsaved ? 'Unsaved changes' : active ? 'Saved locally' : 'New note';
}

function openNote(note) {
  active = note?.id;
  $('title').value = note?.title || '';
  $('body').value = note?.body || '';
  list();
}

function persist() {
  unsaved = !save('notes', notes);
  list();
}

function update() {
  if (!active) {
    active = Date.now();
    while (notes.some(note => note.id === active)) active++;
  }
  const edited = { id: active, title: $('title').value, body: $('body').value };
  notes = [edited, ...notes.filter(n => n.id !== active)];
  persist();
}

$('new').onclick = () => {
  $('query').value = '';
  openNote();
  $('title').focus();
};
$('body').oninput = $('title').oninput = update;
$('query').oninput = list;
$('list').onclick = event => {
  const button = event.target.closest('button');
  if (button) openNote(notes.find(note => note.id === Number(button.dataset.id)));
};
$('delete').onclick = () => {
  if (!active || !confirm('Delete this note?')) return;
  notes = notes.filter(note => note.id !== active);
  unsaved = !save('notes', notes);
  openNote(notes[0]);
};
$('export').onclick = () => {
  const text = $('title').value + '\n\n' + $('body').value;
  download(new Blob([text], { type: 'text/plain' }), 'note.txt');
};
$('backup').onclick = () => {
  const data = JSON.stringify({ version: 1, notes }, null, 2);
  download(new Blob([data], { type: 'application/json' }), 'malz-notes.json');
};
window.addEventListener('beforeunload', event => {
  if (!unsaved) return;
  event.preventDefault();
  event.returnValue = true;
});

openNote(notes[0]);

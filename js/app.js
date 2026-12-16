'use strict';
let notes=read('notes',[]),active;
function matchesQuery(note,q){
  return (note.title+' '+note.body).toLowerCase().includes(q);
}
function list(){
  const q=$('query').value.toLowerCase();
  const matches=notes.filter(n=>matchesQuery(n,q));
  $('list').innerHTML=matches.map(n=>'<button data-id="'+Number(n.id)+'" aria-pressed="'+(active===n.id)+'"><b>'+escapeText(n.title||'Untitled')+'</b><span>'+escapeText(n.body.slice(0,70)||'Empty note')+'</span></button>').join('')||'<p class="empty">'+(q?'No matches':'Write your first note.')+'</p>';
  $('count').textContent=($('body').value.match(/\S+/g)||[]).length+' words';
  $('delete').disabled=!active;$('export').disabled=!active;
}
function openNote(n){
  active=n?.id;$('title').value=n?.title||'';$('body').value=n?.body||'';
  $('status').textContent=active?'Saved locally':'New note';list();
}
function update(){
  // Another tab may have saved a different note since this tab opened.
  const latest=read('notes',[]);
  if(!active){
    active=Date.now();
    while(latest.some(n=>n.id===active))active++;
  }
  const next=[{id:active,title:$('title').value,body:$('body').value},...latest.filter(n=>n.id!==active)];
  const saved=save('notes',next);
  notes=saved?next:latest;
  $('status').textContent=saved?'Saved locally':'Unsaved';
  list();
}
$('new').onclick=()=>{$('query').value='';openNote();$('title').focus();};
$('body').oninput=$('title').oninput=update;
$('query').oninput=list;
$('list').onclick=e=>{
  const b=e.target.closest('button');if(b)openNote(notes.find(n=>n.id===Number(b.dataset.id)));
};
$('delete').onclick=()=>{
  if(!active||!confirm('Delete this note?'))return;
  const next=read('notes',[]).filter(n=>n.id!==active);
  if(!save('notes',next)){$('status').textContent='Could not delete';return;}
  notes=next;
  const q=$('query').value.toLowerCase();
  const match=notes.find(n=>matchesQuery(n,q));
  if(!match)$('query').value='';
  openNote(match||notes[0]);
};
$('export').onclick=()=>download(new Blob([$('title').value+'\n\n'+$('body').value],{type:'text/plain'}),'note.txt');
openNote(notes[0]);

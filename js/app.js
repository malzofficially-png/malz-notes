'use strict';
let notes=read('notes',[]),active;
function list(){
  const q=$('query').value.toLowerCase();
  const matches=notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q));
  $('list').innerHTML=matches.map(n=>'<button data-id="'+Number(n.id)+'" aria-pressed="'+(active===n.id)+'"><b>'+escapeText(n.title||'Untitled')+'</b><span>'+escapeText(n.body.slice(0,70)||'Empty note')+'</span></button>').join('')||'<p class="empty">'+(q?'No matches':'Write your first note.')+'</p>';
  $('count').textContent=($('body').value.match(/\S+/g)||[]).length+' words';
  $('delete').disabled=!active;$('export').disabled=!active;
}
function openNote(n){
  active=n?.id;$('title').value=n?.title||'';$('body').value=n?.body||'';
  $('status').textContent=active?'Saved locally':'New note';list();
}
function update(){
  if(!active)active=Date.now();
  notes=[{id:active,title:$('title').value,body:$('body').value},...notes.filter(n=>n.id!==active)];
  $('status').textContent=save('notes',notes)?'Saved locally':'Unsaved';
  list();
}
$('new').onclick=()=>{$('query').value='';openNote();$('title').focus();};
$('body').oninput=$('title').oninput=update;
$('query').oninput=list;
$('list').onclick=e=>{
  const b=e.target.closest('button');if(b)openNote(notes.find(n=>n.id===Number(b.dataset.id)));
};
$('delete').onclick=()=>{
  if(confirm('Delete this note?')){notes=notes.filter(n=>n.id!==active);save('notes',notes);openNote(notes[0]);}
};
$('export').onclick=()=>download(new Blob([$('title').value+'\n\n'+$('body').value],{type:'text/plain'}),'note.txt');
openNote(notes[0]);

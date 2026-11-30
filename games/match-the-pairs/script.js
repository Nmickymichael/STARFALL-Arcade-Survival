(()=>{
'use strict';
const icons=['🍉','🚀','🎧','🌻','🦊','🍩','🌈','⚽'];
const board=document.getElementById('board');
const movesEl=document.getElementById('moves');
const matchedEl=document.getElementById('matched');
const message=document.getElementById('message');
const reset=document.getElementById('reset');
let first=null,locked=false,moves=0,matches=0,deck=[];
function shuffle(items){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function updateStats(){movesEl.textContent=String(moves);matchedEl.textContent=matches+' / '+icons.length}
function makeCard(symbol,index){
  const button=document.createElement('button');
  button.type='button';button.className='card';button.dataset.symbol=symbol;
  button.setAttribute('aria-label','Hidden card '+(index+1));
  button.addEventListener('click',()=>flip(button));
  return button;
}
function flip(card){
  if(locked||card===first||card.classList.contains('is-matched')||card.classList.contains('is-open'))return;
  card.classList.add('is-open');card.textContent=card.dataset.symbol;
  card.setAttribute('aria-label','Card showing '+card.dataset.symbol);
  if(!first){first=card;message.textContent='Find the matching card.';return}
  moves++;updateStats();
  if(first.dataset.symbol===card.dataset.symbol){
    first.classList.add('is-matched');card.classList.add('is-matched');
    first.disabled=card.disabled=true;matches++;first=null;updateStats();
    if(matches===icons.length)message.textContent='🎉 Perfect match! You found all eight pairs in '+moves+' moves.';
    else message.textContent='Nice match! Keep going.';
  }else{
    locked=true;message.textContent='Not a match — try to remember them.';
    const previous=first;first=null;
    window.setTimeout(()=>{
      [previous,card].forEach(item=>{item.classList.remove('is-open');item.textContent='';item.setAttribute('aria-label','Hidden card')});
      locked=false;
    },720);
  }
}
function newGame(){
  first=null;locked=false;moves=0;matches=0;deck=shuffle([...icons,...icons]);
  board.replaceChildren(...deck.map(makeCard));
  message.textContent='Choose any card to begin.';updateStats();
}
reset.addEventListener('click',newGame);
newGame();
})(); 

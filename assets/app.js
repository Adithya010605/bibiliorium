const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>', '&gt;')
const icons={
 arrow:'M9 5l7 7-7 7',folder:'M3 6h7l2 3h9v11H3zM16 3v6M13 6h6',
 Library:'M3 4v16M7 4v16M11 5v15M15 4l5 15M3 8h4M3 17h4',
 Dictionary:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 Journal:'M6 3h14v18H6zM3 7h5M3 12h5M3 17h5M12 8h5M12 12h4',
 plus:'M5 12h14M12 5v14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 close:'M6 6l12 12M6 18L18 6',back:'M20 12H4l7-7M4 12l7 7',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4'
}
const icon=k=>pixelIcons[k]||'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[k]+'"/></svg>'
const btn=(label,action,cls='')=>`<button class="${cls}" onclick="${action}">${label}</button>`
const ib=(k,label,action,cls='')=>`<button aria-label="${label}" class="icon ${cls}" onclick="${action}">${icon(k)}</button>`
let data=JSON.parse(Desk.read()||'{"books":[],"entries":[],"sort":0}'),tab=0,current=0,filter=0,kind=0,query='',word='',searching=false,timer
const book=id=>data.books.find(b=>b.id===id),states=['All','Reading','To read','Finished'],counts=b=>b.total?Math.round(100*b.page/b.total):0
const tabs=(list,n,key)=>'<div class="tabs">'+list.map((t,i)=>btn(t,key+'='+i+';render()',i===n?'active':'')).join('')+'</div>'

function save(){
 if(Desk.write(JSON.stringify(data)))return true
 data=JSON.parse(Desk.read()||'{"books":[],"entries":[],"sort":0}')
 if(modal.open)error('Could not save. Check device storage.');else toast('Could not save')
 return false
}
function toast(s,ms=2000){clearTimeout(timer);$('aside').textContent=s;timer=setTimeout(()=>$('aside').textContent='',ms)}
function go(i){tab=i;current=0;kind=0;searching=false;query='';render()}
function back(){
 if(press){abortHold();return}
 if(modal.open)modal.close()
 else if(current)returnShelf()
 else if(searching||tab)go(0)
 else Desk.close()
}
function show(title,html){
 modal.removeAttribute('role');modal.innerHTML='<header><h2>'+title+'</h2>'+ib('close','Close','modal.close()')+'</header>'+html+'<p role="alert" class="error"></p>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function error(s){$('.error').textContent=s;$('.error').scrollIntoView({block:'nearest'})}
function empty(k,title,desc,action,label){
 return `<div class="empty">${icon(k)}<h2>${title}</h2><p>${desc}</p>${btn(label,action,'primary')}</div>`
}
function authorLine(b){
 return b.author||(/^(the )?brothers karamazov$/i.test(b.title)?'Fyodor Dostoevsky':/^malgudi days$/i.test(b.title)?'R. K. Narayan':'')
}
function cover(b){
 const print=printPlate(b.title)
 const size=b.title.length>60?7:b.title.length>32?9:b.title.length>19?11:14
 return `<span class="paperback" aria-hidden="true" style="--stock:${print.paper};--print:${print.ink};--type:${size}cqw">
 <span class="backboard"></span><span class="spineFace">${esc(b.title)}</span><span class="foreEdge"></span><span class="foot"></span>
 <span class="wrap"><span class="typeset">${esc(b.title)}</span><span class="writer">${esc(authorLine(b))}</span>${print.svg}</span></span>`
}
function shelf(){
 const stats=new Map(data.books.map(b=>[b.id,[0,0]]))
 for(const e of data.entries)if(stats.has(e.book))stats.get(e.book)[e.kind]++
 const list=data.books.filter(b=>(!filter||b.state===filter)&&(b.title+' '+authorLine(b)).toLowerCase().includes(query.toLowerCase()))
 list.sort([(a,b)=>b.updated-a.updated,(a,b)=>authorLine(a).localeCompare(authorLine(b)),(a,b)=>a.title.localeCompare(b.title),(a,b)=>counts(b)-counts(a),(a,b)=>b.id-a.id,(a,b)=>stats.get(b.id)[1]-stats.get(a.id)[1],(a,b)=>stats.get(b.id)[0]-stats.get(a.id)[0]][data.sort])
 const groups=[...folders(),{id:0,name:'Main shelf'}]
 const visible=groups.map(f=>({...f,books:list.filter(b=>(b.folder||0)===f.id)})).filter(f=>f.books.length||f.id&&!filter&&!query)
 $('#list').innerHTML=visible.map(f=>{
  const open=!!query||!data.closed?.includes(f.id)
  return `<article class="rack" style="${accent(shelfTone(f.id))}"><div class="row"><button class="fold grow" aria-expanded="${open}" onclick="toggleShelf(this,${f.id})">${icon('arrow')}<span class="grow">${esc(f.name)}</span><small>${f.books.length}</small></button>${f.id?ib('edit','Manage shelf','folderDialog('+f.id+')'):ib('edit','Main shelf colour','mainColour()')}${ib('plus','Add to shelf','editBook(false,'+f.id+')')}</div>
  <div class="drawer" ${open?'':'hidden'}>${f.books.length?'<div class="rail" data-shelf="'+f.id+'">'+f.books.map(b=>volume(b,stats.get(b.id))).join('')+'</div>':btn('Choose books','folderDialog('+f.id+')','wide')}</div></article>`
 }).join('')||(data.books.length?empty('search','No books here','Try another shelf or search.','filter=0;go(0)','Show all books'):empty('Dictionary','Your shelf is waiting','Keep your place, collect words and write notes as you read.','editBook()','Add your first book'))
 measureRails()
}
function measureRails(){
 document.querySelectorAll(".rail").forEach(r=>r.style.touchAction=r.scrollWidth<=r.clientWidth+1?"pan-y":"auto")
}
window.addEventListener("resize",measureRails)
function folders(){return data.folders||[]}
function toggleShelf(el,id){
 let drawer=el.closest('article').querySelector('.drawer')
 drawer.hidden=!drawer.hidden
 measureRails()
 el.setAttribute('aria-expanded',!drawer.hidden)
 data.closed=(data.closed||[]).filter(x=>x!==id)
 if(drawer.hidden)data.closed.push(id)
 save()
}
function folderDialog(id=0){
 let f=folders().find(x=>x.id===id)
 show(f?'Manage shelf':'New shelf',field('name','Shelf name',f?.name||'')+palette(f?shelfTone(id):(folders().length+1)%accents.length)+
 '<p class="muted">Each book lives on one shelf. Unchecked books from this shelf return to Main shelf.</p>'+
 data.books.map(b=>`<label class="row pick"><input type="checkbox" value="${b.id}" ${id&&b.folder===id?'checked':''}>${cover(b)}<span>${esc(b.title)}</span></label>`).join('')+
 btn('Save shelf','saveFolder('+id+')','wide primary')+(id?btn('Remove shelf','confirmShelf('+id+')','wide'):''))
}
function confirmShelf(id){
 show('Remove shelf?','<p>All its books will return to Main shelf.</p>'+btn('Remove shelf','saveFolder('+id+',true)','wide primary')+btn('Cancel','folderDialog('+id+')','wide'))
 modal.setAttribute('role','alertdialog')
}
function saveFolder(id,remove=false){
 let name=remove?'':value('name')
 if(!remove&&!name)return error('Enter a shelf name.')
 if(!remove&&['Main shelf',...folders().filter(f=>f.id!==id).map(f=>f.name)].some(n=>n.toLowerCase()===name.toLowerCase()))return error('Choose a different shelf name.')
 id=id||Date.now()
 data.folders=folders().filter(f=>f.id!==id)
 if(!remove)data.folders.unshift({id,name,tone:chosenTone()})
 const chosen=Array.from(modal.querySelectorAll('.pick input:checked'),el=>+el.value)
 for(let b of data.books){
  if(chosen.includes(b.id))b.folder=id
  else if(b.folder===id)b.folder=0
 }
 data.closed=(data.closed||[]).filter(x=>x!==id&&x!==0)
 if(save()){modal.close();filter=0;go(0)}
}
function library(){
 const active=readingList()
 const recent=active.find(b=>b.id===homeChoice)||active.find(b=>b.page>0)||active[0]
 return `<header class="mast"><div class="brand grow"><h1>bibiliorium</h1>${readerButton()}</div>${ib('search','Search books','searching=!searching;query=\'\';render()')}${ib('plus','Add book','editBook()','primary')}</header>
 ${searching?'<input id="query" aria-label="Search books" placeholder="Title or author" oninput="query=this.value;shelf()">':recent&&filter<=1?resumeCard(recent):''}
 <div id="reminder"></div><div class="row catalog"><h2 class="grow">Library <small>${data.books.length}</small></h2>
 ${ib('folder','New shelf','folderDialog()')}
 <select aria-label="Sort by" class="sort" onchange="data.sort=this.selectedIndex;save();shelf()">${['Recent','Author','Title','Progress','Added','Words','Notes'].map((t,i)=>'<option '+(data.sort===i?'selected':'')+'>'+t+'</option>').join('')}</select></div>
 <div class="filters">${tabs(states,filter,'filter')}</div><div id="list"></div>`
}
function resumeCard(b){
 const pct=counts(b)
 return `<section class="resume" data-id="${b.id}" style="${accent(shelfTone(b.folder||0))}">
 <button class="mini" aria-label="Open ${esc(b.title)}" onclick="openBook(${b.id},this)">${cover(b)}</button>
 <div class="grow"><small>${b.page?'Continue reading':'Up next'}</small>
 <button class="resumeTitle" onclick="openBook(${b.id},$('.mini'))">${esc(b.title)}</button>
 <div class="row between"><span>Page ${b.page}${b.total?' of '+b.total:''}</span><b>${b.total?pct+'%':''}</b></div>
 ${journey(pct,true)}
 ${quickButton(b)}</div></section>`
}
function render(){
 abortHold()
 $('nav').innerHTML=['Library','Dictionary','Journal'].map((t,i)=>btn(icon(t)+t,'go('+i+')',i===tab?'active':'')).join('')
 main.innerHTML='<section>'+(current?detail(book(current)):tab===0?library():tab===2?'<header class="pagehead"><h1>Journal</h1>'+icon('Journal')+'</header>'+journal():dictionary() )+'</section>'
 if(!tab&&!current){shelf();const card=$('.resume');if(card?.dataset?.id)connectHold(book(+card.dataset.id));if(searching){$('#query').value=query;$('#query').focus()}}
 if(tab===1&&!savedMode)lookup()
 refreshReview()
 window.scrollTo(0,0)
}
let meanings=[]
function lookup(){
 let q=word.trim().toLowerCase(),out=$('#results')
 if(!q){out.innerHTML='<div class="empty">'+icon('Dictionary')+'<h2>English WordNet</h2><p>Definitions, examples and synonyms, available offline.</p>'+btn('Princeton WordNet 3.0 · License','license()')+'</div>';return}
 let rows=JSON.parse(Desk.lookup(q))
 if(!rows){out.textContent='Opening dictionary…';setTimeout(()=>{if(tab===1&&!savedMode)lookup()},500);return}
 meanings=rows.length?JSON.parse(rows[0][1]):[]
 out.innerHTML=meanings.map(([part,definition,syn],i)=>`<article class="entry"><div class="row between"><small>${i+1} · ${part}</small>${btn('＋ Save word','entry(0,'+i+')')}</div><p class="serif">${esc(definition)}</p><small>${esc(syn.filter(w=>w.toLowerCase()!==q).join(' · '))}</small></article>`).join('')+(!meanings.length?btn('Save with your own meaning','entry(0,-1)','wide'):'')+rows.filter(([w])=>w!==q).map(([w])=>btn(esc(w),'word=this.textContent;render()','card')).join('')
}
function license(){show('WordNet 3.0','<p>'+esc(Desk.license())+'</p>')}
function field(id,title,v='',type='text'){
 return `<label for="${id}">${title}</label>`+(type==='area'?`<textarea id="${id}">${esc(v)}</textarea>`:`<input id="${id}" type="${type}" value="${esc(v)}">`)
}
const value=id=>$('#'+id).value.trim()
const options=(id,label,items,selected)=>`<label for="${id}">${label}</label><select id="${id}">${items.map(([i,t])=>`<option value="${i}" ${i===selected?'selected':''}>${esc(t)}</option>`).join('')}</select>`
let draft
function editBook(quick=false,folder=0){
 if(quick)return openLog(current)
 draft={...(book(current)||{id:Date.now(),folder,title:'',author:'',page:0,total:0,state:1,image:''})}
 let b=draft
 show(current?'Edit book':'Add book',
 field('title','Title',b.title)+field('author','Author',b.author)+options('folder','Bookshelf',[[0,'Main shelf'],...folders().map(f=>[f.id,f.name])],b.folder||0)+
 '<div class="row"><div class="grow">'+field('page','Current page',b.page||'','number')+'</div><div class="grow">'+field('total','Total pages',b.total||'','number')+'</div></div>'+options('state','Reading status',states.slice(1).map((t,i)=>[i+1,t]),b.state)+btn('Save','storeBook()','wide primary')+(current?btn('Remove book','removeItem(current,true)','wide'):''))
 $('#page').oninput=()=>{
  $('#state').value=+value('page')&&value('page')===value('total')?3:1
 }
 $('#state').onchange=()=>{
  if(value('state')==='2')$('#page').value=0
  if(value('state')==='3'&&value('total'))$('#page').value=value('total')
 }
}
function stepPage(n){
 $('#page').value=Math.max(0,Math.min(+value('total')||Infinity,+value('page')+n))
 $('#page').oninput()
}
function storeBook(){
 let b=draft
 if($('.logger')&&!value('page'))return error('Enter a page number.')
 if($('#title')){b.title=value('title');b.author=value('author');b.folder=+value('folder')}

 if(!b.title)return error('Enter a book title.')
 b.total=+value('total');b.page=+value('page');b.state=+value('state')
 if(![b.page,b.total].every(n=>Number.isSafeInteger(n)&&n>=0)||b.total&&b.page>b.total)return error('Check the page numbers.')
 if(b.state===3&&b.total)b.page=b.total
 if(b.state===2)b.page=0
 if(b.page&&b.page===b.total)b.state=3
 if(commitBook(b)){
  homeChoice=b.id
  modal.close();if(!current){filter=0;query='';searching=false}render();petReader($('.readerBtn'));toast('Saved · page '+b.page)
 }
}
function commitBook(b,reveal=true){
 b.updated=Date.now()
 const previous=book(b.id)
 if(previous&&previous.page!==b.page)b.sessions=[{at:b.updated,from:previous.page,to:b.page},...(previous.sessions||[])]
 if(reveal)data.closed=(data.closed||[]).filter(x=>x!==(b.folder||0))
 data.books=[b,...data.books.filter(x=>x.id!==b.id)]
 return save()
}
function entry(id=0,index){
 const linked=current||(source>0&&book(source)?source:0)
 let e=data.entries.find(x=>x.id===id)||{book:linked,page:book(linked)?.page||'',kind:tab===1?1:kind,word:index===undefined?'':word.trim(),text:meanings[index]?.[1]||''}
 show(e.kind?'Vocabulary':'Reading note',(e.kind?field('newword','Word',e.word):'')+options('related','Book',[[0,'Personal'],...data.books.map(b=>[b.id,b.title])],e.book)+field('location','Page (optional)',e.page,'number')+field('body',e.kind?'Meaning':'Note',e.text,'area')+(e.kind?field('context','Sentence or reflection (optional)',e.context):'')+btn('Save','storeEntry('+id+','+e.kind+')','wide primary')+(id?btn('Delete entry','removeItem('+id+',false)','wide'):''))
 $('#related').onchange=()=>$('#location').value=book(+value('related'))?.page||''
 if(e.kind)$('#newword').onchange=()=>{
  if(value('body'))return
  let rows=JSON.parse(Desk.lookup(value('newword').toLowerCase()))
  if(rows?.length)$('#body').value=JSON.parse(rows[0][1])[0]?.[1]||''
 }
}
function storeEntry(id,k){
 let e={id:id||Date.now(),book:+value('related'),kind:k,page:value('location'),word:k?value('newword'):'',text:value('body'),context:k?value('context'):''}
 if(!e.text||k&&!e.word)return error(k?'Enter a word and meaning.':'Write a note first.')
 if(+e.page<0||!Number.isSafeInteger(+e.page))return error('Check the page number.')
 if(k)scheduleWord(e,data.entries.find(x=>x.id===id))
 data.entries=[e,...data.entries.filter(x=>x.id!==id)]
 if(save()){modal.close();toast(k&&!id?'Saved · quiz in 10 min':k?'Word saved':'Note saved');if(!current&&source!==-1)source=e.book;if(tab!==1||savedMode)render();else refreshReview()}
}
function removeItem(id,isBook){
 show(isBook?'Remove book?':'Delete entry?',`<p>${isBook?'Notes and words will move to Personal.':'This cannot be undone.'}</p>`+btn('Confirm removal','erase('+id+','+isBook+')','wide primary')+btn('Cancel','modal.close()','wide'))
 modal.setAttribute('role','alertdialog')
}
modal.onclose=()=>{modal.removeAttribute('role')}
function erase(id,isBook){
 if(isBook){data.books=data.books.filter(b=>b.id!==id);data.entries.forEach(e=>{if(e.book===id)e.book=0})}
 else data.entries=data.entries.filter(e=>e.id!==id)
 if(save()){if(isBook){current=0;if(source===id)source=-1}modal.close();render()}
}
render()
let start
document.addEventListener('touchcancel',()=>{start=null;releaseBook()})
document.addEventListener('touchmove',e=>{
 if(!start||!current||modal.open||!start.target.closest('.stage'))return
 const p=e.touches[0],dx=p.clientX-start.x,dy=p.clientY-start.y
 if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy))tiltBook(dx)
},{passive:true})
document.addEventListener('touchstart',e=>{
 const p=e.touches[0]
 releaseBook()
 start=e.touches.length===1?{x:p.clientX,y:p.clientY,target:e.target}:null
},{passive:true})
document.addEventListener('touchend',e=>{
 releaseBook()
 if(!start)return
 const {x,y,target}=start,p=e.changedTouches[0],dx=p.clientX-x,dy=p.clientY-y
 start=null
 if(target.closest('.quickLog'))return
 if(modal.open){
  if(target.closest('.reading')&&Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.4){stepPage(dx<0?1:-1);return}
  if(target.closest('dialog header')&&dy>80&&Math.abs(dx)<40)modal.close()
  return
 }
 const rail=target.closest('.rail')
 if(rail){
  if(rail.scrollWidth<=rail.clientWidth+1&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){
   const spines=Array.from(rail.querySelectorAll('.volume'))
   let index=spines.indexOf(target.closest('.volume'))
   if(index<0)index=dx<0?0:spines.length-1
   else index=(index+(dx<0?1:-1)+spines.length)%spines.length
   openBook(+spines[index].id.slice(1))
  }
  return
 }
 if(target.closest('input,textarea,select,nav')||getSelection().toString())return
 if(current&&target.closest('.detail')&&dy< -60&&Math.abs(dx)<45){editBook(true);return}
 if(Math.abs(dx)<72||Math.abs(dx)<Math.abs(dy)*2)return
 if(current&&target.closest('.stage')&&browse.length>1){adjacent(dx<0?1:-1);return}
 if(current){if(dx>0)back();else{kind=(kind+1)%3;render()}}
 else if(tab===0&&target.closest('.tabs')){filter=(filter+(dx<0?1:3))%4;render()}
 else go(Math.max(0,Math.min(2,tab+(dx<0?1:-1))))
},{passive:true})

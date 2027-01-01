// The same spine travels from its shelf position to the front edge of the cover.
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let browse=[],positions={},shelfY=0
function volume(b,stats){
 const w=Math.round(Math.min(79,52+(b.total||240)/22)),h=218+b.id%27
 const mark=data.sort===5?stats[1]+' words':data.sort===6?stats[0]+' notes':b.state===3?'✓':b.total?counts(b)+'%':'p. '+b.page
 const {paper,ink,svg}=printPlate(b.title)
 return `<button id="v${b.id}" aria-label="${esc(b.title)}, ${esc(authorLine(b))}, ${mark}" class="volume" style="--paperTone:${paper};color:${ink};width:${w}px;height:${h}px" onclick="openBook(${b.id})">
 <span class="lettering" style="font-size:${b.title.length>21?14:16}px">${esc(b.title)}</span>
 <span class="folio">${mark}</span>${svg.replace('preserveAspectRatio="none"','preserveAspectRatio="xMidYMax slice"')}</button>`
}
function openBook(id,source=$('#v'+id)){
 const rect=source.getBoundingClientRect()
 shelfY=scrollY
 positions={}
 document.querySelectorAll('.rail').forEach(r=>positions[r.dataset.shelf]=r.scrollLeft)
 browse=Array.from(document.querySelectorAll('.volume'),el=>+el.id.slice(1))
 current=id;kind=0;render()
 transitionBook(rect)
}
function adjacent(n){
 let ids=browse.filter(id=>book(id))
 if(ids.length<2)return
 current=ids[(ids.indexOf(current)+n+ids.length)%ids.length]
 kind=0;render();transitionBook(null,n)
}
function returnShelf(){
 const id=current
 current=0;render()
 document.querySelectorAll('.rail').forEach(r=>r.scrollLeft=positions[r.dataset.shelf]||0)
 scrollTo(0,shelfY)
 let spine=$('#v'+id)
 if(spine&&spine.getClientRects().length){
  spine.scrollIntoView({block:'nearest',inline:'nearest'})
  if(!quiet())spine.animate([{transform:'translateY(-16px) rotate(-4deg)'},{transform:'none'}],{duration:310,easing:'ease-out'})
 }
}
const restingPose='perspective(950px) rotateX(12deg) rotateY(-23deg) rotateZ(-5deg)'
function detail(b){
 const pct=b.state===3?100:counts(b)
 const entries=data.entries.filter(e=>e.book===b.id)
 const notes=entries.filter(e=>!e.kind).length,words=entries.length-notes
 const sessions=b.sessions||[],multi=browse.length>1
 const label=esc(folders().find(f=>f.id===b.folder)?.name||'Main shelf')
 return `<header class="shelfHead" style="${accent(shelfTone(b.folder||0))}">${btn(icon('back')+label,'back()','return')}
 ${multi?'<span>'+(browse.indexOf(b.id)+1)+' / '+browse.length+'</span>':''}
 ${ib('edit','Edit book','editBook()')}</header>
 <div class="detail" style="${accent(shelfTone(b.folder||0))}">
 <div class="stage">
 ${multi?ib('arrow','Previous book','adjacent(-1)','prev'):''}
 <button class="binding" aria-label="Log progress" style="--depth:${Math.min(30,11+(b.total||180)/27)}px" onclick="editBook(true)">${cover(b)}</button>
 ${multi?ib('arrow','Next book','adjacent(1)','next'):''}</div>
 <h2>${esc(b.title)}</h2>${authorLine(b)?'<small>'+esc(authorLine(b))+'</small>':''}
 <div class="place">
 <div class="row between"><span>Page <strong>${b.page}</strong>${b.total?' of '+b.total:''}</span><b>${b.total||b.state===3?pct+'%':states[b.state]}</b></div>
 ${journey(pct,true)}
 </div></div>
 ${btn('Log reading'+icon('plus'),'editBook(true)','wide primary log')}
 <div class="notebook">${tabs(['Notes'+(notes?'  '+notes:''),'Words'+(words?'  '+words:''),'History'],kind,'kind')}
 ${kind===2?historyView(sessions):journal(true)}</div>`
}
function historyView(sessions){
 if(!sessions.length)return '<p class="muted">Page changes will appear here when you log reading.</p>'
 return sessions.map(s=>`<div class="row between session"><div><strong>Page ${s.from} → ${s.to}</strong><small>${esc(new Date(s.at).toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</small></div><b>${s.to>s.from?'+':''}${s.to-s.from} pp.</b></div>`).join('')
}
// A short page change turns one leaf per page. Longer jumps sample the
// interval, so even a 1,000-page jump finishes in about a second.
let lastPage=0,desired=0,flipping=false,epoch=0
// The log edits a draft. Nothing is written until the save button is pressed.
function openLog(id){
 draft={...book(id)}
 const b=draft
 epoch++;lastPage=desired=b.page;flipping=false
 show('Log reading',`<section class="logger">
 <div class="logTitle">${esc(b.title)}</div>
 <div class="reading"><div class="codex">
 <div class="paper left"><span>Progress</span><strong id="percent"></strong><small id="leftLabel"></small></div>
 <div class="paper right"><label for="page">Page</label><input id="page" type="number" inputmode="numeric" min="0" value="${b.page}" onfocus="this.select()"><small id="totalLabel"></small></div>
 <div class="leaves" aria-hidden="true"></div></div></div>
 ${journey(counts(b))}<div class="gauge"><div class="ticks"></div><input type="range" id="slider" aria-label="Page position" min="0" max="${b.total||Math.max(100,b.page+50)}" value="${b.page}"></div>
 <div class="row between limits"><span>0</span><span id="change" aria-live="polite"></span><span id="limit"></span></div>
 <div class="row steps">${[-10,-1,1,10].map(n=>btn(n>0?'+'+n:'−'+Math.abs(n),'stepPage('+n+')')).join('')}</div>
 <details><summary>Book settings</summary>${field('total','Total pages',b.total||'','number')}${options('state','Reading status',states.slice(1).map((t,i)=>[i+1,t]),b.state)}</details>
 ${btn('Save progress','storeBook()','wide primary log')}</section>`)
 $('#slider').oninput=()=>{$('#page').value=$('#slider').value;$('#page').oninput()}
 $('#page').oninput=()=>{
  const n=+value('page')
  $('#state').value=n&&n===+value('total')?3:b.state===2&&!n?2:1
  previewPage()
 }
 $('#total').oninput=()=>$('#page').oninput()
 $('#state').onchange=()=>{
  if(value('state')==='2')$('#page').value=0
  if(value('state')==='3'&&value('total'))$('#page').value=value('total')
  previewPage()
 }
 previewPage()
}
function paintPage(n){
 const total=+value('total')
 $('#percent').textContent=total?Math.round(n*100/total)+'%':'—'
 $('#leftLabel').textContent=total?(total===n?'Finished':(total-n)+' left'):'Reading'
 $('#totalLabel').textContent=total?'of '+total:'Current page'
 $('.codex').style.setProperty('--read',total?Math.min(1,n/total):.5)
}
function previewPage(){
 const n=+value('page'),total=+value('total')
 const allowed=!!value('page')&&Number.isSafeInteger(n)&&n>=0&&(!total||n<=total)
 $('.error').textContent=allowed?'':'Enter a page within the book.'
 $('.logger .log').disabled=!allowed
 if(!allowed)return
 const slider=$('#slider')
 slider.max=total||Math.max(100,draft.page+50,n)
 slider.value=n
 travelTo($('.logger'),total?100*n/total:0)
 $('#limit').textContent=slider.max
 $('#page').style.fontSize=Math.max(21,Math.min(50,174/String(n).length))+'px'
 $('.gauge').style.setProperty('--at',n/slider.max)
 const diff=n-draft.page
 $('#change').textContent=diff?(diff>0?'+':'−')+Math.abs(diff)+' page'+(Math.abs(diff)===1?'':'s'):'At your bookmark'
 desired=n
 if(quiet()){paintPage(lastPage=n);return}
 if(!flipping){
  if(n===lastPage)paintPage(n)
  else fan(epoch)
 }
}
function fan(token){
 if(token!==epoch||!modal.open||!$('.leaves'))return
 const from=lastPage,delta=desired-from,amount=Math.abs(delta),dir=Math.sign(delta)
 if(!amount){flipping=false;return}
 flipping=true
 const turns=Math.min(amount,12),target=desired
 let i=0
 function next(){
  if(token!==epoch||!modal.open||!$('.leaves'))return
  if(desired!==target){fan(token);return}
  lastPage=from+Math.round(delta*(++i)/turns)
  paintPage(lastPage)
  leaf(dir,turns===1?400:310,turns-i)
  if(i<turns)setTimeout(next,turns>4?78:132)
  else flipping=false
 }
 next()
}
function leaf(dir,ms,z){
 const holder=$('.leaves'),page=document.createElement('div')
 page.className='leaf'+(dir<0?' reverse':'')
 page.style.zIndex=z+1
 // Four linked sections, each rotating about the previous section's edge.
 let panel=page
 for(let i=0;i<4;i++){
  if(i){const joint=document.createElement('div');panel.append(joint);panel=joint}
  const angles=i?[0,14,22,11,0]:[0,-52,-124,-166,-180]
  const anim=panel.animate(angles.map(a=>({transform:'rotateY('+(a*dir)+'deg)'})),{duration:ms,easing:'ease-in-out',fill:'forwards'})
  if(!i)anim.onfinish=()=>page.remove()
 }
 holder.append(page)
}

// Keep the finger and the paperback together without measuring layout on move.
let dragFrame=0,heldBook=null
function tiltBook(dx){
 if(quiet())return
 const binding=$('.stage .binding')
 if(!binding)return
 if(heldBook!==binding){
  binding.getAnimations({subtree:true}).forEach(a=>a.cancel())
  heldBook=binding
 }
 cancelAnimationFrame(dragFrame)
 dragFrame=requestAnimationFrame(()=>{
  const pull=Math.max(-1,Math.min(1,dx/(innerWidth*.45)))
  binding.style.transform=`perspective(950px) translateX(${pull*44}px) rotateX(12deg) rotateY(${-23+pull*25}deg) rotateZ(${-5+pull*3}deg)`
 })
}
function releaseBook(){
 cancelAnimationFrame(dragFrame)
 const el=heldBook
 heldBook=null
 if(!el||!el.isConnected)return
 const from=el.style.transform
 el.style.transform=''
 if(from&&!quiet())el.animate([{transform:from},{transform:restingPose}],{duration:190,easing:'ease-out'})
}

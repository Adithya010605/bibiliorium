// A tap still opens the full editor. A hold starts a reversible page preview.
let homeChoice=0,press=null,undoLog=null
function readingList(){
 return data.books.filter(b=>b.state===1).sort((a,b)=>b.updated-a.updated)
}
function nextReading(id){
 const list=readingList()
 if(!list.length)return
 homeChoice=list[(list.findIndex(b=>b.id===id)+1)%list.length].id
 dropBook(book(homeChoice))
}
function quickButton(b){
 return `<div class="quickRow">${btn('Log reading'+icon('plus'),'if(!this.blockTap)openLog('+b.id+')','primary quickLog')}
 ${readingList().length>1?ib('arrow','Next book in progress','nextReading('+b.id+')','switchReading'):''}</div>
 <span class="holdHint">Hold &amp; slide ↑ to add pages</span>
 <div class="previewLog" aria-hidden="true">
 <div class="previewTitle">${esc(b.title)}</div>
 <div class="previewValue"></div><div class="previewPage"></div>
 <div class="previewLine">${journey(counts(b))}</div></div>
 <div class="dragHint">↑ Add · ↓ Reduce · ← Cancel</div>`
}
function amountAt(distance){
 const d=Math.max(0,distance-5)
 return Math.round(Math.min(d,90)/9+Math.max(0,d-90)/4)
}
function abortHold(){
 if(!press)return
 const p=press
 press=null
 clearTimeout(p.timer)
 p.button.classList.remove('arming')
 p.card.classList.remove('holding','cancelling')
 p.button.blockTap=true
 setTimeout(()=>p.button.blockTap=false,450)
}
function armHold(e,b){
 if(press||!e.isPrimary||e.button!==0)return
 const button=e.currentTarget,card=button.closest('.resume')
 button.blockTap=false
 button.setPointerCapture(e.pointerId)
 const p=press={button,card,id:e.pointerId,x:e.clientX,y:e.clientY,b,delta:0,active:false,cancel:false}
 button.classList.add('arming')
 p.timer=setTimeout(()=>{
  if(press!==p||!button.isConnected)return
  p.active=true
  button.blockTap=true
  button.classList.remove('arming')
  card.classList.add('holding')
  paintHold(p)
  Desk.tick()
 },340)
}
function paintHold(p){
 const {card,b,delta,cancel}=p,n=b.page+delta
 const output=card.querySelector('.previewValue')
 output.textContent=cancel?'Cancel':'+'+delta
 card.querySelector('.previewPage').textContent=cancel?'Release to discard':'Page '+n+(b.total?' of '+b.total:'')
 travelTo(card.querySelector('.previewLine'),100*(b.total?n/b.total:delta/(delta+10)))
 card.classList.toggle('cancelling',cancel)
 card.querySelector('.dragHint').textContent=cancel?'Release to cancel':delta?'Release to save · ← Cancel':'↑ Add · ↓ Reduce · ← Cancel'
 if(!quiet())output.animate([{opacity:.7,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:110,easing:'ease-out'})
}
function moveHold(e){
 const p=press
 if(!p||p.id!==e.pointerId)return
 const up=p.y-e.clientY,left=p.x-e.clientX
 if(!p.active){
  if(Math.hypot(up,left)>12)abortHold()
  return
 }
 const delta=Math.min(amountAt(up),(p.b.total||Number.MAX_SAFE_INTEGER)-p.b.page)
 const cancel=left>58
 if(delta===p.delta&&cancel===p.cancel)return
 if(cancel!==p.cancel||Math.floor(delta/5)!==Math.floor(p.delta/5))Desk.tick()
 p.delta=delta;p.cancel=cancel
 paintHold(p)
}
function finishHold(e){
 const p=press
 if(!p||p.id!==e.pointerId)return
 if(!p.active){
  clearTimeout(p.timer);press=null
  p.button.classList.remove('arming')
  return
 }
 moveHold(e)
 abortHold()
 if(p.cancel||!p.delta||book(p.b.id)!==p.b)return
 const updated={...p.b,page:p.b.page+p.delta}
 if(updated.page===updated.total)updated.state=3
 const prior={book:p.b,index:data.books.indexOf(p.b)}
 if(!commitBook(updated,false))return
 homeChoice=updated.id
 render()
 petReader($('.readerBtn'))
 Desk.tick()
 undoLog={...prior,updated}
 toast('+'+p.delta+' pages · p. '+updated.page,6500)
 $('aside').insertAdjacentHTML('beforeend',btn('Undo','undoQuick()'))
}
function undoQuick(){
 if(!undoLog)return
 const {book:prior,index,updated}=undoLog
 undoLog=null
 if(book(prior.id)!==updated)return toast('Book has changed')
 data.books.splice(data.books.indexOf(updated),1)
 data.books.splice(index,0,prior)
 prior.folder=updated.folder
 if(save()){homeChoice=prior.id;render();toast('Bookmark restored')}
}
function connectHold(b){
 const button=$('.quickLog')
 button.onpointerdown=e=>armHold(e,b)
 button.onpointermove=moveHold
 button.onpointerup=finishHold
 button.onpointercancel=button.onlostpointercapture=abortHold
 button.oncontextmenu=e=>e.preventDefault()
}
document.addEventListener('pointerdown',e=>{if(press&&press.id!==e.pointerId)abortHold()},true)
document.addEventListener('visibilitychange',abortHold)
window.addEventListener('blur',abortHold)

const travelers=[
 ['Cat','=^.^='],['Rabbit','(\\_/)'],['Bird','(•>'],['Fish','><>'],['Bear','(o.o)'],['Rocket','==>'],['Walker','/o/'],['Ghost','(~_~)']
]
function journey(pct,interactive=false){
 const name=travelers[data.walker]||travelers[0]
 const lane=`<span class="trail" aria-hidden="true"><span class="stride" style="transform:translateX(${Math.max(0,Math.min(100,pct))}%)"><span>${esc(name[1])}</span></span></span>`
 return interactive?`<button class="pickWalker" aria-label="Choose progress character, ${name[0]}, ${pct}% read" onclick="chooseWalker()">${lane}</button>`:lane
}
function chooseWalker(){
 show('Reading companion','<p class="muted">Your character travels from the first page to the last.</p><div class="companions">'+travelers.map(([name,face],i)=>`<button aria-pressed="${i===(data.walker||0)}" onclick="setWalker(${i})"><code>${esc(face)}</code>${name}</button>`).join('')+'</div>')
}
function setWalker(i){
 data.walker=i
 if(save()){modal.close();render()}
}
function travelTo(root,pct){
 const cursor=root.querySelector('.stride')
 if(cursor)cursor.style.transform='translateX('+Math.min(100,Math.max(0,pct))+'%)'
}
function dropBook(b){
 const card=$('.resume'),old=card.querySelector('.mini'),source=$('#v'+b.id)
 const visible=source?.getClientRects().length
 const origin=(visible?source:source?.closest('.rack')?.querySelector('.fold'))?.getBoundingClientRect()
 const ghost=old.cloneNode(true)
 card.outerHTML=resumeCard(b)
 connectHold(b)
 if(quiet())return
 const next=$('.mini'),dest=next.getBoundingClientRect()
 const dx=(origin?origin.left+origin.width/2:innerWidth*.7)-dest.left-dest.width/2
 const dy=Math.min(innerHeight*.75,(origin?origin.top+origin.height/2:innerHeight*.72)-dest.top-dest.height/2)
 const scale=visible?Math.min(1.6,origin.height/dest.height):.75
 const rest='perspective(740px) rotateY(-20deg) rotateX(10deg) rotateZ(-6deg)'
 ghost.classList.add('outgoing')
 ghost.setAttribute('inert','')
 next.after(ghost)
 const exit=ghost.animate([{transform:rest},{transform:'perspective(740px) translate3d(-70%,15%,60px) rotateY(48deg) rotateZ(-10deg)',opacity:0}],{duration:270,easing:'ease-in',fill:'both'})
 exit.onfinish=exit.oncancel=()=>ghost.remove()
 const move=next.animate([
  {transform:`perspective(950px) translate3d(${dx}px,${dy}px,0) rotateY(85deg) scale(${scale})`},
  {transform:`perspective(950px) translate3d(${dx*.76}px,${dy*.72}px,55px) rotateY(67deg) rotateZ(-9deg) scale(1.32)`,offset:.22},
  {transform:`perspective(950px) translate3d(${dx*.22}px,-19px,105px) rotateY(9deg) rotateX(18deg) rotateZ(5deg) scale(1.13)`,offset:.6},
  {transform:'perspective(740px) translateY(4px) rotateY(-23deg) rotateX(14deg) rotateZ(-7deg) scale(.98)',offset:.84},
  {transform:rest}
 ],{duration:670,easing:'ease-out'})
 if(visible)source.animate([{opacity:.2},{opacity:.2,offset:.3},{opacity:1}],{duration:560})
 next.querySelector('.backboard').animate([{opacity:.2},{opacity:.25,offset:.6},{opacity:1}],{duration:650})
 $('.resume .grow').animate([{transform:'translateY(5px)',opacity:.4},{transform:'none',opacity:1}],{duration:210,easing:'ease-out'})
 move.onfinish=()=>{if(next.isConnected)Desk.tick()}
}

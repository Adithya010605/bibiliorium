function welcome(){
 if(quiet())return
 const splash=document.createElement('div')
 splash.className='welcome'
 splash.setAttribute('aria-hidden','true')
 splash.innerHTML=`<div class="boot"><div class="jarBoot"><pre>${asciiJar}</pre>${terrarium}</div><strong>bibiliorium</strong><div class="bootLine">${asciiMeter(100,12)}</div></div>`
 document.body.append(splash)
 splash.addEventListener('pointerdown',()=>splash.remove(),{once:true})
 setTimeout(()=>splash.remove(),1250)
}
function turnCover(binding,ms){
 const wrap=binding.querySelector('.wrap')
 const block=binding.querySelector('.paperback')
 const leaves=[]
 // Separate hinges allow the paper to lag behind the cover as it swings shut.
 for(let i=0;i<4;i++){
  const sheet=document.createElement('span')
  sheet.className='flyleaf'
  block.insertBefore(sheet,wrap)
  leaves.push(sheet)
  const angle=10+i*9
  sheet.animate([
   {transform:'translateZ(-1px) rotateY(0deg)'},
   {transform:'translateZ(-1px) rotateY(0deg)',offset:.44},
   {transform:'rotateY(-'+angle+'deg)',offset:.64+i*.025},
   {transform:'translateZ(-1px) rotateY(0deg)',offset:.88+i*.025},
   {transform:'translateZ(-1px) rotateY(0deg)'}
  ],{duration:ms,easing:'linear'})
 }
 const cover=wrap.animate([
  {transform:'rotateY(0deg)'},{transform:'rotateY(0deg)',offset:.37},
  {transform:'rotateY(-53deg)',offset:.66},
  {transform:'rotateY(-46deg)',offset:.76},
  {transform:'rotateY(0deg)'}
 ],{duration:ms,easing:'linear'})
 cover.onfinish=cover.oncancel=()=>leaves.forEach(el=>el.remove())
}
function transitionBook(rect,direction=0){
 const binding=$('.detail .binding')
 if(quiet()||!binding)return
 const ms=rect?820:380
 const dest=binding.getBoundingClientRect()
 const dx=rect?rect.left+rect.width/2-dest.left:direction*innerWidth*.6
 const dy=rect?rect.top+rect.height/2-dest.top-dest.height/2:0
 const scale=rect?rect.height/dest.height:0.9
 const start=rect&&rect.width/rect.height<.48?86:42
 const path=[
  {transform:`perspective(1050px) translate3d(${dx}px,${dy}px,0) rotateY(${start}deg) scale(${scale})`},
  {transform:`perspective(1050px) translate3d(${dx*.78}px,${dy*.73}px,48px) rotateY(${start*.78}deg) rotateZ(-7deg) scale(1.02)`,offset:.22},
  {transform:'perspective(1050px) translate3d(-4px,-6px,59px) rotateX(10deg) rotateY(15deg) rotateZ(-5deg)',offset:.53},
  {transform:'perspective(1050px) translateZ(18px) rotateX(9deg) rotateY(-14deg) rotateZ(-3deg)',offset:.81},
  {transform:restingPose}
 ]
 binding.animate(path,{duration:ms,easing:'ease-out'})
 if(rect)turnCover(binding,ms)
 for(const el of document.querySelectorAll('.detail h2,.detail>small,.detail .place,.stage .icon,.log,.notebook')){
  el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:0,transform:'translateY(7px)',offset:.4},{opacity:1,transform:'none'}],{duration:ms*.9,easing:'ease-out'})
 }
}

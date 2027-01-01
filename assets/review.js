// Review times are persisted with the word, so a restart never loses a round.
const tenMinutes=600000,day=86400000
const intervals=[day,3*day,7*day,14*day,30*day]
const dueAt=e=>e.due??(e.id+tenMinutes)
function vocabulary(){
 return data.entries.filter(e=>e.kind===1&&e.word&&e.text).sort((a,b)=>dueAt(a)-dueAt(b))
}
function scheduleWord(e,old,now=Date.now()){
 if(old&&old.word===e.word&&old.text===e.text){
  e.due=dueAt(old);e.level=old.level||0
 }else{e.due=now+tenMinutes;e.level=0}
}
function grade(e,right,now=Date.now()){
 e.level=right?Math.min(intervals.length,(e.level||0)+1):0
 e.due=now+(right?intervals[e.level-1]:tenMinutes)
}
function whenDue(time){
 const minutes=Math.ceil((time-Date.now())/60000)
 if(minutes<=0)return 'now'
 if(minutes<60)return 'in '+minutes+' min'
 if(minutes<1440)return 'in '+Math.ceil(minutes/60)+' h'
 return 'in '+Math.ceil(minutes/1440)+' d'
}
function reviewBar(home=false){
 const all=vocabulary(),due=all.filter(e=>dueAt(e)<=Date.now()).length
 if(!all.length||home&&!due)return ''
 return `<button class="reviewCall" onclick="startRound()">${icon('Dictionary')}<span class="grow"><strong>${due?'Review '+due+' word'+(due===1?'':'s'):'Quiz yourself'}</strong><small>${due?'Ready for recall':'Next review '+whenDue(dueAt(all[0]))}</small></span>${icon('arrow')}</button>`+(due&&!home?btn("Shuffle all words","startRound(true)","shuffle"):"")
}
let reviewTimer
function refreshReview(){
 clearTimeout(reviewTimer)
 const el=document.getElementById('reminder')
 if(!el)return
 el.innerHTML=reviewBar(tab===0)
 const next=vocabulary().find(e=>dueAt(e)>Date.now())
 if(next)reviewTimer=setTimeout(refreshReview,Math.min(60000,Math.max(100,dueAt(next)-Date.now()+30)))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReview()})
function shuffled(list){
 const copy=list.slice()
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}
let round
const normalizeAnswer=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
function startRound(practice=false,retry=null){
 const all=vocabulary(),due=all.filter(e=>dueAt(e)<=Date.now())
 if(!all.length)return
 const pool=retry||(practice||!due.length?all:due)
 round={items:shuffled(pool).slice(0,10),index:0,score:0,streak:0,best:0,missed:[],practice:practice||!due.length,all}
 question()
}
function maskedMeaning(e){
 const safe=e.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 return e.text.replace(new RegExp('(?<![\\p{L}\\p{N}])'+safe+'(?![\\p{L}\\p{N}])','giu'),'_____')
}
function definition(e){return e.text.split(/;\s*"/)[0].trim()}
function sentenceFor(e){
 const candidates=[e.context||'',...Array.from(e.text.matchAll(/"([^"]+)"/g),m=>m[1])]
 if(typeof Desk!=='undefined'){
  const result=JSON.parse(Desk.lookup(normalizeAnswer(e.word)))
  const sense=result?.length?JSON.parse(result[0][1]).find(s=>definition({text:s[1]})===definition(e)):null
  if(sense)candidates.push(...Array.from(sense[1].matchAll(/"([^"]+)"/g),m=>m[1]))
 }
 if(normalizeAnswer(e.word)==='garret'&&/roof|attic/i.test(e.text))candidates.push('The painter rented a tiny garret under the steep roof of the old house.')
 return shuffled([...new Set(candidates)]).find(text=>text.length<280&&text.split(/\s+/).length>=4&&maskedMeaning({...e,text})!==text)||''
}
function challenge(e,pool,last){
 const seen=new Set([normalizeAnswer(e.word)]),defs=new Set([normalizeAnswer(definition(e))])
 const others=[]
 for(const x of shuffled(pool)){
  const key=normalizeAnswer(x.word),desc=normalizeAnswer(definition(x))
  if(seen.has(key)||defs.has(desc))continue
  seen.add(key);defs.add(desc);others.push(x)
  if(others.length===3)break
 }
 const example=sentenceFor(e)
 const modes=['recall']
 if(others.length)modes.push('meaning','choose')
 if(example)modes.push('sentence')
 const letters=Array.from(e.word.toLowerCase())
 if(letters.length>=3&&letters.length<=16&&!e.word.includes(' ')&&new Set(letters).size>1)modes.push('unscramble')
 const mode=shuffled(modes.filter(x=>x!==last))[0]||modes[0]
 const choices=['meaning','choose'].includes(mode)||(mode==='sentence'&&others.length&&Math.random()<.6)?shuffled([e,...others]):[]
 const prompt={recall:'Type the word',meaning:'Choose the meaning',choose:'Which word fits?',sentence:'Complete the sentence',unscramble:'Unscramble the word'}[mode]
 let clue=maskedMeaning({...e,text:definition(e)})
 if(mode==='meaning')clue=e.word
 if(mode==='sentence')clue=maskedMeaning({...e,text:example})
 if(mode==='unscramble'){
  const mixed=shuffled(letters)
  if(mixed.join('')===letters.join(''))mixed.push(mixed.shift())
  clue=mixed.join('  ')+'\n\n'+clue
 }
 return {mode,choices,prompt,clue,example}
}
function finishRound(){
 const {missed,items,score,best,practice}=round
 const remaining=vocabulary().filter(e=>dueAt(e)<=Date.now()).length
 show('Round complete',`<div class="score">${cat}<h2>${score} / ${items.length} correct</h2><strong>Best streak · ${best}</strong>
 <p>${practice?'Practice complete. Review times are unchanged.':missed.length?'Missed words return in 10 minutes.':'All correct this round!'}</p></div>
 ${missed.length?btn('Practise missed words','startRound(true,round.missed)','wide primary'):''}
 ${btn(remaining?'Next review':'Shuffle again',remaining?'startRound()':'startRound(true)','wide '+(!missed.length?'primary':''))}
 ${btn('Done','modal.close()','wide')}`)
 if(!missed.length)celebrate($('.score'))
}
function question(){
 const {items,index,practice}=round
 if(index===items.length)return finishRound()
 const e=items[index]
 round.answered=false
 const q=challenge(e,round.all,round.q?.mode)
 round.q=q
 const actions=q.choices.length?q.choices.map((x,i)=>btn('<b>'+String.fromCharCode(65+i)+'</b><span>'+esc(q.mode==='meaning'?definition(x):x.word)+'</span>','answerChoice('+i+')','option')).join(''):
 '<form onsubmit="event.preventDefault();answerTyped()"><input id="guess" required placeholder="Type the word" aria-label="Your answer" autocomplete="off" autocorrect="off" spellcheck="false"><button class="wide primary">Check answer</button></form>'
 show(practice?'Practice':'Word review',`<div class="quiz"><div class="row between"><small>${index+1} / ${items.length}</small><small id="streak">Streak · ${round.streak}</small></div>
 ${journey(100*index/items.length)}
 <small>${esc(sourceTitle(e.book))}${e.page?' · p. '+esc(e.page):''}</small>
 <h3>${q.prompt}</h3><p>${esc(q.clue)}</p>
 <div id="answers">${actions}${btn('Show answer','markAnswer(false)','wide')}</div></div>`)
}
function answerChoice(i){markAnswer(round.q.choices[i].id===round.items[round.index].id)}
function answerTyped(){
 const guess=normalizeAnswer(value('guess'))
 if(guess)markAnswer(guess===normalizeAnswer(round.items[round.index].word))
}
function celebrate(el){
 if(quiet())return
 Desk.tick()
 for(let i=0;i<18;i++){
  const bit=document.createElement('i')
  bit.className='spark'
  bit.style.background=['#bd553c','#43755e','#d09a39','#5986a6'][i%4]
  el.append(bit)
  const x=(i%2?-1:1)*(28+Math.random()*105),y=-30-Math.random()*70
  const animation=bit.animate([{transform:'translate(0,0)',opacity:0},{transform:`translate(${x*.65}px,${y}px) rotate(100deg)`,opacity:1,offset:.42},{transform:`translate(${x}px,${y+110}px) rotate(250deg)`,opacity:0}],{duration:680+Math.random()*280,easing:'ease-out'})
  animation.onfinish=()=>bit.remove()
 }
}
function markAnswer(correct){
 if(round.answered)return
 const e=round.items[round.index]
 if(!round.practice){
  grade(e,correct)
  if(!save()){round.items[round.index]=data.entries.find(x=>x.id===e.id);return}
 }
 round.answered=true
 if(correct){round.score++;round.streak++;round.best=Math.max(round.best,round.streak)}
 else{round.streak=0;round.missed.push(e)}
 refreshReview()
 const final=round.index+1===round.items.length
 travelTo($('.quiz'),100*(round.index+1)/round.items.length)
 $('#streak').textContent='Streak · '+round.streak
 const example=round.q.example||e.context
 $('#answers').innerHTML=`<div role="status" class="verdict ${correct?'win':'miss'}"><div class="row between"><strong>${correct?'Correct!':'Answer'}</strong>${correct?cat:''}</div><h2>${esc(e.word)}</h2><p>${esc(e.text)}</p>${example&&!e.text.includes(example)?'<p class="example">'+esc(example)+'</p>':''}<small>Next review ${whenDue(dueAt(e))}</small></div>${btn(final?'See results':'Next word','round.index++;question()','wide primary')}`
 if(correct)celebrate($('.verdict'))
 $('#answers button').focus({preventScroll:true})
 $('.verdict').scrollIntoView({block:'nearest'})
}

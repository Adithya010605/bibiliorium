const assert=require('node:assert/strict'),fs=require('fs')
const document={addEventListener(){}},now=10000000
eval(fs.readFileSync('assets/review.js','utf8')+`
const e={id:now,word:'Cat',text:'a cat or a CAT, not a category',kind:1}
const data={entries:[e,{kind:0,text:'test'}]}
assert.equal(vocabulary().length,1)
assert.equal(maskedMeaning(e),'a _____ or a _____, not a category')
assert.equal(maskedMeaning({word:'c++',text:'C++ code'}),'_____ code')
scheduleWord(e,null,now)
assert.equal(dueAt(e),now+600000)
for(let days of [1,3,7,14,30,30]){
 const t=e.due
 grade(e,true,t)
 assert.equal(e.due,t+days*86400000)
}
const updated={...e,book:3}
scheduleWord(updated,e,now)
assert.equal(updated.due,e.due)
grade(e,false,now)
assert.equal(e.due,now+600000)
assert.equal(e.level,0)
const pool=['garret','ocean','harbour','knight'].map((word,id)=>({word,id,text:'meaning '+id,context:'The '+word+' was silent.'}))
const modes=new Set()
for(let i=0;i<400;i++){
 const q=challenge(pool[0],pool)
 modes.add(q.mode)
 if(q.mode==='sentence')assert(!q.clue.includes('garret'))
 if(q.choices.length){
  assert.equal(q.choices.length,4)
  assert.equal(q.choices.filter(x=>x.id===0).length,1)
 }
 assert.notEqual(challenge(pool[0],pool,q.mode).mode,q.mode)
}
assert.equal(modes.size,5)
assert.equal(sentenceFor({word:'night',text:'darkness; "a long night of work"'}),'a long night of work')
console.log('PASS: five quiz modes, sentence masking and unique choices')
console.log('PASS: vocabulary, masked clues, timestamps, interval progression, edits and retries')
`)

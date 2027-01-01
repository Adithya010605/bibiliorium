const assert=require('node:assert/strict'),fs=require('fs')
const elements={}
global.document={getElementById:()=>null,querySelector:k=>elements[k]??={},querySelectorAll:()=>[],addEventListener:()=>{}}
global.window={scrollTo(){},addEventListener(){}}
global.Desk={read:()=>JSON.stringify({sort:0,books:[{id:1,title:'Zulu',author:'',folder:4,page:42,total:200,state:1},{id:2,title:'Amber',author:'',page:1,total:20,state:1}],folders:[{id:4,name:'Fiction',tone:3}],entries:[]}),write:()=>true}
eval(['pixel','art','library','collections','travel','quick','review','motion','app'].map(s=>fs.readFileSync('assets/'+s+'.js','utf8')).join('\n')+`
assert.equal(travelers.length,8)
data.walker=3
assert(journey(50,true).includes('Fish'))
assert(journey(50).includes('translateX(50%)'))
assert(journey(112).includes('translateX(100%)'))
assert.equal(asciiMeter(50).replace(/<[^>]+>/g,''),'[########........]')
assert(readerButton().includes('Send a heart to the book terrarium'))
assert(icon('Library').includes('crispEdges'))
data.entries=[{id:1,kind:1,book:1,word:'Yeti'},{id:2,kind:1,book:2,word:'Abbey'},{id:3,kind:1,book:1,word:'Orchid'},{id:4,kind:0,book:2,text:'note B'},{id:5,kind:0,book:1,text:'note A'}]
savedMode=1;tab=1
let html=dictionary()
assert(html.indexOf('Abbey')<html.indexOf('Orchid')&&html.indexOf('Orchid')<html.indexOf('Yeti'))
source=2
assert(!dictionary().includes('Yeti')&&dictionary().includes('Abbey'))
assert(journal().includes('note B')&&!journal().includes('note A'))
source=-1;groupBooks=false
assert(dictionary().indexOf('Orchid')<dictionary().indexOf('Abbey'))
data.sort=5;shelf();assert(elements['#list'].innerHTML.includes('2 words'))
assert(palette(3).includes('Honey'));assert.equal(shelfTone(4),3)
assert.equal(shelfTone(0),0)
assert.equal(amountAt(0),0)
assert.equal(amountAt(14),1)
assert.equal(amountAt(95),10)
data.closed=[4]
const original=book(1)
const before=JSON.stringify(data)
const changed={...original,page:50}
assert(commitBook(changed,false))
assert.equal(book(1).sessions[0].from,42)
assert.equal(book(1).sessions[0].to,50)
assert.deepEqual(data.closed,[4])
undoLog={book:original,index:0,updated:changed}
toast=()=>{}
undoQuick()
assert.equal(JSON.stringify(data),before)
console.log('PASS: quick gesture, history, collapsed shelf preservation and undo')
console.log('PASS: source grouping, filter, recent order, shelf counts and palette')
`)

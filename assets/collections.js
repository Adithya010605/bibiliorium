// The palette stores small stable keys in the library, never CSS supplied by a title.
const accents=[
 ['Eucalyptus','#315d50','#dce9df','#699581'],
 ['Terracotta','#8a4130','#f5ded2','#c7775d'],
 ['Lake','#345774','#dce8f2','#6b93b4'],
 ['Honey','#735219','#f6e8c6','#cf9a42'],
 ['Rose','#853e54','#f1dde1','#bd7088'],
 ['Iris','#594a79','#e6e1f3','#9282b7']
]
function shelfTone(id){
 return (id?folders().find(f=>f.id===id)?.tone:data.mainTone)??0
}
function accent(tone){
 const [,ink,tint,dye]=accents[tone]||accents[0]
 return `--accent:${ink};--tint:${tint};--dye:${dye}`
}
function palette(tone){
 return `<fieldset class="palette"><legend>Shelf colour</legend><div class="swatches">${accents.map(([name],i)=>`<input type="radio" name="tone" value="${i}" aria-label="${name}" style="${accent(i)}" ${i===tone?'checked':''} onchange="previewTone(this)">`).join('')}</div><div id="tonePreview" style="${accent(tone)}">${icon('folder')}<strong>${accents[tone][0]}</strong></div></fieldset>`
}
function previewTone(input){
 const i=+input.value
 $('#tonePreview').style.cssText=accent(i)
 $('#tonePreview strong').textContent=accents[i][0]
}
function mainColour(){
 show('Main shelf',palette(shelfTone(0))+btn('Save colour','saveMainTone()','wide primary'))
}
function chosenTone(){return +modal.querySelector('input[name=tone]:checked').value}
function saveMainTone(){
 data.mainTone=chosenTone()
 if(save()){modal.close();render()}
}
let savedMode=0,source=-1,groupBooks=true
const sourceTitle=id=>book(id)?.title||'Personal'
function dictionary(){
 return `<header class="pagehead"><h1>Dictionary</h1>${icon('Dictionary')}</header><div id="reminder"></div>${tabs(['Look up','Saved words'],savedMode,'savedMode')}`+
 (savedMode?journal(false,1):`<input type="search" id="term" placeholder="Look up an English word" aria-label="English word" value="${esc(word)}" oninput="word=this.value;lookup()"><div id="results"></div>`)
}
function sourceBar(){
 if(source>0&&!book(source))source=-1
 const books=[...data.books].sort((a,b)=>a.title.localeCompare(b.title))
 const choices=[[-1,'All books'],...books.map(b=>[b.id,b.title]),[0,'Personal']]
 return `<div class="row sourceBar"><select aria-label="Filter by book" onchange="source=+this.value;render()">${choices.map(([id,title])=>`<option value="${id}" ${source===id?'selected':''}>${esc(title)}</option>`).join('')}</select>
 <select aria-label="Entry order" onchange="groupBooks=this.value==='book';render()"><option value="book" ${groupBooks?'selected':''}>By book</option><option value="latest" ${groupBooks?'':'selected'}>Recent</option></select></div>`
}
function journal(inBook=false,k=kind){
 const controls=inBook?'':(tab===2?tabs(['Notes','Words'],k,'kind'):'')+sourceBar()
 const items=data.entries.filter(e=>e.kind===k&&(inBook?e.book===current:source<0||e.book===source))
 const grouped=!inBook&&groupBooks
 if(grouped)items.sort((a,b)=>sourceTitle(a.book).localeCompare(sourceTitle(b.book))||a.book-b.book||(k?a.word.localeCompare(b.word):(+a.page||Infinity)-(+b.page||Infinity)))
 else items.sort((a,b)=>b.id-a.id)
 const add=btn(k?'＋ Save a word':'＋ Write a note','entry()','addEntry')
 return controls+add+items.map((e,i)=>{
  const tone=accent(shelfTone(book(e.book)?.folder||0))
  const heading=grouped&&items[i-1]?.book!==e.book?`<h3 class="sourceName" style="${tone}">${icon('Dictionary')}<span>${esc(sourceTitle(e.book))}</span></h3>`:''
  const meta=[!grouped&&!inBook?esc(sourceTitle(e.book)):'',e.page?'p. '+e.page:'',new Date(e.id).toLocaleDateString()].filter(Boolean).join(' · ')
  return heading+`<article class="entry" style="${tone}"><div class="row"><div class="grow"><small>${meta}</small>${e.word?'<h3>'+esc(e.word)+'</h3>':''}</div>${ib('edit','Edit entry','entry('+e.id+')')}</div><p>${esc(e.text)}</p>${e.context?'<p class="muted">'+esc(e.context)+'</p>':''}</article>`
 }).join('')+(!items.length&&!inBook?'<p class="muted">No '+(k?'words':'notes')+' saved '+(source===-1?'yet.':'for this selection.')+'</p>':'')
}

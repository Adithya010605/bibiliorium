// Each character maps to one square in the sprite. Merge horizontal runs
// into paths to keep repeated icons and book lists inexpensive to render.
const inks={x:'currentColor',g:'#6e9981',r:'#cc714c',y:'#e3ab5d',w:'#fff5d9',b:'#6491aa',d:'#293b35',p:'#ce9176'}
function sprite(rows,cls=''){
 const layers={}
 rows.forEach((row,y)=>{
  for(const match of row.matchAll(/(.)\1*/g)){
   const [run,c]=match
   if(!inks[c])continue
   layers[c]=(layers[c]||'')+'M'+match.index+' '+y+'h'+run.length+'v1h-'+run.length+'z'
  }
 })
 const width=Math.max(...rows.map(r=>r.length))
 return `<svg class="pixels ${cls}" viewBox="0 0 ${width} ${rows.length}" aria-hidden="true" shape-rendering="crispEdges">${Object.entries(layers).map(([c,path])=>'<path fill="'+inks[c]+'" d="'+path+'"/>').join('')}</svg>`
}
const pixelIcons={
 Library:sprite([
 '................',
 '.....xxxx.......',
 '.xxxxxggx..xx...',
 '.xrrxxggx.xyyx..',
 '.xwwxxggx.xyyx..',
 '.xrrxxwwx..xyyx.',
 '.xrrxxggx..xyyx.',
 '.xrrxxggx..xwwx.',
 '.xrrxxggx...xyyx',
 '.xwwxxggx...xyyx',
 '.xrrxxwwx...xyyx',
 '.xrrxxggx...xyyx',
 '.xxxxxxxxxxxxxxx',
 '................',
 'xxxxxxxxxxxxxxxx',
 '................']),
 Dictionary:sprite([
 '................',
 '................',
 '..xxxx....xxxx..',
 'xxwwwwxxxxwwwwxx',
 'xwwwwwwxxwwwwwwx',
 'xwggggwxxwggggwx',
 'xwwwwwwxxwwwwwwx',
 'xwggggwxxwggggwx',
 'xwwwwwwxxwwwwwwx',
 'xwggwwwxxwwwrrwx',
 'xwwwwwwxxwwwrrwx',
 'xxxxxxwxxwxxrrxx',
 '......xxxx..rr..',
 '............r...',
 '................',
 '................']),
 Journal:sprite([
 '...xxxxxxxxxxx..',
 '..xxbbbbbbbbbx..',
 '..xxbbbbbbbbbx..',
 '.xxxxbwwwwwbbx..',
 '..xxbbbbbbbbbx..',
 '..xxbbwwwwwbbx..',
 '.xxxxbbbbbbbbx..',
 '..xxbbbbbbbbbx..',
 '..xxbbbbbbbbbx..',
 '.xxxxbbbbbbbbx..',
 '..xxbbbbbbrrbx..',
 '..xxxxxxxxxxxx..',
 '..xwwwwwwwrrwx..',
 '...xxxxxxxrrxx..',
 '..........rr....',
 '..........r.....'])
}
const cat=sprite([
 '....dd......dd......',
 '....dpd....dpd......',
 '....dppddddppd......',
 '....dddddddddd......',
 '...dddddddddddd.....',
 '...dddyyddddyydd....',
 '...dddyyddddyydd....',
 '...ddddddppddddd....',
 '....ddddddddddd...dd',
 '.....ddddddddd...dd.',
 '.wwwwwdddddddwwwwwd.',
 '.rgwwwwwwdwwwwwwgrd.',
 '.rrrggwwwdwwwggrrrd.',
 '..rrrggggrggggrrrd..',
 '..rrrggggrggggrrr...',
 '...ddrrrrrrrrrdd....',
 '.....dd.....dd......'
],'reader')
// ASCII sprite shared by the Android launcher and the Home wordmark.
const terrariumRows=[
 '........ddddddddddd........',
 '........dyyyyyyyyyd........',
 '........ddddddddddd........',
 '.........d.......d.........',
 '........d.........d........',
 '.......d......ggg..d.......',
 '......d...gg..gg....d......',
 '.....d....ggg.g......d.....',
 '....d.......gg....y...d....',
 '...d...w.....g...yyy...d...',
 '..d...w......g....y.....d..',
 '..d..w.dddd..g..dddd....d..',
 '.d....dwwwwdd.ddwwwwd....d.',
 '.d...rdwwwwwwdwwwwwwdr...d.',
 '.d...rdwwyywwdwwyywwdr...d.',
 '.d.g.rdwwwwwwdwwwwwwdr.g.d.',
 '.d.ggrdwwyywwdwwyywwdrgg.d.',
 '..dggrdwwwwwwdwwwwwwdrggd..',
 '..d.ggrddddwwdwwddddrgg.d..',
 '...dggrrrrrdddddrrrrrggd...',
 '....dggggrrrrrrrrrggggd....',
 '.....ddgggggggggggggdd.....',
 '.......ddddddddddddd.......'
]
const terrarium=sprite(terrariumRows,'reader terrarium')
const asciiJar=String.raw`      _____
      |===|
     /     \
    /  \\// \
   /    |   \
  | .---.---. |
  | | ..|.. | |
  | |___|___| |
  ( *\__V__/* )
   \_________/`
const heart=sprite(['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],'heart')
function readerButton(){
 return `<button class="readerBtn" aria-label="Send a heart to the book terrarium" onclick="petReader(this)">${terrarium}${heart}</button>`
}
function petReader(el){
 if(!el)return
 clearTimeout(el.rest)
 el.classList.add('happy')
 el.rest=setTimeout(()=>el.classList.remove('happy'),1100)
}
function asciiMeter(percent,length=16){
 const full=Math.min(length,Math.max(0,Math.round(length*percent/100)))
 return '<span class="ascii" aria-hidden="true">[<b>'+'#'.repeat(full)+'</b><i>'+'.'.repeat(length-full)+'</i>]</span>'
}

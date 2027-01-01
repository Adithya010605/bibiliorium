// Two-colour relief prints for the lower part of each paperback.
function printPlate(title){
 let hash=0
 for(const ch of title.toLowerCase())hash=(hash*31+ch.codePointAt(0))>>>0
 const series=hash%4
 const [paper,ink,spot]=[
  ['#e4dcc7','#253c38','#bc5737'],
  ['#e5d2b8','#733f32','#ce7442'],
  ['#d4dcd6','#243e4a','#b86949'],
  ['#e5dcc9','#343b42','#ba5034']
 ][series]
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const cuts=[
  repeat(17,i=>`<path d="M${18+i*4} 152V88a${76-i*4} ${76-i*4} 0 0 1 ${152-i*8} 0v64"/>`),
  repeat(23,i=>`<path d="M-2 ${76+i*4} Q41 ${28+i*6} 96 ${80+i*4}T203 ${58+i*5}"/>`),
  repeat(17,i=>`<path d="M${20+i*4} 152V${75+i*3}l65 -56 63 56v80"/>`),
  repeat(22,i=>`<path d="M-5 ${144-i*4}h${25+i*5}V${138-i*4}h190"/>`)
 ]
 return {paper,ink,svg:`<svg viewBox="0 0 190 150" preserveAspectRatio="none" aria-hidden="true"><circle cx="${[119,128,57,68][series]}" cy="${[81,47,61,52][series]}" r="34" fill="${spot}"/><g stroke="currentColor" stroke-width="1.8" fill="none">${cuts[series]}</g></svg>`}
}

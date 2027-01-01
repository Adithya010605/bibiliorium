import sqlite3,json,pathlib,sys
base=pathlib.Path(sys.argv[1])
tmp=pathlib.Path('build/lexicon.db')
tmp.parent.mkdir(exist_ok=True)
db=sqlite3.connect(tmp)
db.executescript('drop table if exists lex; create table lex(term text primary key, senses text) without rowid;')
words={}
for kind in ['noun','verb','adj','adv']:
 data={}
 for line in (base/('data.'+kind)).read_text().splitlines():
  if line.startswith(' '):continue
  a,b=line.split('|',1); a=a.split()
  data[a[0]]=[kind,b.strip(),[w.replace('_',' ') for w in a[4:4+2*int(a[3],16):2]]]
 for line in (base/('index.'+kind)).read_text().splitlines():
  if line.startswith(' '):continue
  a=line.split()
  words.setdefault(a[0].replace('_',' '),[]).extend(data[i] for i in a[-int(a[2]):])
for f in base.glob('*.exc'):
 for row in f.read_text().splitlines():
  a=row.replace('_',' ').split()
  if len(a)>1 and a[1] in words: words.setdefault(a[0],words[a[1]])
print(len(words))
db.executemany('insert into lex values(?,?)',((k,json.dumps(v)) for k,v in sorted(words.items())))
db.commit()
db.close()
tmp.replace('assets/lexicon.db')

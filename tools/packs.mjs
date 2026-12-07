import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile,writeFile,access} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {players,gm} from './content.mjs';
import {movePages,bookGroups} from './v1-content.mjs';
const {ClassicLevel}=createRequire(import.meta.url)('classic-level');
const id=t=>createHash('sha256').update(t).digest('hex').slice(0,16);
const manifest=JSON.parse(await readFile('system.json','utf8')),verify=process.argv.includes('--verify');
const artwork=JSON.parse(await readFile('tools/handout-index.json','utf8'));
const credit=players.at(-1);
const handouts=Object.entries(bookGroups).map(([key,b])=>({
  key:'handout-'+key,title:b.name,pages:artwork[key].map(p=>[p.name,{src:p.src}])
}));
const descriptions=[
  ['arquetipos','Arquetipos ilustrados',handouts],
  ['movimientos','Movimientos',[{key:'movimientos',title:'Guía de movimientos',pages:[...movePages,credit]}]],
  ['manual','Manual de jugadores',[{key:'manual',title:'Manual de jugadores',pages:players}]],
  ['pantalla','Pantalla de GM',[{key:'pantalla',title:'Pantalla de GM',pages:gm}]]
];
const packs=[];
for(const [name,label,journals] of descriptions){
  const path='packs/'+name,records=new Map(),gmOnly=name==='pantalla',role=gmOnly?'NONE':'OBSERVER';
  packs.push({name,label,path,type:'JournalEntry',system:'tsl-rosa',ownership:{PLAYER:role,TRUSTED:role,ASSISTANT:'OWNER',GAMEMASTER:'OWNER'}});
  for(const [j,{key,title,pages}] of journals.entries()){
    const root=id(key),ids=[];
    for(const [i,[name,content]] of pages.entries()){
      const sub=id(key+name);
      assert(!ids.includes(sub),'Página duplicada: '+name);
      const page={_id:sub,name,title:{show:true,level:1},sort:(i+1)*100000,ownership:{default:-1},flags:{},system:{}};
      if(typeof content==='string'){
        assert(content.length && !/undefined|NaN/.test(content));
        Object.assign(page,{type:'text',text:{format:1,content}});
      }else{
        await access(content.src);
        Object.assign(page,{type:'image',src:'systems/tsl-rosa/'+content.src,image:{caption:title+' · '+name}});
      }
      ids.push(sub);records.set('!journal.pages!'+root+'.'+sub,page);
    }
    records.set('!journal!'+root,{_id:root,name:title,pages:ids,folder:null,sort:j*100000,ownership:{default:gmOnly?0:2},flags:{}});
  }
  const db=new ClassicLevel(path,{valueEncoding:'json',createIfMissing:!verify,errorIfExists:!verify});
  try {
    await db.open();
    if(!verify){await db.batch([...records].map(([key,value])=>({type:'put',key,value})));await db.compactRange('!','~')}
    assert.deepEqual(new Map(await db.iterator().all()),records);
  } finally {await db.close()}
  console.log(label,journals.length,'diarios,',records.size-journals.length,'páginas');
}
if(verify)assert.deepEqual(manifest.packs,packs);
else await writeFile('system.json',JSON.stringify({...manifest,packs},null,2)+'\n');

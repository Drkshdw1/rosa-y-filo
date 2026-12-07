import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {band,moves,penalty} from './rules.mjs';
let Sheet,card;
class Field{constructor(o){this.initial=o.initial}}
class Schema{constructor(fields){this.initial=defaults(fields)}}
function defaults(o){return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.initial]))}
globalThis.foundry={data:{fields:{SchemaField:Schema,NumberField:Field,StringField:Field,BooleanField:Field}},abstract:{TypeDataModel:class{static migrateData(source){return source}}},applications:{api:{HandlebarsApplicationMixin:x=>x},sheets:{ActorSheetV2:class{_prepareContext(){return {}} render(){}}}},documents:{collections:{Actors:{registerSheet:(id,s)=>Sheet=s}}},dice:{Roll:class{constructor(f,d){assert.equal(f,'2d6 + @attr + @pen + @bonus');this.total=7+d.attr+d.pen+d.bonus}evaluate(){return this}toMessage(m){card=m.flavor}}}};
let updateGuard;globalThis.game={system:{id:'tsl-rosa'},user:{isGM:false}};globalThis.Hooks={on:(n,f)=>{updateGuard=f},once:(n,f)=>f()};globalThis.CONFIG={Actor:{dataModels:{}},ChatMessage:{documentClass:{getSpeaker:()=>({})}}};
await import('./main.mjs');
const s=defaults(CONFIG.Actor.dataModels.heroina.defineSchema()),sh=new Sheet();sh.isEditable=true;sh.document={name:'Vesper',system:s,update:o=>{for(const [k,v] of Object.entries(o))s[k.slice(7)]=v}};
const view=async section=>{sh.section=section;return (await sh._prepareContext({})).page},roll=(key,stat)=>Sheet.toss.call(sh,null,{dataset:{key,stat}});
assert.match(await view(null),/Elegir arquetipo/);const choose=k=>Sheet.applyBook.call(sh,null,{dataset:{key:k}});await choose('beast');assert.equal(s.pending,true);await Sheet.finish.call(sh);assert.equal(s.pending,true);s.gifts.bold=true;s.gifts.ferocious=true;await Sheet.finish.call(sh);assert.equal(s.feral,1);assert.equal(s.stats.d,2);assert.match(await view('book'),/Rastreadora/);
s.notes='</textarea><img>';assert.match(await view('ties'),/&#60;img/);
for(const [n,b] of [[2,0],[6,0],[7,4],[9,4],[10,5],[12,5]])assert.equal(band(n),b);
for(const k in moves){s.conditions[k]=true;for(const j in moves)assert.equal(penalty(s,j),j===k&&moves[k][2]?-2:0);s.conditions[k]=false}
s.conditions.fight=true;s.mod=3;await roll('fight','d');assert.match(card,/10\+/);assert.match(card,/Miedo −2/);assert.equal(s.mod,0);await roll('fight','d');assert.match(card,/7–9/);await roll('read','w');assert.match(card,/6−/);await roll('transform','d');assert.equal(s.feral,4);
s.feral=0;assert.doesNotMatch(await view('scene'),/Transformarse/);card=null;await roll('transform','d');assert.equal(card,null);sh.isEditable=false;await roll('fight','d');assert.equal(card,null);
sh.isEditable=true;s.feral=2;s.pronouns='ella';if(process.argv[2])writeFileSync(process.argv[2],await view('scene'));console.log('OK simulación');
s.gifts.ferocious=true;
assert.doesNotMatch(await view('book'),/Cambiar de arquetipo|La Pícara/);
await choose('rogue');assert.equal(s.book,'beast');
assert.match(await view('ties'),/Influir con un hilo/);
assert.doesNotMatch(await view('scene'),/Fin de sesión|Influir con un hilo/);
globalThis.game.user.isGM=true;assert.match(await view('book'),/Cambiar de arquetipo/);
await choose('rogue');assert.equal(s.stats.d,2);assert.doesNotMatch(await view('scene'),/Transformarse|Feroz|Entrada triunfal/);s.gifts.entrance=true;assert.match(await view('scene'),/Entrada triunfal/);await roll('entrance','g');assert.match(card,/Entrada triunfal/);
await choose('beast');assert.match(await view('scene'),/Feroz/);assert.doesNotMatch(await view('scene'),/Entrada triunfal|Flechazo/);assert.equal((await view('scene')).split('Transformarse').length,2);
const B=await import('./beast.mjs');
for(const base of [0,1])for(const a of 'dghws')for(const b of 'dghws'){const r=B.build(base,a,b);if(a===b)assert.equal(r,null);else assert.equal(Object.values(r).reduce((x,y)=>x+y),3)}
assert.deepEqual(B.build(1,'h','s'),{d:1,g:1,h:0,w:0,s:1});
const {purchase,choices,carryOptions}=await import('./advances.mjs');
s.xp=4;assert.equal(purchase(s,'own','tracker'),null);s.short=true;assert.equal(purchase(s,'own','tracker')['system.xp'],1);s.short=false;s.xp=7;assert.equal(purchase(s,'stat','d')['system.stats.d'],3);s.stats.d=3;assert.equal(purchase(s,'stat','d'),null);
s.history='own|own|other|other';assert.equal(purchase(s,'own','tracker'),null);assert.equal(purchase(s,'end','end'),null);s.history+='|stat.d';assert.equal(purchase(s,'end','end')['system.xp'],2);
const step=d=>Sheet.step.call(sh,null,{dataset:{d}});s.feral=3;await step(1);assert.match(await view('scene'),/Debes transformarte/);await roll('transform','d');assert.match(await view('scene'),/Forma bestial activa/);await step(-1);assert.equal(s.shifted,false);assert.equal(s.feral,3);
let old={book:'beast',feral:2,xp:7,notes:'antes',stats:s.stats,gifts:s.gifts,bonds:s.bonds};sh.document.system={...defaults(CONFIG.Actor.dataModels.heroina.defineSchema()),...old};assert.match(await view(null),/Feroz/);await Sheet.finish.call(sh);for(const k in old)assert.deepEqual(sh.document.system[k],old[k]);assert.match(await view('ties'),/antes/);assert.match(await view('progress'),/Historial/);sh.document.system.pending=true;assert.match(await view(null),/Completar creación/);console.log('OK creación, fiereza, avances y ficha anterior simulada');

// El retrato se guarda solo al confirmar el editor. Reproduce los eventos del diálogo y del selector.
const {editPortrait, portraitSource}=await import('./portrait.mjs');
const actor={name:'Luz',img:'portraits/luz.webp',system:{book:'beast'},async update(changes){
  for(const [key,value] of Object.entries(changes)){
    if(key==='img')this.img=value;
    else this.system[key.slice(7)]=value;
  }
}};
assert.equal(portraitSource(actor),actor.img);
assert.match(portraitSource({...actor,img:'icons/svg/mystery-man.svg'}),/vesper.webp$/);
let panel, picker;
globalThis.document={
  body:{append(p){panel=p}},
  createElement(){
    const img={style:{},naturalWidth:360,naturalHeight:640};
    const frame={clientWidth:350,clientHeight:200,querySelector:()=>img,setPointerCapture(){}};
    return {querySelector:()=>frame,querySelectorAll:()=>[],setAttribute(){},addEventListener(){},showModal(){},close(){}};
  }
};
foundry.applications.apps={FilePicker:{implementation:class{
  constructor(options){picker=options}
  render(){}
}}};
const owner={document:actor,isEditable:true};
const click=key=>panel.onclick({target:{closest:()=>({dataset:{do:key}})}});
editPortrait(owner);
await click('choose');picker.callback('portraits/nueva.webp');await click('cancel');
assert.equal(actor.img,'portraits/luz.webp');
editPortrait(owner);await click('choose');picker.callback('portraits/nueva.webp');
panel.oninput({target:{dataset:{axis:'zoom'},value:'175'}});
const frame=panel.querySelector('.portrait-frame');
frame.onpointerdown({clientX:10,clientY:20,pointerId:1});
frame.onpointermove({clientX:40,clientY:50});frame.onlostpointercapture();
await click('save');assert.equal(actor.img,'portraits/nueva.webp');assert.equal(actor.system.portraitzoom,175);assert.ok(actor.system.portraity<50);
editPortrait(owner);await click('reset');await click('cancel');assert.equal(actor.img,'portraits/nueva.webp');
editPortrait(owner);await click('reset');await click('save');assert.match(portraitSource(actor),/vesper.webp$/);assert.equal(actor.system.portraitzoom,100);
console.log('OK edición, cancelación, encuadre y restauración simulados');

const {chooseRoll,availableStats,chooseBook}=await import('./choices.mjs');
let modal;
function element(tag){
  return {tag,children:[],listeners:{},dataset:{},setAttribute(){},addEventListener(key,fn){this.listeners[key]=fn},append(...nodes){this.children.push(...nodes)},remove(){},showModal(){modal=this},close(){this.listeners.close()}};
}
globalThis.document={createElement:element,body:{append(){}}};
assert.equal(chooseRoll(s,'entice').stat,'h');assert.deepEqual(availableStats(s,'fight'),['d','g']);
let selection=chooseRoll(s,'fight');modal.children.find(n=>n.textContent?.startsWith('Gracia')).listeners.click();assert.equal((await selection).stat,'g');
selection=chooseRoll(s,'fight');modal.close();assert.equal(await selection,null);
selection=chooseBook('');let nav=modal.children.find(n=>n.tag==='nav');nav.children[1].listeners.click();modal.children.find(n=>n.textContent==='Elegir La Pícara').listeners.click();assert.equal(await selection,'rogue');
const fakeActor={type:'heroina',system:{book:'beast'}};
globalThis.ui={notifications:{warn(){}}};foundry.utils={expandObject:c=>c};
game.user.isGM=false;assert.equal(updateGuard(fakeActor,{system:{book:'rogue'}}),false);assert.equal(updateGuard(fakeActor,{system:{xp:3}}),undefined);
game.user.isGM=true;assert.equal(updateGuard(fakeActor,{system:{book:'rogue'}}),undefined);
console.log('OK ventanas de selección, cancelación, pestañas y restricción de arquetipos');


const model=CONFIG.Actor.dataModels.heroina;
const legacy=model.migrateData({mod:5,forward:true,ongoing:true});
assert.deepEqual(model.migrateData(legacy),{mod:6,permanent:1});
sh.document.system=s;s.pending=false;s.stats.h=1;s.conditions.entice=false;s.mod=2;s.permanent=-1;
const markup=await view('scene');assert.match(markup,/name="system.permanent"/);assert.match(markup,/name="system.mod"/);assert.doesNotMatch(markup,/Bonificadores de tirada|Ajuste puntual/);
let attempt=Sheet.move.call(sh,null,{dataset:{key:'fight'}});modal.close();await attempt;assert.equal(s.mod,2);
await Sheet.move.call(sh,null,{dataset:{key:'entice'}});assert.match(card,/Situacional \+2 · Permanente -1/);assert.equal(s.mod,0);assert.equal(s.permanent,-1);
await Sheet.move.call(sh,null,{dataset:{key:'entice'}});assert.doesNotMatch(card,/Situacional/);assert.match(card,/Permanente -1/);
console.log('OK modificadores compactos, migración, cancelación y persistencia');

const {books}=await import('./books.mjs');
for (const [key,book] of Object.entries(books)) {
  sh.document.system=defaults(model.defineSchema());
  sh.document.update=async changes=>{
    for(const [path,value] of Object.entries(changes)){
      const parts=path.split('.');
      const field=parts.pop();
      const container=parts.reduce((object,k)=>object[k],sh.document);
      container[field]=value;
    }
  };
  await choose(key);
  assert.match(await view('book'),/Completar creación/);
  const hero=sh.document.system;
  for(const gift of Object.keys(book.options).slice(0,2)) hero.gifts[gift]=true;
  await Sheet.finish.call(sh);
  assert.equal(hero.pending,false);
  for(const tab of ['scene','book','ties','progress']) {
    assert.ok((await view(tab)).includes(book.name));
  }
  const scene = await view('scene');
  const archetype = await view('book');
  const emblem = 'art/sello-' + (key === 'beast' ? 'bestia' : key) + '.webp';
  assert.ok(scene.includes(emblem));
  const attributes = scene.slice(scene.indexOf('<h3>Atributos'), scene.indexOf('<h3>Condiciones'));
  if (key === 'beast') {
    assert.ok(attributes.includes('Fiereza'));
  } else {
    assert.ok(archetype.includes(book.rule));
    assert.ok(!attributes.includes(book.rule));
    const field = {seeker: 'tradition', trickster: 'feelings'}[key];
    if (field) assert.ok(attributes.includes('name="system.' + field + '"'));
    else assert.ok(!attributes.includes('rf-resource-counter'));
  }
  assert.ok((await view('scene')).includes('data-action="kiss"'));
  const selection=chooseBook('');
  const list=modal.children.find(n=>n.tag==='nav');
  list.children.find(item=>item.dataset.key===key).listeners.click();
  const details=modal.children.find(n=>n.tag==='section');
  assert.ok(details.innerHTML.includes('/'+key+'.webp'));
  modal.children.find(n=>n.textContent==='Elegir '+book.name).listeners.click();
  assert.equal(await selection,key);
}
console.log('OK creación, cuatro pestañas y selector ilustrado para los nueve playbooks');

const {active,moveCatalog,transferable}=await import('./books.mjs');
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value}};
document.createElement=tag=>{
  const n=element(tag); n.classList={add(){}};
  if(tag==='select'){
    n.options=[];n.value='';
    n.add=option=>n.options.push(option);
    Object.defineProperty(n,'length',{set:length=>{n.options.length=length;n.value=n.options[0]?.value??''}});
  }
  return n;
};
const controls=()=>modal.children.filter(n=>n.tag==='label').map(n=>n.children[0]);
const selectValue=(n,value)=>{assert(n.options.some(o=>o.value===value));n.value=value;n.listeners.change?.()};
const clickConfirm=()=>modal.children.find(n=>n.textContent?.startsWith('Confirmar ·')).listeners.click();
const buy=kind=>Sheet.buy.call(sh,null,{dataset:{key:kind}});
game.user.isGM=false;
sh.document.type='heroina';
sh.document.system=defaults(model.defineSchema());
const a=sh.document.system;Object.assign(a,{book:'rogue',xp:35});a.gifts.rush=true;
const update=sh.document.update;
sh.document.update=async (patch,opts)=>{
  const changes={system:{}};
  for(const [path,value] of Object.entries(patch)) changes.system[path.slice(7)]=value;
  assert.notEqual(updateGuard(sh.document,changes,opts),false);
  await update(patch);
};
let dialog=buy('own');modal.close();await dialog;assert.equal(a.xp,35);
dialog=buy('own');selectValue(controls()[0],'entrance');clickConfirm();await dialog;
assert.equal(a.xp,30);assert(a.gifts.entrance);assert(!choices(a,'own').includes('entrance'));
dialog=buy('other');const foreign=controls()[0];
for(const exclusive of ['transform','stand','best','commune','fated','stiff','ew','mask']) assert(!foreign.options.some(o=>o.value===exclusive));
selectValue(foreign,'astral');clickConfirm();await dialog;
assert.equal(a.xp,25);assert(active(a).includes('astral'));await roll('astral','g');assert.match(card,/Danza astral/);
dialog=buy('other');selectValue(controls()[0],'wild');clickConfirm();await dialog;
assert.match(await view('scene'),/Amistades silvestres/);
a.stats.d=3;
dialog=buy('stat');assert(!controls()[0].options.some(o=>o.value==='d'));
selectValue(controls()[0],'h');clickConfirm();await dialog;assert.equal(a.stats.h,1);
dialog=buy('stat');selectValue(controls()[0],'g');clickConfirm();await dialog;
assert.equal(a.xp,10);assert(choices(a,'switch').length);
assert.equal(purchase(a,'switch','spooky','heat'),null);
a.conditions.fight=true;a.bonds.a.count=2;
dialog=buy('switch');let [dest,hold]=controls();selectValue(dest,'spooky');selectValue(hold,'entrance');
modal.close();await dialog;assert.equal(a.book,'rogue');assert.equal(a.xp,10);
dialog=buy('switch');[dest,hold]=controls();selectValue(dest,'spooky');selectValue(hold,'entrance');
clickConfirm();await dialog;assert.equal(a.book,'spooky');assert(a.pending);assert.equal(a.xp,5);
assert(a.conditions.fight);assert.equal(a.bonds.a.count,2);assert.equal(a.learned.entrance,true);
assert.equal(a.learned.astral,false);assert.equal(a.learned.wild,false);
a.gifts.divine=true;a.gifts.dream=true;await Sheet.finish.call(sh);
assert(!a.pending);assert(active(a).includes('entrance'));assert(!active(a).includes('heat'));
assert(choices(a,'other').length);assert(!choices(a,'switch').length);
await roll('entrance','g');assert.match(card,/Entrada triunfal/);
a.short=true;dialog=buy('other');selectValue(controls()[0],'tracker');clickConfirm();await dialog;
assert.equal(a.xp,2);assert(availableStats(a,'read').includes('h'));assert.equal(choices(a,'other').length,0);
assert(!transferable('commune'));assert.equal(moveCatalog.entrance.book,'rogue');
console.log('OK compra y cancelación de avances, exclusividades, tiradas externas, coste y cambio por jugadora');

for(const [bonus,band] of [[5,'10+'],[0,'7–9'],[-5,'6−']]){
  a.stats.w=0;a.mod=bonus;a.permanent=0;a.conditions.read=false;
  await roll('read','w');
  assert.match(card,/class="rf-chat-card"/);
  assert(card.includes('<b>'+band+'</b>'));
  assert(card.includes('<li>¿Qué sientes por…?</li>'));
}
console.log('OK tarjetas de chat y preguntas de Calar en los tres resultados');

const {NPCSheet}=await import('./npc.mjs');
const npc=new NPCSheet();
npc.isEditable=true;
npc.document={type:'npc',name:'Capitana Alba',img:'icons/svg/mystery-man.svg',system:defaults(CONFIG.Actor.dataModels.npc.defineSchema())};
npc.document.system.conditions.fight=true;
npc.document.system.desire='Recuperar su barco';
const npcContext=await npc._prepareContext({});
assert.match(npcContext.banner,/Personaje no jugador/);
assert.match(npcContext.banner,/Capitana Alba/);
assert.doesNotMatch(npcContext.banner,/system.xp/);
assert.equal(npcContext.conditions.length,5);
assert(npcContext.conditions.find(c=>c.label==='Miedo').marked);
assert.equal(npcContext.notes.find(n=>n.key==='desire').value,'Recuperar su barco');
npc.isEditable=false;
assert.equal((await npc._prepareContext({})).editable,false);
console.log('OK ficha independiente de PNJ, condiciones, retrato y modo de lectura');

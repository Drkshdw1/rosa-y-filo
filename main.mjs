import {NPC,NPCSheet} from './npc.mjs';
import {progress, purchase, chooseAdvance} from './advances.mjs';
const paidSwitches = new WeakMap();
import * as I from './identity.mjs';
import {celebrateKiss, listenForKisses} from './kiss.mjs';
Hooks.once('ready', listenForKisses);
import {ruleHelp} from './move-help.mjs';
import {availableStats,chooseRoll,chooseBook} from './choices.mjs';
import {header,editPortrait} from './portrait.mjs';
import * as B from './beast.mjs';
import {books,allOptions,active,common,moveCatalog} from './books.mjs';
import {stats,moves,gifts,band,penalty,preset,esc} from './rules.mjs';
const id='tsl-rosa',F=foundry.data.fields, entries=Object.entries;
const group=(o,fn)=>new F.SchemaField(Object.fromEntries(Object.keys(o).map(k=>[k,fn(k)])));
const num=(min,max,initial=0)=>new F.NumberField({integer:true,required:true,nullable:false,min,max,initial}),str=()=>new F.StringField({initial:''}),bool=()=>new F.BooleanField({initial:false});
const bonds={a:1,b:1,c:1,d:1};
class Hero extends foundry.abstract.TypeDataModel {
 static migrateData(source) {
   if(source.forward === true) source.mod = Number(source.mod ?? 0) + 1;
   if(source.ongoing === true && source.permanent === undefined) source.permanent = 1;
   for(const key of ['forward','ongoing','forwardNote','ongoingNote']) delete source[key];
   return super.migrateData(source);
 }
 static defineSchema(){return {learned:group(moveCatalog,bool),tradition:num(0,4,1),feelings:num(0,4,1),answers:group(I.labels,str),aspects:group({a0:1,a1:1,a2:1,a3:1},bool),portraitx:num(0,100,50),portraity:num(0,100,50),portraitzoom:num(100,300,100),book:str(),pronouns:str(),notes:str(),xp:num(0,999),feral:num(0,4,1),pending:bool(),shifted:bool(),short:bool(),history:str(),story:group(B.fields,str),distribution:num(0,1),first:new F.StringField({initial:"d"}),second:new F.StringField({initial:"g"}),raise:new F.StringField({initial:"d"}),mod:num(-5,6),permanent:num(-5,5),stats:group(stats,()=>num(-1,3)),conditions:group(moves,bool),gifts:group(allOptions,bool),bonds:group(bonds,()=>new F.SchemaField({who:str(),count:num(0,4)}))}}
}
const map=(o,f)=>entries(o).map(([k,v])=>f(k,v)).join('');
const pick=(field,val,min,max,label)=>'<select aria-label="'+label+'" name="system.'+field+'" data-dtype="Number">'+Array.from({length:max-min+1},(_,i)=>'<option '+(val===min+i?'selected':'')+'>'+(min+i)+'</option>').join('')+'</select>';
const check=(field,v)=>'<input type="checkbox" name="system.'+field+'" '+(v?'checked':'')+'>';
function page(a,tab,editable){
 const s=a.system,beast=s.book==='beast', tabs={scene:'Movimientos',book:'Arquetipo',ties:'Vínculos',...(s.book?{progress:'Avances'}:{})};
 if(s.pending)tab='book';let body='';const selected=books[s.book], shown=selected, keys=active(s);
 if(tab==='progress'&&selected)body=progress(s);if(tab==='scene')body='<h3>Atributos</h3><div class="stats">'+map(stats,(k,v)=>'<label>'+v+pick('stats.'+k,s.stats[k],-1,3,v)+'</label>')+'</div>'+(beast?B.meter(s):I.counter(s))+'<h3>Condiciones</h3><div class="chips condition-list">'+map(moves,(k,m)=>m[2]?'<label title="−2 a '+m[0]+'">'+check('conditions.'+k,s.conditions[k])+ '<span aria-hidden="true" class="condition-heart"></span>'+m[2]+'</label>' :'')+'</div><div class="row rf-modifiers"><h3>Movimientos</h3><div><label title="Se gasta en la próxima tirada">Situacional '+pick('mod',s.mod,-5,Math.max(5,s.mod),'Situacional')+'</label><label title="Se aplica hasta que cambies su valor">Permanente '+pick('permanent',s.permanent,-5,5,'Permanente')+'</label></div></div>'+(selected?'<h3>'+selected.name+'</h3>'+ (keys.map(k=>moves[k]?card(k,moves[k]):ref(k,[moveCatalog[k].name,moveCatalog[k].description])).join('')||'<p>Sin movimientos activos. Revisa tu arquetipo y sus recursos.</p>'):'')+'<h3>Comunes</h3>'+common.map(k=>card(k,moves[k])).join('');
 function ref(k,v){return '<article class="rf-entry"><strong>'+v[0]+'</strong>'+ruleHelp(k,s,v)+'<small>'+v[1]+'</small></article>'}
 function card(k,m){
   return '<article class="rf-entry"><button type="button" class="rf-move" data-action="move" data-key="'+k+'">'+m[0]+(penalty(s,k)?' · −2':'')+'</button>'+ruleHelp(k,s)+'<small>'+m[3]+'</small></article>';
 }
 if(tab==='book'){
 const canChoose=editable&&(!selected||game.user.isGM);
 body=canChoose?'<button type="button" data-action="openBooks">'+(selected?'Cambiar de arquetipo':'Elegir arquetipo')+'</button>':'';
 if(shown){
 const applied=true;
 body+='<h3>'+shown.name+'</h3><p>'+shown.intro+'</p>';
 if(applied)body+=(s.pending?B.draft(s):'')+(beast?B.meter(s):I.mechanic(s));
 body+='<h3>Incluidos</h3>'+shown.base.map(k=>ref(k,[moves[k][0],moves[k][3]])).join('')+map(shown.refs,(k,v)=>ref(k,v))+'<h3>A elección</h3><p>Elige dos al empezar. </p>'+map(shown.options,(k,v)=>applied?'<article class="rf-entry"><label>'+check('gifts.'+k,s.gifts[k])+' <strong>'+v[0]+'</strong></label>'+ruleHelp(k,s,v)+'<small>'+v[1]+'</small></article>':ref(k,v));
 if(applied)body+=(s.pending?B.finish(s):'')+(beast?'<h3>Identidad</h3>'+B.inputs(s,['look','blade','form','conflict'])+B.truths:I.identity(s)+I.truths(s));
 }}
 if(tab==='scene')body+=B.reminders(s);
 if(tab==='scene'&&selected)body+=(beast?B.truths:I.truths(s))+(s.story.foreign?'<h3>Otros movimientos</h3><p>'+esc(s.story.foreign)+'</p>':'');
 if(tab==='ties')body=B.influence+(beast?'<h3>Relaciones iniciales</h3><p>Acordad las relaciones en mesa. Da entre cero y dos hilos sobre ti a cada PJ. Cada cual apunta los que recibe.</p>'+B.inputs(s,['wild','prey','witness','crush']):selected?I.ties(s):'')+'<h3>Mis hilos sobre otras personas</h3><p>Al llegar a cuatro, descubre algo que esa persona ignora de sí misma. Deja un hilo y suma dos PX a mano.</p>'+map(s.bonds,(k,b)=>'<article class="row"><input aria-label="Persona '+k+'" placeholder="Nombre de PJ o PNJ" name="system.bonds.'+k+'.who" value="'+esc(b.who)+'">'+'<span class="bond-hearts" aria-hidden="true">'+('♥'.repeat(b.count))+('♡'.repeat(4-b.count))+'</span>'+pick('bonds.'+k+'.count',b.count,0,4,'Hilos')+'</article>')+'<h3>Diario</h3><textarea aria-label="Diario" rows="5" name="system.notes" placeholder="Deseos, promesas, avances…">'+esc(s.notes)+'</textarea>';
 return '<div class="rose '+(selected?'rf-beast book-'+s.book:'rf-classic')+'">'+header(a,selected,editable)+'<nav>'+map(tabs,(k,v)=>'<button type="button" data-action="panel" data-key="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>')+'</nav><fieldset '+(!editable?'disabled':'')+'>'+body+'</fieldset></div>';
}
class Sheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2){
 static DEFAULT_OPTIONS={classes:['rosa-sheet'],position:{width:620,height:710},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false},actions:{kiss:celebrateKiss,portrait:function(){editPortrait(this)},finish:Sheet.finish,buy:Sheet.buy,step:Sheet.step,panel:Sheet.panel,openBooks:Sheet.openBooks,move:Sheet.move}};
 static PARTS={body:{template:'systems/tsl-rosa/sheet.hbs',scrollable:['']}};
 section=null;
 async _prepareContext(o){const c=await super._prepareContext(o);return {...c,page:page(this.document,this.section??(this.document.system.book?'scene':'book'),this.isEditable,this.preview)}}
 static panel(e,t){this.section=t.dataset.key;return this.render()}
 static async openBooks(){
   const current=this.document.system.book;
   if(!this.isEditable||(current&&!game.user.isGM))return;
   const key=await chooseBook(current);
   if(key&&this.document.system.book===current)await Sheet.applyBook.call(this,null,{dataset:{key}});
 }
 static async applyBook(e,t){
   const key=t.dataset.key, current=this.document.system.book;
   if(!this.isEditable||!Object.hasOwn(books,key)||key===current||(current&&!game.user.isGM))return;
   const patch={'system.book':key};
   if(!current||this.document.system.pending){
     patch['system.pending']=true;

   }
   await this.document.update(patch);
   this.section='book';
   return this.render();
 }
 static async move(e,t){
   const key=t.dataset.key, system=this.document.system;
   if(!this.isEditable||this.busy||(!common.includes(key)&&!active(system).includes(key)))return;
   if(this.choosingRoll)return;
   this.choosingRoll=true;
   try{
     const choice=await chooseRoll(system,key);
     if(choice)await Sheet.toss.call(this,null,{dataset:{key,...choice}});
   }finally{this.choosingRoll=false}
 }
 static async finish(){const s=this.document.system,r=B.build(s.distribution,s.first,s.second,s.book);if(!this.isEditable||!s.pending||!r||B.chosen(s)!==2)return;await this.document.update({'system.pending':false,'system.stats':r,...(s.book==='beast'?{'system.feral':1}:{})});this.section='scene';return this.render()}
 static async buy(e,t) {
   if (!this.isEditable || this.busy) return;
   this.busy=true;
   const actor=this.document, kind=t.dataset.key;
   try {
     const {book,history,short}=actor.system;
     const selection=await chooseAdvance(actor.system,kind);
     if (!selection || !this.isEditable) return;
     const s=actor.system;
     const patch=book===s.book && history===s.history && short===s.short
       ? purchase(s,kind,selection.key,selection.keep) : null;
     if (!patch) return ui.notifications.warn('La ficha ha cambiado. Vuelve a elegir el avance.');
     if (kind==='switch') paidSwitches.set(actor,patch);
     await actor.update(patch,{rosaAdvance:kind});
     if (kind==='switch') { this.section='book'; await this.render(); }
   } finally { paidSwitches.delete(actor); this.busy=false; }
 }
 static async step(e,t){const s=this.document.system,n=s.feral+Number(t.dataset.d);if(!this.isEditable||s.book!=='beast'||n<0||n>4)return;await this.document.update({'system.feral':n,'system.shifted':false})}
 static async toss(e,t){
 if(!this.isEditable||this.busy)return;this.busy=true;
 try{const a=this.document,s=a.system,{key:k,stat}=t.dataset,m=moves[k],p=penalty(s,k),adjustment=s.mod;
 const permanent=s.permanent ?? 0;
 const bonus=adjustment+permanent;
 if((!common.includes(k)&&!active(s).includes(k))||!m||!availableStats(s,k).includes(stat)||(k==='transform'&&(!s.feral||s.book!=='beast')))return;
 const r=await new foundry.dice.Roll('2d6 + @attr + @pen + @bonus',{attr:s.stats[stat],pen:p,bonus}).evaluate(),b=band(r.total);
 let result=b?m[b]:'La dirección introduce una complicación. Consulta el movimiento y registra los PX que correspondan.';
 if(k==='read'&&stat==='h'&&b===4)result='Haz dos preguntas. La persona gana un hilo sobre ti.';
 if(!b)result='La dirección introduce una complicación. Marca 1 PX si el resultado final sigue siendo 6−.';
 if(k==='fight'&&active(s).includes('ferocious'))result+=' Feroz permite marcar una condición para elegir un efecto adicional.';if(s.book==='beast'&&s.feral){if(k==='read')result+=' En conflicto físico puedes preguntar además qué despierta su lado salvaje o qué le llevaría a besarte.';if(k==='transform'&&s.story.form)result+=' · '+esc(s.story.form)}
 const tier=b===5?'10+':b===4?'7–9':'6−';
 const modifiers=stats[stat]+' '+s.stats[stat]+(p?' · '+m[2]+' −2':'')+(adjustment?' · Situacional '+(adjustment>0?'+':'')+adjustment:'')+(permanent?' · Permanente '+(permanent>0?'+':'')+permanent:'');
 const options=k==='read' ? m[6].match(/¿[^?]+\?/g) : m[6]?.split(' · ');
 const effects=options?.length ? '<ul>'+options.map(text=>'<li>'+esc(text)+'</li>').join('')+'</ul>' : '';
 const flavor='<div class="rf-chat-card"><div class="rf-chat-heading"><strong>'+esc(m[0])+'</strong><b>'+tier+'</b></div><div class="rf-chat-body"><small>'+esc(modifiers)+'</small><p>'+result+'</p>'+effects+'</div></div>';
 await r.toMessage({speaker:CONFIG.ChatMessage.documentClass.getSpeaker({actor:a}),flavor});
 const patch={};if(k==='transform')patch['system.shifted']=true;if(adjustment)patch['system.mod']=0;if(k==='transform')patch['system.feral']=4;if(Object.keys(patch).length)await a.update(patch);
 }catch(err){console.error(id,err);ui.notifications.error('Revisa el chat y la consola. No se completó la acción.')}finally{this.busy=false}
 }
}
Hooks.once('init',()=>{CONFIG.Actor.dataModels.npc=NPC;
 foundry.documents.collections.Actors.registerSheet(id,NPCSheet,{types:['npc'],makeDefault:true,label:'Rosa y Filo · PNJ'});
 CONFIG.Actor.dataModels.heroina=Hero;foundry.documents.collections.Actors.registerSheet(id,Sheet,{types:['heroina'],makeDefault:true,label:'Rosa y Filo'})});

Hooks.on('preUpdateActor',(actor,changes,options)=>{
  if(game.system.id!==id||actor.type!=='heroina'||!actor.system.book||game.user.isGM)return;
  const data=foundry.utils.expandObject(changes);
  const paid=paidSwitches.get(actor);
  if(options?.rosaAdvance==='switch' && paid && data.system?.book===paid['system.book'] &&
     data.system.history===paid['system.history'] && data.system.xp===paid['system.xp']) return;
  if(data['-=system']!==undefined || data.system===null || (data.system && (
    Object.hasOwn(data.system,'-=book') || (Object.hasOwn(data.system,'book') && data.system.book!==actor.system.book)
  ))){
    ui.notifications.warn('Solo el GM puede cambiar un arquetipo ya elegido.');
    return false;
  }
});

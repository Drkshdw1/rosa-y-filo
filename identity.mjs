import {catalog,aesthetic,lists} from './catalog.mjs';
import {esc} from './rules.mjs';
export const labels={};
for(const [key,b] of Object.entries(catalog)){
 [...b.prompts,...b.relations,b.truths[0]].forEach((label,i)=>{labels[key+i]=label});
}
function answers(s,items,start){
 return items.map((label,i)=>{const k=s.book+(i+start);return '<label>'+label+'<textarea rows="2" name="system.answers.'+k+'">'+esc(s.answers?.[k])+'</textarea></label>'}).join('');
}
export function ties(s){const b=catalog[s.book];return '<h3>Relaciones iniciales</h3><p>Acordad los vínculos. Cada PJ da de cero a dos hilos sobre sí a cada otra protagonista.</p>'+answers(s,[...b.relations,b.truths[0]],b.prompts.length)}
const counterFields = {seeker: 'tradition', trickster: 'feelings'};

export function counter(s) {
  const field = counterFields[s.book];
  if (!field) return '';
  const options = [0, 1, 2, 3, 4].map(value =>
    `<option value="${value}" ${value === s[field] ? 'selected' : ''}>${value}</option>`
  ).join('');
  return `<label class="rf-resource-counter">${catalog[s.book].feature} <select name="system.${field}" data-dtype="Number">${options}</select></label>`;
}

export function mechanic(s){const b=catalog[s.book];let html='<section class="rf-feral"><h3>'+b.feature+'</h3><p>'+b.rule+'</p>';
 if(lists[s.book])html+='<details><summary>Lista de opciones</summary><p>'+lists[s.book]+'</p></details>';
 html+=counter(s);
 if(s.book==='chosen')html+=['heroico I','heroico II','trágico I','trágico II'].map((l,i)=>'<label><input type="checkbox" name="system.aspects.a'+i+'" '+(s.aspects?.['a'+i]?'checked':'')+'> '+l+'</label> ').join('');
 return html+'</section>';
}
export function identity(s){return '<h3>Identidad</h3><p>'+aesthetic[s.book]+'</p>'+['look','blade'].map((k,i)=>'<label>'+['Aspecto y atuendo','Espada'][i]+'<textarea rows="2" name="system.story.'+k+'">'+esc(s.story[k])+'</textarea></label>').join('')+answers(s,catalog[s.book].prompts,0)}
export function truths(s){const [love,...questions]=catalog[s.book].truths;return '<section class="rf-rule rf-truths"><header class="rf-rule-title"><h3>Verdades de corazón y espada</h3></header><div class="rf-truth-grid"><div><h4>♥ Al prenderte</h4><p>Di por qué, entrega un hilo sobre ti y responde:</p><blockquote>'+love+'</blockquote></div><div><h4>⚔ Al calar en combate</h4><p>Haz una pregunta adicional incluso con 6−.</p><blockquote>'+questions.join('<br>')+'</blockquote></div></div></section>'}

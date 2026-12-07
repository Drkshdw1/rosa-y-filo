import {books, common, moveCatalog, transferable} from '../books.mjs';
import {stats, moves, esc} from '../rules.mjs';
import {aesthetic, lists} from '../catalog.mjs';
import {players} from './content.mjs';

export const block = (title, ...lines) => ({title,lines});
export const miss = 'Con un 6− definitivo, marca 1 PX. La dirección introduce una complicación.';
export function moveBlock(key) {
  const m = moves[key], info = moveCatalog[key];
  if (!m) return block(info.name,info.description);
  const lines = [m[3], 'Tira 2d6 + '+[...m[1]].map(k=>stats[k]).join(' o ')+(m[2]?' (−2 con '+m[2]+').':'.'),
    '10+   '+m[5], '7–9   '+m[4], '6−   Marca 1 PX y escucha la consecuencia.'];
  if (m[6]) lines.push(...(key==='read' ? m[6].match(/¿[^?]+\?/g) : m[6].split(' · ')).map(x=>'• '+x));
  if (key==='care') lines.push('Si quien recibe apoyo está prendada de ti, elige otro beneficio. Si tú estás prendada de ella y rehúsa abrirse, marcas una condición.');
  return block(m[0],...lines);
}
export function html(b) {
  return b.lines.map(line=>'<p>'+esc(line)+'</p>').join('');
}
export const bookGroups = Object.fromEntries(Object.entries(books).map(([key,b])=>{
  const groups = [
    ['Crear el personaje',[
      block('Aspecto y espada',aesthetic[key]),
      block('Atributos iniciales','Elige una base y suma +1 a dos atributos distintos.',
        ...b.sets.map((row,i)=>(i?'II':'I')+'   '+row.map((v,j)=>Object.values(stats)[j]+' '+(v>0?'+':'')+v).join('   ·   '))),
      block(b.feature,b.rule), ...(lists[key]?[block('Opciones de '+b.feature.toLowerCase(),lists[key])]:[]),
      block('Define a tu protagonista',...b.prompts.map(x=>'• '+x))]],
    ['Vínculos y verdades',[
      block('Relaciones iniciales','Da de cero a dos hilos sobre ti a cada otra protagonista. Cada persona anota los hilos que recibe.',...b.relations.map(x=>'• '+x)),
      block('Al prenderte','Di por qué, entrega un hilo sobre ti y responde.',b.truths[0]),
      block('Al calar en combate','En un conflicto físico puedes hacer una pregunta adicional, incluso con un 6−.',...b.truths.slice(1)),
      block('Avances','Gasta 5 PX en campaña o 3 PX en partida única. Durante los cinco primeros avances puedes aprender un movimiento propio, aprender uno de cualquier arquetipo o subir un atributo hasta +3. Cada categoría puede elegirse dos veces.','Tras el quinto avance puedes cambiar de arquetipo o vivir feliz para siempre. Si cambias, elige los atributos y movimientos del nuevo arquetipo. Puedes conservar un movimiento transferible. Conservas hilos y condiciones.')]],
    ['Movimientos incluidos',[...b.base,...Object.keys(b.refs)].map(moveBlock)],
    ['Movimientos a elección',Object.keys(b.options).map(moveBlock)]
  ];
  for (const [section,blocks] of groups.slice(2)) {
    const keys=section==='Movimientos incluidos'?[...b.base,...Object.keys(b.refs)]:Object.keys(b.options);
    blocks.forEach((card,i)=>{if(!transferable(keys[i]))card.lines.push('Exclusivo de '+b.name+'.')});
  }
  return [key,{name:b.name,intro:b.intro,groups}];
}));
const entries=[];
for(const key of [...common,...Object.keys(moveCatalog)]) {
  const b=moveBlock(key), info=moveCatalog[key];
  const origin=info?books[info.book].name:'Movimiento común';
  entries.push([b.title,'<p><b>'+origin+'</b>'+ (info&&!transferable(key)?' · Exclusivo':'')+'</p>'+html(b)]);
}
for(const title of ['Condiciones y golpes','Hilos e influencia','Prenderse y besarse','Cierre de sesión']) entries.push(players.find(p=>p[0]===title));
entries.push(['Verdades de corazón y espada',Object.values(bookGroups).map(b=>'<h2>'+b.name+'</h2>'+b.groups[1][1].slice(1,3).map(c=>'<h3>'+c.title+'</h3>'+html(c)).join('')).join('')]);
export const movePages=entries;

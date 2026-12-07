import {catalog} from './catalog.mjs';
import {gifts,moves,preset} from './rules.mjs';
const rogue={
forgive:['Pedir perdón','Cuando te disculpas por haberte pasado y te pones en manos de la persona herida.'],
entrance:['Entrada triunfal','Cuando haces una aparición espectacular.'],
rush:['De cabeza','Si te precipitas y la situación te supera, dale un hilo a alguien peligroso para ti, marca PX y recibe +1 para desafiar el desastre en tu próxima tirada.'],
port:['En cada puerto','Al volver a una localidad, recuerda a alguien con quien compartiste intimidad. Si acabasteis mal, marca PX y pregunta a la dirección qué ha cambiado.'],
impress:['Esgrima deslumbrante','Con 7+ al combatir puedes ganar un hilo sobre alguien presente. Pregunta qué le ha impresionado de ti.']
};
moves.forgive=[rogue.forgive[0],'d','',rogue.forgive[1],'Averigua qué necesita para perdonarte. Si lo haces, elige entre ganar un hilo mutuo o dejar que borre una condición.','Averigua qué necesita para perdonarte y ganad un hilo mutuo. Si te perdona, cada cual borra una condición.'];
moves.entrance=[rogue.entrance[0],'g','',rogue.entrance[1],'Elige un efecto.','Elige dos efectos.','Acaparar las miradas un instante · cautivar a alguien durante tu discurso · ganar un hilo sobre alguien presente · crear una oportunidad para ti o tus aliadas.'];
export const books={beast:{name:'La Bestia',intro:'¿Qué parte de ti escondes para que te acepten?',stats:preset,options:gifts,base:['transform'],refs:{}},rogue:{name:'La Pícara',intro:'¿Por qué huyes cuando la relación empieza a ir en serio?',stats:()=>({d:1,g:2,h:1,w:-1,s:0}),options:rogue,base:[],refs:{lust:['Flechazo','Cuando te prendas de alguien a quien apenas conoces, declárate y dale un hilo sobre ti. Deja de estar prendada de quienes no tengan hilos sobre ti. Recibe +1 en tu próxima acción para impresionar a tu nuevo amor.'],newlove:['La novedad','Al dar o recibir apoyo emocional en un momento íntimo con alguien nuevo, cada cual marca PX o borra una condición.']}}};
// Conserva las claves existentes para actores creados con las alfas anteriores.
for(const [key,data] of Object.entries(catalog)){
 const previous=books[key]??{base:[],refs:{},options:{}};
 books[key]={...previous,...data,base:[...previous.base,...data.base],refs:{...previous.refs,...data.refs},options:{...previous.options,...data.options}};
 Object.assign(moves,data.rolls);
}
moves.entrance[6]='Acaparar las miradas un instante · cautivar a alguien mientras hablas · ganar un hilo sobre alguien presente · ganar +1 situacional.';
export const allOptions=Object.assign({},...Object.values(books).map(book=>book.options));
export const moveCatalog = Object.fromEntries(Object.entries(books).flatMap(([book, data]) =>
  [...data.base, ...Object.keys(data.refs), ...Object.keys(data.options)].map(key => {
    const info = data.refs[key] ?? data.options[key] ?? [moves[key][0], moves[key][3]];
    return [key, {book, name: info[0], description: info[1]}];
  })
));
// Rasgos exclusivos y movimientos que necesitan una mecánica propia del playbook.
const exclusive = new Set(['transform','purpose','fated','stand','best','heat','cause','conviction','toxicFaith','court','stiff','commune','ew','mask']);
export function transferable(key) { return Object.hasOwn(moveCatalog,key) && !exclusive.has(key); }
export function nativeMoves(s) {
  const b = books[s.book];
  return b ? [...b.base, ...Object.keys(b.refs), ...Object.keys(b.options).filter(k => s.gifts[k])] : [];
}
export function active(s) {
  const native = s.book === 'beast' && !s.feral ? [] : nativeMoves(s);
  const external = Object.keys(s.learned ?? {}).filter(k => s.learned[k] && transferable(k));
  return [...new Set([...native, ...external])];
}
export const common=['fight','defy','entice','read','care','free'];
moves.toxic=['Invocar un poder tóxico','s','','Cuando negocias con un poder tóxico, formula tu pregunta.','Responde y la dirección elige el precio. Te quita algo, marcas una condición o gana un hilo sobre ti.','Responde y obtienes +1 en tu próxima tirada para actuar con esa información.'];common.splice(-1,0,'toxic');

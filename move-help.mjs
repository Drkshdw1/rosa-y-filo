import {active} from './books.mjs';
import {moves,stats} from './rules.mjs';
import {availableStats} from './choices.mjs';

function choices(items) {
  return '<ul>'+items.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
}

function effects(key, text) {
  if(key==='care'){
    return '<h4>Beneficios a elegir</h4>'+choices(['Quitar una condición.','Marcar 1 PX.','Tomar +1 a la próxima tirada.','Pedir a la dirección una pista sobre un obstáculo que afronta una de las dos.'])+
      '<p><b>Si quien recibe el apoyo está prendada de ti</b>, elige un beneficio adicional (dos en total). Si tú estás prendada de ella y rehúsa abrirse, marcas una condición.</p>';
  }
  if(key==='read')return '<h4>Preguntas</h4>'+choices(text.match(/¿[^?]+\?/g));
  if(!text)return '';
  return '<h4>Opciones</h4>'+choices(text.split(' · '));
}

export function ruleHelp(key, system, passive) {
  const move=moves[key];
  let body;
  if(!move){
    body='<h4>Efecto</h4><p>'+passive[1]+'</p>';
  }else{
    const attributes=availableStats(system,key).map(code=>stats[code]).join(' o ');
    body='<p><b>Se activa cuando</b> · '+move[3]+'</p><p><b>Tirada</b> · 2d6 + '+attributes+'.'+(move[2]?' −2 con '+move[2]+'.':'')+'</p>'+
      '<dl><dt>10+</dt><dd>'+move[5]+'</dd><dt>7–9</dt><dd>'+move[4]+'</dd><dt>6−</dt><dd>Marca 1 PX por el resultado definitivo. La dirección hace un movimiento.</dd></dl>'+effects(key,move[6]);
    if(key==='read'&&availableStats(system,key).includes('h'))body+='<p><b>Rastreadora.</b> Al seguir rastros puedes usar Corazón, incluso en ausencia de la persona, y preguntar adónde fue. En ese caso, con 7–9 gana un hilo sobre ti.</p>';
    if(key==='fight'&&active(system).includes('ferocious'))body+='<p><b>Feroz.</b> Puedes marcar una condición para elegir un efecto adicional, incluso con 6−.</p>';
  }
  const eye = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  return '<details class="rf-help"><summary aria-label="Consultar reglas del movimiento" title="Consultar reglas">'+eye+'</summary><div class="rf-help-body">'+body+'</div></details>';
}

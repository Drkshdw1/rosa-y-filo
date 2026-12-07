import {catalog} from './catalog.mjs';
import {esc} from './rules.mjs';

const base = 'systems/tsl-rosa/art/';
const placeholder = 'icons/svg/mystery-man.svg';
const center = {x: 50, y: 50, zoom: 100};

export function bookPortrait(key) {
  if (!Object.hasOwn(catalog, key)) return placeholder;
  return base + key + '.webp';
}

export function portraitSource(actor) {
  const hasPortrait = actor.img && ![placeholder, 'icons/svg/mystery-man-black.svg'].includes(actor.img);
  if (hasPortrait) return actor.img;
  return actor.system.book === 'beast' ? base + 'vesper.webp' : bookPortrait(actor.system.book);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function framing(actor) {
  const result = {...center};
  for (const key of Object.keys(center)) {
    const value = Number(actor.system['portrait' + key]);
    if (Number.isFinite(value)) result[key] = clamp(value, key === 'zoom' ? 100 : 0, key === 'zoom' ? 300 : 100);
  }
  return result;
}

function style({x, y, zoom}) {
  return 'object-position:'+x+'% '+y+'%;transform-origin:'+x+'% '+y+'%;transform:scale('+zoom/100+')';
}

export function header(actor, book, editable) {
  const locked = editable ? '' : ' disabled';
  const key = actor.system.book;
  const emblem = Object.hasOwn(catalog, key)
    ? `<div class="rf-emblem"><img alt="Emblema de ${esc(catalog[key].name)}" src="${base}sello-${key === 'beast' ? 'bestia' : key}.webp"></div>`
    : '';
  return '<header class="illustrated"><button type="button" class="portrait-frame" data-action="portrait" aria-label="Editar retrato"'+locked+'><img alt="" src="'+esc(portraitSource(actor))+'" style="'+style(framing(actor))+'">'+(editable?'<span>✎ Retrato</span>':'')+'</button><div class="identity"><b>'+esc(book?.name || 'Ficha libre')+'</b><input aria-label="Nombre" name="name" value="'+esc(actor.name)+'"'+locked+'><div class="identity-fields"><input aria-label="Pronombres" name="system.pronouns" placeholder="Pronombres" value="'+esc(actor.system.pronouns)+'"'+locked+'>' + (actor.type === 'npc' ? '' : '<label>PX <input type="number" min="0" max="999" name="system.xp" value="'+actor.system.xp+'"'+locked+'></label>') + '</div></div>'+emblem+'</header>';
}

export function editPortrait(sheet, selectedPath) {
  if (!sheet.isEditable) return;
  const actor = sheet.document;
  const draft = selectedPath ? {...center} : framing(actor);
  const panel = document.createElement('dialog');
  panel.className = 'rf-portrait-editor';
  panel.setAttribute('aria-label','Editar retrato de '+actor.name);
  panel.innerHTML = '<h2>Retrato de '+esc(actor.name)+'</h2><div class="portrait-frame"><img alt="Vista previa del encuadre" draggable="false" src="'+esc(portraitSource(actor))+'"></div><p>Arrastra el retrato para encuadrarlo.</p>'+Object.entries({zoom:'Zoom',x:'Horizontal',y:'Vertical'}).map(([k,label])=>'<label>'+label+' <input type="range" data-axis="'+k+'" min="'+(k==='zoom'?100:0)+'" max="'+(k==='zoom'?300:100)+'" value="'+draft[k]+'"></label>').join('')+'<div class="portrait-actions"><button type="button" data-do="choose">Cambiar imagen</button><button type="button" data-do="reset">Restaurar ilustración</button><button type="button" data-do="cancel">Cancelar</button><button type="button" data-do="save">Guardar encuadre</button></div>';
  const frame = panel.querySelector('.portrait-frame');
  const img = frame.querySelector('img');
  function paint() {
    img.style.cssText = style(draft);
    for (const slider of panel.querySelectorAll('[data-axis]')) slider.value = draft[slider.dataset.axis];
  }
  panel.oninput = e => { if(e.target.dataset.axis){draft[e.target.dataset.axis]=Number(e.target.value);paint()} };
  let drag;
  frame.onpointerdown = e => {
    if (!img.naturalWidth) return;
    const w=frame.clientWidth,h=frame.clientHeight;
    const fit=Math.max(w/img.naturalWidth,h/img.naturalHeight)*draft.zoom/100;
    drag={left:e.clientX,top:e.clientY,x:draft.x,y:draft.y,dx:img.naturalWidth*fit-w,dy:img.naturalHeight*fit-h};
    frame.setPointerCapture(e.pointerId);
  };
  frame.onpointermove = e => {
    if(!drag) return;
    if(drag.dx>0.5) draft.x=clamp(Math.round(drag.x-(e.clientX-drag.left)*100/drag.dx),0,100);
    if(drag.dy>0.5) draft.y=clamp(Math.round(drag.y-(e.clientY-drag.top)*100/drag.dy),0,100);
    paint();
  };
  frame.onlostpointercapture=()=>{drag=null};
  const patch = () => Object.fromEntries(Object.entries(draft).map(([k,v])=>['system.portrait'+k,v]));
  let source = selectedPath || actor.img;
  if(selectedPath)img.src=selectedPath;
  let busy = false;
  panel.onclick = async e => {
    const cmd=e.target.closest('button')?.dataset.do;
    if(!cmd||busy)return;
    if(cmd==='choose'){
      panel.close(); // Foundry opens its picker outside the native dialog.
      const Picker=foundry.applications.apps.FilePicker.implementation;
      new Picker({type:'image',current:source||'',callback:path=>{
        if(!sheet.isEditable)return;
        editPortrait(sheet,path);
      }}).render(true);
      return;
    }
    if(cmd==='reset'){
      source=placeholder;Object.assign(draft,center);
      img.src=portraitSource({img:source,system:actor.system});paint();return;
    }
    if(cmd==='save'){
      busy=true;
      try{await actor.update({...patch(),...(source!==actor.img?{img:source}:{})})}
      catch(err){ui.notifications.error('No se pudo guardar el retrato.');console.error(err);busy=false;return}
    }
    panel.close();
  };
  panel.addEventListener('close',()=>panel.remove(),{once:true});
  document.body.append(panel);paint();panel.showModal();
}

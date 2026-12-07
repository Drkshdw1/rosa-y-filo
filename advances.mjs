import {books, moveCatalog, nativeMoves, transferable} from './books.mjs';
import {stats, esc} from './rules.mjs';
import {choose, button} from './choices.mjs';

const titles = {own:'Aprender un movimiento propio', other:'Aprender un movimiento de cualquier arquetipo', stat:'Subir un atributo', switch:'Cambiar de arquetipo', end:'Vivir feliz para siempre'};
const history = s => s.history ? s.history.split('|') : [];
const cost = s => s.short ? 3 : 5;
const fixed = (book, key) => book.base.includes(key) || Object.hasOwn(book.refs,key);

function eligible(s, kind) {
  const log = history(s);
  const current = log.slice(log.findLastIndex(entry => entry.startsWith('switch.')) + 1);
  if (!books[s.book] || s.pending || s.xp < cost(s) || current.includes('end') || current.includes('switch')) return false;
  if (kind === 'switch' || kind === 'end') return current.length >= 5;
  return Object.hasOwn(titles,kind) && current.filter(entry => entry.split('.')[0] === kind).length < 2;
}

export function choices(s, kind) {
  if (!eligible(s,kind)) return [];
  if (kind === 'end') return ['end'];
  if (kind === 'stat') return Object.keys(stats).filter(key => s.stats[key] < 3);
  if (kind === 'switch') return Object.keys(books).filter(key => key !== s.book);
  const owned = new Set(nativeMoves(s));
  return Object.keys(moveCatalog).filter(key => {
    if (owned.has(key) || s.learned?.[key]) return false;
    return moveCatalog[key].book === s.book || (kind === 'other' && transferable(key));
  });
}

export function carryOptions(s, destination) {
  return nativeMoves(s).filter(key => transferable(key) && !fixed(books[destination],key));
}

export function purchase(s, kind, key, keep = '') {
  if (!choices(s,kind).includes(key)) return null;
  let entry = kind;
  const patch = {'system.xp': s.xp - cost(s)};
  if (kind === 'switch') {
    if (keep && !carryOptions(s,key).includes(keep)) return null;
    Object.assign(patch, {'system.book':key, 'system.pending':true, 'system.shifted':false,
      'system.feral':1, 'system.feelings':1, 'system.tradition':1, 'system.distribution':0,
      'system.first':'d', 'system.second':'g', 'system.mod':0, 'system.permanent':0});
    for (const gift of Object.keys(s.gifts)) patch['system.gifts.'+gift] = false;
    for (const move of Object.keys(moveCatalog)) patch['system.learned.'+move] = move === keep;
    for (const aspect of Object.keys(s.aspects ?? {})) patch['system.aspects.'+aspect] = false;
    entry = [kind,key,keep].join('.');
  } else if (kind === 'stat') {
    patch['system.stats.'+key] = s.stats[key]+1;
    entry += '.'+key;
  } else if (kind !== 'end') {
    const local = moveCatalog[key].book === s.book;
    patch['system.'+(local ? 'gifts.' : 'learned.')+key] = true;
    entry += '.'+key;
  }
  patch['system.history'] = [...history(s),entry].join('|');
  return patch;
}

function record(entry) {
  const [kind,key,keep] = entry.split('.');
  const detail = kind === 'stat' ? stats[key] : kind === 'switch' ? books[key]?.name : moveCatalog[key]?.name;
  return [titles[kind], detail, moveCatalog[keep]?.name].filter(Boolean).map(esc).join(' · ');
}

export function progress(s) {
  const rows = Object.entries(titles).map(([kind,title]) =>
    '<article>'+title+' <button type="button" data-action="buy" data-key="'+kind+'" '+(choices(s,kind).length ? '' : 'disabled')+'>Gastar '+cost(s)+' PX</button></article>'
  ).join('');
  return '<h3>Avances · '+s.xp+' PX</h3><label><input type="checkbox" name="system.short" '+(s.short?'checked':'')+'> Partida única (3 PX)</label><p>Tras cinco avances puedes cambiar de arquetipo o cerrar tu arco.</p>'+rows+'<h3>Historial</h3><ol>'+history(s).map(e=>'<li>'+record(e)+'</li>').join('')+'</ol><label>Notas sobre movimientos de otros arquetipos<textarea name="system.story.foreign">'+esc(s.story.foreign)+'</textarea></label>';
}

function dropdown(dialog, label, entries) {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const field = document.createElement('select');
  for (const [value,name] of entries) field.add(new Option(name,value));
  wrapper.append(field);
  dialog.append(wrapper);
  return field;
}

export function chooseAdvance(s, kind) {
  const keys = choices(s,kind);
  if (!keys.length) return null;
  return choose(titles[kind], (dialog, confirm) => {
    dialog.classList.add('rf-advance');
    const initial = [['','Elige una opción…']];
    let field, retained;
    if (kind !== 'end') field = dropdown(dialog,kind === 'switch' ? 'Nuevo arquetipo' : kind === 'stat' ? 'Atributo' : 'Movimiento',
      initial.concat(keys.map(key => [key,kind === 'switch' ? books[key].name : kind === 'stat' ? stats[key]+' · '+s.stats[key]+' → '+(s.stats[key]+1) : books[moveCatalog[key].book].name+' · '+moveCatalog[key].name])));
    if (kind === 'switch') retained = dropdown(dialog,'Movimiento del arquetipo anterior que conservas',[['','Ninguno']]);
    const preview = document.createElement('p');
    const submit = button('Confirmar · '+cost(s)+' PX',()=>confirm({key:field?.value ?? 'end',keep:retained?.value ?? ''}));
    function refresh() {
      const key = field?.value;
      submit.disabled = Boolean(field && !key);
      if (retained) {
        retained.length = 1;
        retained.disabled = !key;
        if (key) for (const move of carryOptions(s,key)) retained.add(new Option(moveCatalog[move].name,move));
      }
      preview.textContent = kind === 'switch' ? 'Después elegirás los atributos y dos movimientos iniciales del nuevo arquetipo. Tus hilos y condiciones se conservan.' : moveCatalog[key]?.description ?? '';
    }
    field?.addEventListener('change',refresh);
    dialog.append(preview,submit);
    refresh();
  });
}

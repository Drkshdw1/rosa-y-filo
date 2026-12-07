import {bookPortrait} from './portrait.mjs';
import {books,active} from './books.mjs';
import {moves,stats} from './rules.mjs';

export function availableStats(system, key) {
  const ordinary = moves[key]?.[1] ?? '';
  const known = active(system);
  const options = new Set(ordinary);
  if (key === 'read' && known.includes('tracker')) options.add('h');
  if (key === 'fight' && known.includes('witchfire')) options.add('s');
  if (key === 'entice' && known.includes('nerd')) options.add('w');
  return [...options];
}

export function choose(title, fill) {
  const dialog = document.createElement('dialog');
  dialog.className = 'rf-choice';
  dialog.setAttribute('aria-label', title);
  const heading = document.createElement('h2');
  heading.textContent = title;
  dialog.append(heading);
  return new Promise(resolve => {
    let choice = null;
    const select = key => { choice = key; dialog.close(); };
    fill(dialog, select);
    const cancel = button('Cancelar', () => dialog.close());
    dialog.append(cancel);
    dialog.addEventListener('close', () => { dialog.remove(); resolve(choice); }, {once:true});
    document.body.append(dialog);
    dialog.showModal();
  });
}

export function button(label, action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = label;
  node.addEventListener('click', action);
  return node;
}

export function chooseRoll(system, key) {
  const options = availableStats(system, key);
  if(options.length === 1) return {stat:options[0]};
  return choose(moves[key][0], (dialog, select) => {
    const prompt = document.createElement('p');
    prompt.textContent = options.length>1?'¿Con qué atributo tiras?':'Confirma tu tirada.';
    dialog.append(prompt);
    for(const option of options) {
      const value = system.stats[option];
      dialog.append(button(stats[option]+' '+(value>=0?'+':'')+value, () =>
        select({stat:option})
      ));
    }
  });
}

export function chooseBook(current) {
  return choose('Elegir arquetipo', (dialog, select) => {
    const list = document.createElement('nav');
    list.setAttribute('aria-label', 'Arquetipos disponibles');
    const details = document.createElement('section');
    let preview = current || Object.keys(books)[0];
    const confirm = button('Elegir', () => select(preview));
    function show(key) {
      preview = key;
      const book = books[key];
      details.innerHTML = '<img class="rf-book-portrait" alt="" src="'+bookPortrait(key)+'"><h3>'+book.name+'</h3><p>'+book.intro+'</p><h4>Movimientos incluidos</h4>';
      function entry([name, description]) {
        const p = document.createElement('p'), strong = document.createElement('strong');
        strong.textContent = name;
        p.append(strong, ' · '+description);
        details.append(p);
      }
      for(const move of book.base) entry([moves[move][0],moves[move][3]]);
      Object.values(book.refs).forEach(entry);
      const heading = document.createElement('h4');
      heading.textContent = 'Movimientos a elección';
      details.append(heading);
      Object.values(book.options).forEach(entry);
      confirm.textContent = 'Elegir '+book.name;
      confirm.disabled = key === current;
      for(const item of list.children) item.setAttribute('aria-pressed',String(item.dataset.key===key));
      details.scrollTop=0;
    }
    for(const [key,book] of Object.entries(books)){
      const item=button(book.name,()=>show(key));
      item.dataset.key=key;
      list.append(item);
    }
    const note=document.createElement('p');
    note.textContent=current?'El cambio conservará los atributos actuales.':'Después de confirmar, solo el GM podrá cambiar este arquetipo.';
    dialog.append(list,details,note,confirm);
    show(preview);
  });
}

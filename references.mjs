const recovery = [
  ['read', 'Ira', 'Rompe algo importante para ti o para alguien querido.'],
  ['fight', 'Miedo', 'Huye dejando atrás algo importante.'],
  ['care', 'Culpa', 'Sacrifica algo importante para castigarte por lo que hiciste.'],
  ['defy', 'Desesperanza', 'Entrégate al placer o a la evasión cuando te reclama una responsabilidad.'],
  ['entice', 'Inseguridad', 'Enfréntate al objeto de tus celos para demostrar tu valía, sin plan ni consejo.']
];

function recoveryRow([key, name, rule], marked) {
  const active = Boolean(marked[key]);
  return `<li class="rf-emotion emotion-${key}${active ? ' is-marked' : ''}">
    <strong>${name}</strong><span>${rule}</span>${active ? '<b class="rf-marked">Marcada</b>' : ''}
  </li>`;
}

function stagger(count) {
  const choices = [
    '<b>Arremete.</b> Provoca a alguien cuya opinión te importa para que actúe de forma imprudente o dañina. Aprovecha un hilo sobre esa persona si tienes uno.',
    '<b>Vacila.</b> Tropiezas o dudas y das una oportunidad a la oposición.',
    '<b>Aguanta.</b> Encajas el golpe y marcas dos condiciones.'
  ];
  const severe = count >= 4;
  return `<section class="rf-rule rf-stagger">
    <header class="rf-rule-title"><h3>Tambalearse</h3><span>${count} ${count === 1 ? 'condición' : 'condiciones'}</span></header>
    <p>Cuando sufres un golpe físico o emocional demoledor, elige una respuesta.</p>
    ${severe ? '<ul class="rf-options"><li>Quedas indefensa durante el resto de la escena.</li><li>Sufres una humillación y la noticia se difundirá.</li><li>Eliges <b>dos</b> de las tres respuestas de abajo.</li></ul>' : ''}
    <ul class="rf-options">${choices.map(text => '<li>'+text+'</li>').join('')}</ul>
  </section>`;
}

export function reminders(system) {
  const marked = system.conditions;
  const count = recovery.filter(([key]) => marked[key]).length;
  return `<details class="rf-reference"><summary>Reacciones y condiciones</summary>
    ${stagger(count)}
    <section class="rf-rule rf-kiss">
      <header class="rf-rule-title"><h3>Un beso en peligro <button type="button" class="rf-kiss-button" data-action="kiss" aria-label="Celebrar el beso con toda la mesa" title="Celebrar el beso con toda la mesa">♥</button></h3><span>+1</span></header>
      <p>Por fin os besáis tras un periodo de tensión y todas deseáis ese beso. Durante el resto de la escena, cada participante gana <strong>+1 para ponerse a salvo y proteger a las demás</strong>.</p>
    </section>
    <section class="rf-rule rf-recovery"><header class="rf-rule-title"><h3>Despejar condiciones</h3></header>
      <ul class="rf-emotions">${recovery.map(entry=>recoveryRow(entry,marked)).join('')}</ul>
    </section>
  </details>`;
}

export const truths = `<section class="rf-rule rf-truths">
  <header class="rf-rule-title"><h3>Verdades de corazón y espada</h3></header>
  <div class="rf-truth-grid"><div><h4><span aria-hidden="true">♥</span> Al prenderte</h4>
    <p>Di por qué te has prendado de esa persona y dale un hilo sobre ti. Responde en Vínculos.</p>
    <blockquote>¿Qué has hecho que crees que desaprobaría?</blockquote></div>
    <div><h4><span aria-hidden="true">⚔</span> Al calar en combate</h4>
    <p>Durante un enfrentamiento físico puedes hacer <strong>una pregunta adicional</strong>, incluso con 6−.</p>
    <blockquote>¿Qué despierta tu lado salvaje?<br>¿Qué podría hacer para que me besaras?</blockquote></div></div>
</section>`;

const channel = 'system.tsl-rosa';
const colors = ['#ff3e73', '#ffa1bd', '#ff6588', '#ffcad9', '#ec345b'];
let overlay;

function showFireworks() {
  if (overlay) return;
  const layer = document.createElement('div');
  layer.className = 'rf-kiss-fireworks';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  overlay = layer;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bursts = reduced ? [[50, 42]] : [[28, 50], [70, 32], [43, 26], [57, 55], [31, 33]];
  bursts.forEach(([x, y], burst) => {
    const count = reduced ? 1 : 22;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.textContent = ['♥', '✦', '✧'][i % 3];
      spark.style.left = x + '%';
      spark.style.top = y + '%';
      spark.style.color = colors[(burst + i) % colors.length];
      spark.style.fontSize = (reduced ? 48 : 12 + Math.random() * 18) + 'px';
      layer.append(spark);
      const angle = 2 * Math.PI * i / count;
      const radius = Math.min(innerWidth, innerHeight) * (0.08 + Math.random() * 0.13);
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      const frames = reduced ? [{opacity: 0}, {opacity: 1}, {opacity: 0}] : [
        {opacity: 0, transform: 'translate(0,0) scale(.3)'},
        {opacity: 1, offset: .15},
        {opacity: 0, transform: 'translate(' + dx + 'px,' + (dy + 18) + 'px) scale(1.15)'}
      ];
      spark.animate(frames, {duration: reduced ? 1200 : 1550, delay: burst * 590, easing: 'ease-out', fill: 'both'});
    }
  });
  setTimeout(() => { layer.remove(); overlay = null; }, reduced ? 1250 : 4000);
}

export function celebrateKiss() {
  if (overlay) return;
  showFireworks();
  game.socket.emit(channel, {type: 'kiss', sender: game.user.id});
}

export function listenForKisses() {
  game.socket?.on(channel, message => {
    if (message?.type === 'kiss' && message.sender !== game.user.id) showFireworks();
  });
}

// Фон день/ночь и снег. Живут вне <body>, поэтому переживают вход в редактор.
(() => {
const get = k => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
const put = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch {} };
const make = (tag, cls, parent = document.documentElement) => { const n = document.createElement(tag); n.className = cls; parent.append(n); return n; };
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MOON = icon('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>');
const SUN = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>');
const FLAKE = icon('<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3 11l3.5-1L6 6.5M21 13l-3.5 1 .5 3.5M3 13l3.5 1-.5 3.500M21 11l-3.500-1 .5-3.5"/>');

make('div','bg bg-day'); const nightBg = make('div','bg bg-night');
const canvas = make('canvas','snow'), ctx = canvas.getContext('2d');
const bar = make('div','fabs');
const themeBtn = make('button','fab',bar), snowBtn = make('button','fab',bar);
themeBtn.type = snowBtn.type = 'button';

let night = get('fx-night'), snow = get('fx-snow'), flakes = [], frame = 0, last = 0;
function theme(){
  nightBg.style.opacity = night ? 1 : 0;
  themeBtn.innerHTML = night ? SUN : MOON;
  themeBtn.title = night ? 'Включить день' : 'Включить ночь';
  themeBtn.setAttribute('aria-label', themeBtn.title);
}
// мягкая снежинка рисуется один раз и переиспользуется
const sprite = document.createElement('canvas'); sprite.width = sprite.height = 16;
const s = sprite.getContext('2d'), g = s.createRadialGradient(8,8,0,8,8,8);
g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)');
s.fillStyle = g; s.fillRect(0,0,16,16);
function resize(){
  canvas.width = innerWidth; canvas.height = innerHeight;
  flakes = Array.from({length: Math.min(110, Math.round(innerWidth / 12))}, () =>
    ({x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 3 + Math.random() * 7, p: Math.random() * 6}));
}
function tick(t){
  frame = requestAnimationFrame(tick);
  if (t - last < 32) return;               // около 30 кадров в секунду
  const dt = Math.min(t - last, 60) / 1000; last = t;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const f of flakes){
    f.y += (12 + f.r * 5) * dt; f.x += Math.sin(t / 1400 + f.p) * 12 * dt;
    if (f.y > canvas.height){ f.y = -f.r; f.x = Math.random() * canvas.width; }
    ctx.drawImage(sprite, f.x, f.y, f.r, f.r);
  }
}
function weather(){
  cancelAnimationFrame(frame);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (snow) frame = requestAnimationFrame(tick);
  snowBtn.innerHTML = FLAKE;
  snowBtn.classList.toggle('active', snow);
  snowBtn.setAttribute('aria-pressed', snow);
  snowBtn.title = snow ? 'Выключить снег' : 'Включить снег';
  snowBtn.setAttribute('aria-label', snowBtn.title);
}
themeBtn.onclick = () => { night = !night; put('fx-night', night); theme(); };
snowBtn.onclick = () => { snow = !snow; put('fx-snow', snow); weather(); };
addEventListener('resize', resize);
resize(); theme(); weather();
})();

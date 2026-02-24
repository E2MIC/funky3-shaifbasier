(() => {
  const $ = (s) => document.querySelector(s);
  const bg = $('#bg');
  const ctx = bg.getContext('2d');
  const spinner = $('#spinner');
  const stage = $('#stage');

  const fpsEl = $('#fps');
  const comboEl = $('#combo');
  const modeEl = $('#mode');
  const clockEl = $('#clock');
  const yearEl = $('#year');
  const scoreEl = $('#score');

  yearEl.textContent = new Date().getFullYear();

  function tickClock(){
    const d = new Date();
    const hh = String(d.getHours()).padStart(2,'0');
    const mm = String(d.getMinutes()).padStart(2,'0');
    clockEl.textContent = `${hh}:${mm}`;
  }
  tickClock();
  setInterval(tickClock, 20_000);

  // Starfield
  let w = 0, h = 0, stars = [];
  function resize(){
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = bg.width = Math.floor(innerWidth * dpr);
    h = bg.height = Math.floor(innerHeight * dpr);
    bg.style.width = innerWidth + 'px';
    bg.style.height = innerHeight + 'px';

    const count = Math.floor(Math.min(1200, Math.max(300, innerWidth * innerHeight / 4200)));
    stars = Array.from({length: count}, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: Math.random() * 1.7 + 0.2,
      c: Math.random() < 0.5 ? 'rgba(0,229,255,' : 'rgba(255,43,214,'
    }));
  }
  addEventListener('resize', resize);
  resize();

  let mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  let combo = 0;
  let score = 0;
  let chaos = 0.35;
  let speed = 0.55;
  let glow = 0.75;
  let flipped = false;

  const kSpeed = $('#kSpeed');
  const kGlow = $('#kGlow');
  const kChaos = $('#kChaos');

  function syncKnobs(){
    speed = Number(kSpeed.value)/100;
    glow = Number(kGlow.value)/100;
    chaos = Number(kChaos.value)/100;
    stage.style.background = `
      radial-gradient(${560+520*chaos}px ${240+260*chaos}px at ${50+mx*10}% ${40+my*8}%, rgba(0,229,255,${0.06+0.22*glow}), transparent 70%),
      radial-gradient(${520+520*chaos}px ${240+260*chaos}px at ${50-mx*10}% ${62-my*8}%, rgba(255,43,214,${0.06+0.22*(1-glow)}), transparent 70%)
    `;
  }
  ;[kSpeed,kGlow,kChaos].forEach(k => k.addEventListener('input', syncKnobs));
  syncKnobs();

  function bump(){
    combo++;
    score += 7 + combo;
    comboEl.textContent = String(combo);
    scoreEl.textContent = String(score).padStart(3,'0');
    modeEl.textContent = combo > 15 ? 'GOD' : (combo > 7 ? 'HYPER' : 'HOT');
    document.body.animate([{transform:'scale(1)'},{transform:'scale(1.01)'},{transform:'scale(1)'}],{duration:360});
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const a = btn.dataset.action;
    if (a === 'boost') bump();
    if (a === 'glitch') {
      combo+=2; bump();
      document.body.style.filter = `hue-rotate(${(combo*18)%360}deg)`;
      setTimeout(()=>{document.body.style.filter='';}, 220);
    }
    if (a === 'flip') {
      flipped = !flipped;
      spinner.style.transform = (spinner.style.transform || '') + ` rotateX(${flipped?180:0}deg)`;
    }
  });

  // FPS
  let last = performance.now();
  let frames = 0;

  function draw(t){
    frames++;
    const dt = t - last;
    if (dt > 650) {
      fpsEl.textContent = String(Math.round(frames * 1000 / dt));
      frames = 0;
      last = t;
    }

    // Stars
    ctx.clearRect(0,0,w,h);
    const sp = 0.35 + speed*0.9 + (Math.abs(mx)+Math.abs(my))*0.45;
    for (const s of stars) {
      s.y += (0.6 + s.s) * sp;
      s.x += (mx*0.85) * s.s;
      if (s.y > h + 10) { s.y = -10; s.x = Math.random() * w; }
      if (s.x > w + 10) s.x = -10;
      if (s.x < -10) s.x = w + 10;
      const a = 0.2 + 0.7*s.s/2;
      ctx.fillStyle = s.c + (a*glow) + ')';
      ctx.fillRect(s.x, s.y, s.s*2, s.s*2);
    }

    // 3D spinner
    const rx = 12 + my * -10 + Math.sin(t*0.0013)*10*chaos;
    const ry = mx * 22 + t*0.01*(0.3+speed);
    spinner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();

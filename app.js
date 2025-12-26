(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);

  // -----------------------
  // NAV (bulletproof)
  // -----------------------
  const pages = () => Array.from(document.querySelectorAll('section.page[id]')).map(s => s.id);

  function show(id){
    const p = pages();
    const target = p.includes(id) ? id : (p.includes('home') ? 'home' : (p[0] || 'home'));
    const el = byId(target);
    if(!el) return;

    document.querySelectorAll('section.page').forEach(s => {
      s.classList.remove('active');
      s.setAttribute('aria-hidden','true');
    });
    el.classList.add('active');
    el.setAttribute('aria-hidden','false');

    try { location.hash = '#' + target; } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // page hooks
    setFxMode(target);
    if(target === 'newyear') startNewYear();
    if(target === 'resolutions') renderResolutions();
    if(target === 'capsule') renderCapsules();
    if(target === 'game') resizeGame();
    if(target === 'secret') renderSecret();
  }
  window.show = show;

  document.addEventListener('click', (e) => {
    const go = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
    if(go){
      e.preventDefault();
      e.stopPropagation();
      show(go.getAttribute('data-go'));
      return;
    }
  }, true);

  // -----------------------
  // FX (snow + lights)
  // -----------------------
  const fx = byId('fx');
  const fxc = fx ? fx.getContext('2d') : null;

  let fxW=0, fxH=0;
  let snow = [];
  let fxMode = { lights:true };

  function setFxMode(pageId){
    // If you ever want lights off on specific pages, do it here.
    // Keeping lights on globally looks more "Christmas", but we can selectively hide.
    fxMode.lights = (pageId !== 'resolutions'); // requested before: no lights on resolutions
  }

  function fxResize(){
    if(!fx || !fxc) return;
    fxW = fx.width = Math.floor(window.innerWidth * Math.min(devicePixelRatio, 2));
    fxH = fx.height = Math.floor(window.innerHeight * Math.min(devicePixelRatio, 2));
    fx.style.width = '100%';
    fx.style.height = '100%';

    // Build layered snow
    const count = Math.floor((window.innerWidth * window.innerHeight) / 18000) * 180;
    snow = Array.from({length: Math.max(260, Math.min(1400, count))}).map((_,i) => {
      const layer = (i % 3) + 1;
      return {
        x: Math.random() * fxW,
        y: Math.random() * fxH,
        r: layer === 1 ? rand(0.9, 1.6) : (layer === 2 ? rand(1.4, 2.4) : rand(2.2, 3.6)),
        v: layer === 1 ? rand(0.35, 0.75) : (layer === 2 ? rand(0.65, 1.25) : rand(1.05, 1.85)),
        dx: layer === 1 ? rand(-0.12, 0.12) : (layer === 2 ? rand(-0.22, 0.22) : rand(-0.35, 0.35)),
        layer
      };
    });
  }

  function drawLights(t){
    if(!fxc || !fxMode.lights) return;

    const y = Math.floor(fxH * 0.06);
    const amp = Math.floor(fxH * 0.02);
    const step = Math.floor(fxW / 18);

    // Garland wire
    fxc.save();
    fxc.globalAlpha = 0.45;
    fxc.strokeStyle = 'rgba(255,255,255,.25)';
    fxc.lineWidth = Math.max(2, fxW * 0.0015);
    fxc.beginPath();
    for(let x=0; x<=fxW; x+=step){
      const yy = y + Math.sin((x/step)*0.75 + t*0.0012) * amp;
      if(x===0) fxc.moveTo(x, yy); else fxc.lineTo(x, yy);
    }
    fxc.stroke();
    fxc.restore();

    // Bulbs
    const colors = [
      'rgba(231,183,95,.95)',
      'rgba(177,18,58,.95)',
      'rgba(255,255,255,.90)',
      'rgba(12,59,46,.95)'
    ];

    for(let i=0; i<=18; i++){
      const x = i*step;
      const yy = y + Math.sin(i*0.75 + t*0.002) * amp;
      const c = colors[i % colors.length];
      const pulse = 0.55 + Math.sin(t*0.004 + i)*0.22;

      fxc.save();
      fxc.globalAlpha = 0.22 + pulse*0.15;
      fxc.fillStyle = c;
      fxc.beginPath();
      fxc.arc(x, yy, Math.max(14, fxW*0.008), 0, Math.PI*2);
      fxc.fill();
      fxc.restore();

      fxc.save();
      fxc.globalAlpha = 0.95;
      fxc.fillStyle = c;
      fxc.beginPath();
      fxc.arc(x, yy, Math.max(4, fxW*0.0022), 0, Math.PI*2);
      fxc.fill();
      fxc.restore();
    }
  }

  function fxTick(t){
    if(!fxc) return;

    // Clear with slight transparency to soften
    fxc.clearRect(0,0,fxW,fxH);

    // Snow
    for(const s of snow){
      s.y += s.v;
      s.x += s.dx + Math.sin((t*0.001) + s.y*0.002) * (s.layer * 0.08);

      if(s.y > fxH + 10){ s.y = -10; s.x = Math.random() * fxW; }
      if(s.x < -10) s.x = fxW + 10;
      if(s.x > fxW + 10) s.x = -10;

      fxc.save();
      fxc.globalAlpha = s.layer === 1 ? 0.35 : (s.layer === 2 ? 0.55 : 0.80);
      fxc.fillStyle = 'rgba(255,255,255,.95)';
      fxc.beginPath();
      fxc.arc(s.x, s.y, s.r, 0, Math.PI*2);
      fxc.fill();
      fxc.restore();
    }

    // Lights
    drawLights(t);

    requestAnimationFrame(fxTick);
  }

  function rand(a,b){ return a + Math.random()*(b-a); }

  // -----------------------
  // Little Truths
  // -----------------------
  const truths = [
    { t1:'You’re my favorite calm.', t2:'Not because life is easy, but because you make it feel survivable and worth it.' },
    { t1:'I love your mind.', t2:'The way you think, the way you notice, the way you grow. It’s attractive in the real way.' },
    { t1:'You feel like home.', t2:'Not a place. A person. The kind I’m proud to choose.' },
    { t1:'Your kindness is rare.', t2:'It’s not soft. It’s strong. And I see it in everything you do.' },
    { t1:'I’m grateful for you.', t2:'Not in a “cute line” way. In a “my life is better because you exist” way.' },
    { t1:'You are my gift.', t2:'Christmas just gave me an excuse to say it louder.' },
  ];

  function addTruth(){
    const area = byId('truthArea');
    if(!area) return;
    const pick = truths[Math.floor(Math.random()*truths.length)];

    const div = document.createElement('div');
    div.className = 'truth';
    div.innerHTML = `<div class="t1">${escapeHtml(pick.t1)}</div><div class="t2">${escapeHtml(pick.t2)}</div>`;
    area.prepend(div);

    // keep it tidy
    while(area.children.length > 6) area.removeChild(area.lastElementChild);
  }

  // -----------------------
  // 3D Card open/close + Print
  // -----------------------
  function initCard(){
    const card = byId('card3d');
    const openBtn = byId('flipCard');
    const closeBtn = byId('closeCard');
    const printBtn = byId('printCard');
    const inner = byId('card3dInner');

    if(openBtn && card) openBtn.onclick = () => card.classList.add('open');
    if(closeBtn && card) closeBtn.onclick = () => card.classList.remove('open');
    if(printBtn) printBtn.onclick = () => window.print();

    // subtle parallax tilt on mouse
    if(card && inner){
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width - 0.5;
        const cy = (e.clientY - r.top) / r.height - 0.5;
        inner.style.transform = card.classList.contains('open')
          ? `rotateY(180deg) rotateX(${(-cy*4).toFixed(2)}deg) rotateZ(${(cx*2).toFixed(2)}deg)`
          : `rotateY(0deg) rotateX(${(-cy*4).toFixed(2)}deg) rotateZ(${(cx*2).toFixed(2)}deg)`;
      });
      card.addEventListener('mouseleave', () => { inner.style.transform = ''; });
    }
  }

  // -----------------------
  // NEW YEAR Countdown (to 2026-01-01 local time)
  // -----------------------
  let nyTimer = null;
  function startNewYear(){
    const el = byId('nyCountdown');
    if(!el) return;

    const target = new Date('2026-01-01T00:00:00');
    const pad = (n) => String(n).padStart(2,'0');

    const tick = () => {
      const now = new Date();
      let ms = target.getTime() - now.getTime();
      if(ms <= 0){
        el.textContent = '🎆 It’s 2026.';
        return;
      }
      const s = Math.floor(ms/1000);
      const d = Math.floor(s/86400);
      const h = Math.floor((s%86400)/3600);
      const m = Math.floor((s%3600)/60);
      const ss = s%60;
      el.textContent = `${d}d ${pad(h)}h ${pad(m)}m ${pad(ss)}s`;
    };

    tick();
    if(nyTimer) clearInterval(nyTimer);
    nyTimer = setInterval(tick, 1000);
  }

  function celebrate(){
    const note = byId('nyNote');
    if(note) note.textContent = '🎇 One more year. Same love. Bigger future.';
    confettiBurst(32);
  }

  // -----------------------
  // RESOLUTIONS (3 + daily tracking + map + motivation)
  // -----------------------
  const RES_KEY = 'iiah_res_2026_v1';
  const TRACK_KEY = 'iiah_track_2026_v1';
  const PIN_KEY = 'iiah_motivation_pin_v1';

  const motivation = [
    'Your future self is built by tiny choices, repeated without drama.',
    'Peace is a standard, not a reward. Protect it like it matters.',
    'Consistency beats intensity. Every time.',
    'Your mind is a garden. Water what you want to grow.',
    'You don’t need perfect. You need real and repeated.',
    'Soft heart. Strong boundaries. That’s the winning combo.',
    'You’re allowed to outgrow what used to fit.',
  ];

  function loadRes(){
    try { return JSON.parse(localStorage.getItem(RES_KEY) || '{}') || {}; } catch { return {}; }
  }
  function saveResObj(obj){
    localStorage.setItem(RES_KEY, JSON.stringify(obj || {}));
  }
  function loadTrack(){
    try { return JSON.parse(localStorage.getItem(TRACK_KEY) || '{}') || {}; } catch { return {}; }
  }
  function saveTrack(obj){
    localStorage.setItem(TRACK_KEY, JSON.stringify(obj || {}));
  }
  function ymd(d){
    const yy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const dd = String(d.getDate()).padStart(2,'0');
    return `${yy}-${mm}-${dd}`;
  }

  function renderResolutions(){
    const r1 = byId('r1'), r2 = byId('r2'), r3 = byId('r3');
    const todayChecks = byId('todayChecks');
    const saved = byId('resSavedMsg');

    const obj = loadRes();
    if(r1) r1.value = obj.r1 || '';
    if(r2) r2.value = obj.r2 || '';
    if(r3) r3.value = obj.r3 || '';

    const labels = [obj.r1 || 'Resolution 1', obj.r2 || 'Resolution 2', obj.r3 || 'Resolution 3'];
    const track = loadTrack();
    const today = ymd(new Date());

    if(todayChecks){
      todayChecks.innerHTML = '';
      for(let i=0;i<3;i++){
        const key = `${today}:${i}`;
        const checked = track[key] === 1;
        const row = document.createElement('div');
        row.className = 'checkRow';
        row.innerHTML = `
          <label>
            <input type="checkbox" data-res-check="${i}" ${checked ? 'checked':''}/>
            <span>${escapeHtml(labels[i])}</span>
          </label>
          <span class="smallMuted">${today}</span>
        `;
        todayChecks.appendChild(row);
      }
    }

    // render map
    renderMap();

    // pinned motivation
    const pinned = localStorage.getItem(PIN_KEY) || '';
    const mp = byId('motivationPinned');
    if(mp) mp.textContent = pinned ? `Pinned: “${pinned}”` : '';
  }

  function renderMap(){
    const map = byId('resMap');
    if(!map) return;

    const track = loadTrack();

    // Build 2026 daily intensity (0..3)
    const start = new Date('2026-01-01T00:00:00');
    const end   = new Date('2026-12-31T00:00:00');

    // Align to Sunday start like GitHub (optional)
    const s = new Date(start);
    const dow = s.getDay(); // 0=Sun
    s.setDate(s.getDate() - dow);

    map.innerHTML = '';

    const day = new Date(s);
    const days = [];
    while(day <= end || day.getDay() !== 0){
      const keyDate = ymd(day);
      let n = 0;
      for(let i=0;i<3;i++){
        if(track[`${keyDate}:${i}`] === 1) n++;
      }
      days.push({ date:keyDate, n });
      day.setDate(day.getDate()+1);
      if(day > end && day.getDay() === 0) break;
    }

    // 53 weeks x 7 days grid flattened into columns
    // We'll render as columns: each column is a week, and we fill 7 rows.
    // But CSS is 53 columns of tiny squares, so we fill row-major with correct ordering.
    // We'll push by week then day.
    const startIdx = 0;
    const totalWeeks = 53;
    for(let w=0; w<totalWeeks; w++){
      for(let d=0; d<7; d++){
        const idx = w*7 + d;
        const cell = document.createElement('div');
        cell.className = 'day';
        const info = days[idx];
        if(info){
          if(info.n === 1) cell.classList.add('lv1');
          if(info.n === 2) cell.classList.add('lv2');
          if(info.n >= 3) cell.classList.add('lv3');
          cell.title = `${info.date} • completed: ${info.n}/3`;
        } else {
          cell.title = '';
        }
        map.appendChild(cell);
      }
    }
  }

  function bindResolutionControls(){
    const save = byId('saveRes');
    const mark = byId('markToday');
    const msg  = byId('resSavedMsg');

    if(save){
      save.onclick = () => {
        const obj = {
          r1: (byId('r1')?.value || '').trim(),
          r2: (byId('r2')?.value || '').trim(),
          r3: (byId('r3')?.value || '').trim()
        };
        saveResObj(obj);
        if(msg) msg.textContent = 'Saved.';
        renderResolutions();
      };
    }

    // Mark Today: uses checkboxes state
    if(mark){
      mark.onclick = () => {
        const track = loadTrack();
        const today = ymd(new Date());
        const checks = Array.from(document.querySelectorAll('[data-res-check]'));
        checks.forEach((c) => {
          const i = Number(c.getAttribute('data-res-check'));
          track[`${today}:${i}`] = c.checked ? 1 : 0;
        });
        saveTrack(track);
        if(msg) msg.textContent = 'Tracked for today.';
        renderResolutions();
      };
    }

    // live checkbox update (optional)
    document.addEventListener('change', (e) => {
      const box = e.target && e.target.getAttribute ? e.target.getAttribute('data-res-check') : null;
      if(box === null) return;
      // no auto-save, we use Mark Today so it feels intentional
    }, true);

    // motivation
    const tap = byId('motivationTap');
    const text = byId('motivationText');
    const pin = byId('motivationPin');
    const pinned = byId('motivationPinned');

    if(tap && text){
      tap.onclick = () => {
        const q = motivation[Math.floor(Math.random()*motivation.length)];
        text.textContent = q;
      };
    }
    if(pin && text && pinned){
      pin.onclick = () => {
        const q = (text.textContent || '').trim();
        if(!q) return;
        localStorage.setItem(PIN_KEY, q);
        pinned.textContent = `Pinned: “${q}”`;
        confettiBurst(14);
      };
    }
  }

  // -----------------------
  // TIME CAPSULE VAULT (Valentine, Birthday 02/16, Christmas 2026)
  // -----------------------
  const CAP_OPEN_KEY = 'iiah_caps_open_v1';

  const capsules = [
    {
      id:'valentine',
      title:'Valentine’s Day',
      date:'2026-02-14T00:00:00',
      label:'Unlocks Feb 14, 2026',
      giftTitle:'For Valentine’s Day',
      giftBody:[
        'Today isn’t about a holiday. It’s about you.',
        'I love you in the everyday ways: in patience, in protection, in presence.',
        'You’re my favorite person to come home to, even when “home” is just a moment together.',
        'Iiah, I love you. Softly. Loudly. Permanently.'
      ]
    },
    {
      id:'birthday',
      title:'Your Birthday',
      date:'2026-02-16T00:00:00',
      label:'Unlocks 02/16/2026',
      giftTitle:'Happy Birthday, my love',
      giftBody:[
        'You deserve a year that loves you back.',
        'I want to celebrate you the way you deserve: with attention, tenderness, and pride.',
        'Your mind is powerful. Your heart is rare. Your future is bright.',
        'I’m grateful you exist, and I’m grateful I get to love you.'
      ]
    },
    {
      id:'xmas2026',
      title:'Next Christmas',
      date:'2026-12-25T00:00:00',
      label:'Unlocks Dec 25, 2026',
      giftTitle:'Merry Christmas, 2026',
      giftBody:[
        'If you’re reading this, we made it another year.',
        'Still loving you. Still choosing you. Still proud of you.',
        'The goal was never perfect. The goal was together.',
        'I love you, Iiah. And I’m not going anywhere.'
      ]
    }
  ];

  function loadCapsOpened(){
    try { return JSON.parse(localStorage.getItem(CAP_OPEN_KEY) || '{}') || {}; } catch { return {}; }
  }
  function saveCapsOpened(obj){
    localStorage.setItem(CAP_OPEN_KEY, JSON.stringify(obj || {}));
  }

  function renderCapsules(){
    const grid = byId('capsGrid');
    if(!grid) return;

    const opened = loadCapsOpened();
    const now = new Date();

    grid.innerHTML = '';
    capsules.forEach((c) => {
      const t = new Date(c.date);
      const unlocked = now.getTime() >= t.getTime();

      const wrap = document.createElement('div');
      wrap.className = 'cap';
      wrap.innerHTML = `
        <div class="capTitle">${escapeHtml(c.title)}</div>
        <div class="capDate">${escapeHtml(c.label)}</div>
        <div class="capLock">
          <div class="state">${unlocked ? 'Unlocked' : 'Locked'}</div>
          <button class="btn ${unlocked ? 'primary' : 'secondary'}" data-cap-open="${c.id}" type="button">
            ${unlocked ? (opened[c.id] ? 'Open Again' : 'Open Gift') : 'See Countdown'}
          </button>
        </div>
        <div class="smallMuted" data-cap-eta="${c.id}"></div>
      `;
      grid.appendChild(wrap);

      // countdown line
      const eta = wrap.querySelector(`[data-cap-eta="${c.id}"]`);
      if(eta){
        eta.textContent = unlocked ? 'It’s time.' : formatEta(t);
      }
    });
  }

  function openCapsule(id){
    const area = byId('capsOpenArea');
    if(!area) return;

    const cap = capsules.find(x => x.id === id);
    if(!cap) return;

    const t = new Date(cap.date);
    const now = new Date();
    if(now.getTime() < t.getTime()){
      area.innerHTML = `<div class="muted">Locked. ${escapeHtml(formatEta(t))}</div>`;
      return;
    }

    const opened = loadCapsOpened();
    opened[id] = 1;
    saveCapsOpened(opened);

    const body = cap.giftBody.map(p => `<p>${escapeHtml(p)}</p>`).join('');
    area.innerHTML = `
      <div class="present">
        <h3 style="margin:0; color:#6e1030;">${escapeHtml(cap.giftTitle)}</h3>
        ${body}
      </div>
    `;
    confettiBurst(26);
  }

  function formatEta(target){
    const now = new Date();
    let ms = target.getTime() - now.getTime();
    if(ms <= 0) return 'Unlocked.';
    const s = Math.floor(ms/1000);
    const d = Math.floor(s/86400);
    const h = Math.floor((s%86400)/3600);
    const m = Math.floor((s%3600)/60);
    return `Unlocks in ${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`;
  }

  // -----------------------
  // GAME: Pop hearts (elite click-to-pop)
  // -----------------------
  const gc = byId('gameCanvas');
  const gctx = gc ? gc.getContext('2d') : null;

  let gW=0, gH=0;
  let gRunning=false, gPaused=false;
  let gHearts=[], gParts=[];
  let gScore=0, gCombo=1, gTime=45;
  let gLast=0, gTimer=null;

  function resizeGame(){
    if(!gc || !gctx) return;
    const r = gc.getBoundingClientRect();
    gc.width = Math.floor(r.width * Math.min(devicePixelRatio, 2));
    gc.height = Math.floor(r.height * Math.min(devicePixelRatio, 2));
    gW = gc.width;
    gH = gc.height;
    drawGame(0);
  }

  function heartPath(ctx,x,y,s){
    ctx.beginPath();
    ctx.moveTo(x, y + s*0.25);
    ctx.bezierCurveTo(x, y, x - s*0.5, y, x - s*0.5, y + s*0.3);
    ctx.bezierCurveTo(x - s*0.5, y + s*0.6, x, y + s*0.75, x, y + s);
    ctx.bezierCurveTo(x, y + s*0.75, x + s*0.5, y + s*0.6, x + s*0.5, y + s*0.3);
    ctx.bezierCurveTo(x + s*0.5, y, x, y, x, y + s*0.25);
    ctx.closePath();
  }

  function spawnHeart(){
    const s = rand(22, 44);
    gHearts.push({
      x: rand(s, gW - s),
      y: gH + s,
      s,
      vy: rand(1.1, 2.1) * Math.min(devicePixelRatio,2),
      vx: rand(-0.25, 0.25) * Math.min(devicePixelRatio,2),
      wob: rand(0.002, 0.006),
      hue: Math.random() < 0.6 ? 'rgba(255,79,163,.95)' : 'rgba(231,183,95,.92)',
      life: 0
    });
  }

  function burst(x,y,base){
    for(let i=0;i<18;i++){
      gParts.push({
        x, y,
        vx: rand(-2.6, 2.6) * Math.min(devicePixelRatio,2),
        vy: rand(-3.6, 1.2) * Math.min(devicePixelRatio,2),
        a: 1,
        r: rand(1.2, 2.8) * Math.min(devicePixelRatio,2),
        c: base
      });
    }
  }

  function popSound(){
    // tiny webaudio pop (best effort)
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      const ac = new AC();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = 520 + Math.random()*220;
      g.gain.value = 0.08;
      o.connect(g); g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + 0.06);
    }catch{}
  }

  function startGame(){
    if(!gc || !gctx) return;
    gRunning=true; gPaused=false;
    gScore=0; gCombo=1; gTime=45;
    gHearts=[]; gParts=[];
    gLast = performance.now();
    for(let i=0;i<6;i++) spawnHeart();
    updateHud();
    if(gTimer) clearInterval(gTimer);
    gTimer = setInterval(() => {
      if(!gRunning || gPaused) return;
      gTime -= 1;
      updateHud();
      if(gTime <= 0){
        gRunning=false;
        byId('gNote').textContent = 'Round over. Your love was… aggressive. I respect it.';
        confettiBurst(18);
      }
    }, 1000);
    requestAnimationFrame(stepGame);
  }

  function pauseGame(){
    if(!gRunning) return;
    gPaused = !gPaused;
    byId('gNote').textContent = gPaused ? 'Paused.' : '';
  }

  function resetGame(){
    gRunning=false; gPaused=false;
    if(gTimer) clearInterval(gTimer);
    gHearts=[]; gParts=[];
    gScore=0; gCombo=1; gTime=45;
    updateHud();
    drawGame(0);
    byId('gNote').textContent = '';
  }

  function updateHud(){
    if(byId('gScore')) byId('gScore').textContent = String(gScore);
    if(byId('gCombo')) byId('gCombo').textContent = 'x' + String(gCombo);
    if(byId('gTime')) byId('gTime').textContent = String(gTime);
  }

  function stepGame(now){
    if(!gRunning) return;
    if(gPaused){ drawGame(now); requestAnimationFrame(stepGame); return; }

    const dt = Math.min(34, now - gLast);
    gLast = now;

    // spawn rate increases slightly with combo
    if(Math.random() < 0.06 + Math.min(0.09, gCombo*0.01)) spawnHeart();

    gHearts.forEach(h => {
      h.life += dt;
      h.y -= h.vy * (dt/16);
      h.x += h.vx * (dt/16) + Math.sin(h.life*h.wob) * 0.9;
    });

    // remove offscreen
    gHearts = gHearts.filter(h => h.y > -h.s*2);

    // particles
    gParts.forEach(p => {
      p.x += p.vx * (dt/16);
      p.y += p.vy * (dt/16);
      p.vy += 0.18 * (dt/16);
      p.a -= 0.02 * (dt/16);
    });
    gParts = gParts.filter(p => p.a > 0);

    drawGame(now);
    requestAnimationFrame(stepGame);
  }

  function drawGame(t){
    if(!gctx) return;

    // background
    const g = gctx.createLinearGradient(0,0,0,gH);
    g.addColorStop(0, 'rgba(255,255,255,.92)');
    g.addColorStop(1, 'rgba(255,230,242,.92)');
    gctx.fillStyle = g;
    gctx.fillRect(0,0,gW,gH);

    // soft glow
    gctx.save();
    gctx.globalAlpha = 0.16;
    gctx.fillStyle = 'rgba(177,18,58,.95)';
    gctx.beginPath();
    gctx.arc(gW*0.22, gH*0.26, Math.min(gW,gH)*0.28, 0, Math.PI*2);
    gctx.fill();
    gctx.restore();

    // hearts
    gHearts.forEach(h => {
      gctx.save();
      gctx.fillStyle = h.hue;
      gctx.shadowColor = 'rgba(255,79,163,.25)';
      gctx.shadowBlur = 24;
      heartPath(gctx, h.x, h.y, h.s);
      gctx.fill();
      gctx.shadowBlur = 0;

      // shine
      gctx.globalAlpha = 0.20;
      gctx.fillStyle = 'rgba(255,255,255,.85)';
      heartPath(gctx, h.x - h.s*0.12, h.y - h.s*0.10, h.s*0.70);
      gctx.fill();
      gctx.restore();
    });

    // particles
    gParts.forEach(p => {
      gctx.save();
      gctx.globalAlpha = Math.max(0,p.a);
      gctx.fillStyle = p.c;
      gctx.beginPath();
      gctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      gctx.fill();
      gctx.restore();
    });

    // instruction overlay if not running
    if(!gRunning){
      gctx.save();
      gctx.globalAlpha = 0.9;
      gctx.fillStyle = 'rgba(0,0,0,.55)';
      gctx.fillRect(0,0,gW,gH);
      gctx.fillStyle = 'rgba(255,255,255,.95)';
      gctx.font = `900 ${Math.max(18, Math.floor(gW*0.03))}px ui-serif, Georgia, serif`;
      gctx.fillText('Tap hearts to pop them.', Math.floor(gW*0.08), Math.floor(gH*0.46));
      gctx.font = `800 ${Math.max(14, Math.floor(gW*0.018))}px ui-serif, Georgia, serif`;
      gctx.fillText('Combos raise the score. 45 seconds.', Math.floor(gW*0.08), Math.floor(gH*0.54));
      gctx.restore();
    }
  }

  function gameHitTest(px,py){
    // px/py are in canvas pixel coords
    for(let i=gHearts.length-1;i>=0;i--){
      const h = gHearts[i];
      const dx = px - h.x;
      const dy = py - (h.y + h.s*0.55);
      const d = Math.sqrt(dx*dx + dy*dy);
      if(d < h.s*0.65) return i;
    }
    return -1;
  }

  function bindGame(){
    const startBtn = byId('gStart');
    const pauseBtn = byId('gPause');
    const resetBtn = byId('gReset');
    if(startBtn) startBtn.onclick = () => startGame();
    if(pauseBtn) pauseBtn.onclick = () => pauseGame();
    if(resetBtn) resetBtn.onclick = () => resetGame();

    if(gc){
      gc.addEventListener('pointerdown', (e) => {
        if(!gctx) return;

        // map to canvas pixel coords
        const r = gc.getBoundingClientRect();
        const sx = gc.width / r.width;
        const sy = gc.height / r.height;
        const x = (e.clientX - r.left) * sx;
        const y = (e.clientY - r.top) * sy;

        if(!gRunning){
          startGame();
          return;
        }
        if(gPaused) return;

        const idx = gameHitTest(x,y);
        if(idx >= 0){
          const h = gHearts[idx];
          gHearts.splice(idx,1);

          // score logic
          gScore += (10 * gCombo);
          gCombo = Math.min(12, gCombo + 1);

          burst(h.x, h.y, h.hue);
          popSound();
          updateHud();
        } else {
          // miss lowers combo
          gCombo = Math.max(1, gCombo - 1);
          updateHud();
        }
      }, { passive:true });
    }

    window.addEventListener('resize', resizeGame);
  }

  // -----------------------
  // MUSIC (local files)
  // -----------------------
  const audio = new Audio();
  audio.preload = 'auto';
  let currentTrack = 1;

  function loadTrack(n){
    currentTrack = n;
    audio.src = `track${n}.mp3`;
    const np = byId('nowPlaying');
    if(np) np.textContent = `track${n}.mp3 (loaded)`;
  }

  function playMusic(){
    const msg = byId('musicMsg');
    if(!audio.src) loadTrack(1);
    audio.play().then(() => {
      if(byId('nowPlaying')) byId('nowPlaying').textContent = `track${currentTrack}.mp3 (playing)`;
      if(msg) msg.textContent = '';
    }).catch(() => {
      if(msg) msg.textContent = 'Add track1.mp3/track2.mp3/track3.mp3 next to index.html, then try again.';
    });
  }
  function pauseMusic(){
    audio.pause();
    if(byId('nowPlaying')) byId('nowPlaying').textContent = `track${currentTrack}.mp3 (paused)`;
  }
  function stopMusic(){
    audio.pause();
    audio.currentTime = 0;
    if(byId('nowPlaying')) byId('nowPlaying').textContent = 'Stopped';
  }

  function bindMusic(){
    document.addEventListener('click', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('[data-track]') : null;
      if(t){
        loadTrack(Number(t.getAttribute('data-track')));
        confettiBurst(8);
      }
      const a = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
      if(a){
        const act = a.getAttribute('data-action');
        if(act === 'play') playMusic();
        if(act === 'pause') pauseMusic();
        if(act === 'stop') stopMusic();
      }
    }, true);
  }

  // -----------------------
  // SECRET LETTER lock/unlock
  // -----------------------
  const SECRET_KEY='iiah_secret_unlocked_v2';
  const PASSCODE='Iiah1225'; // change if you want

  function renderSecret(){
    const hint = byId('secretHint');
    const row  = byId('passRow');
    const letter = byId('secretLetter');
    const pass = byId('passcode');
    const unlockBtn = byId('unlockBtn');
    const lockBtn = byId('lockBtn');

    if(!hint || !row || !letter) return;

    const unlocked = localStorage.getItem(SECRET_KEY) === '1';
    if(unlocked){
      hint.textContent = 'Unlocked. This one is only for you.';
      row.style.display = 'none';
      letter.style.display = 'block';
    } else {
      hint.textContent = 'Enter the passcode to unlock.';
      row.style.display = 'flex';
      letter.style.display = 'none';
    }

    if(unlockBtn){
      unlockBtn.onclick = () => {
        const v = (pass && pass.value ? pass.value : '').trim();
        if(v === PASSCODE){
          localStorage.setItem(SECRET_KEY,'1');
          if(pass) pass.value='';
          renderSecret();
          confettiBurst(18);
        } else {
          hint.textContent = 'Wrong passcode. Try again.';
        }
      };
    }
    if(lockBtn){
      lockBtn.onclick = () => {
        localStorage.removeItem(SECRET_KEY);
        renderSecret();
      };
    }
  }

  // -----------------------
  // CONFETTI (simple, reliable)
  // -----------------------
  let conf = [];
  function confettiBurst(n){
    for(let i=0;i<n;i++){
      conf.push({
        x: Math.random()*fxW,
        y: -20,
        vx: rand(-0.8,0.8)*Math.min(devicePixelRatio,2),
        vy: rand(1.8,3.2)*Math.min(devicePixelRatio,2),
        r: rand(2.2,4.2)*Math.min(devicePixelRatio,2),
        a: 1,
        c: Math.random() < 0.5 ? 'rgba(231,183,95,.95)' : 'rgba(177,18,58,.95)'
      });
    }
  }

  function drawConfetti(){
    if(!fxc || conf.length === 0) return;
    conf.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.a -= 0.008;
      fxc.save();
      fxc.globalAlpha = Math.max(0,p.a);
      fxc.fillStyle = p.c;
      fxc.beginPath();
      fxc.arc(p.x, p.y, p.r, 0, Math.PI*2);
      fxc.fill();
      fxc.restore();
    });
    conf = conf.filter(p => p.a > 0 && p.y < fxH + 40);
  }

  // Inject confetti into fxTick by wrapping it
  const _fxTick = fxTick;
  function fxTick2(t){
    _fxTick(t);
    // _fxTick already schedules next frame, so we can't call it directly in a loop.
  }
  // We'll instead draw confetti inside fxTick via monkey patch:
  const _rafFx = () => {};
  // (We already draw snow + lights each frame; add confetti there)
  const _oldFxTick = fxTick;
  function fxTick(t){
    if(!fxc) return;

    fxc.clearRect(0,0,fxW,fxH);

    for(const s of snow){
      s.y += s.v;
      s.x += s.dx + Math.sin((t*0.001) + s.y*0.002) * (s.layer * 0.08);
      if(s.y > fxH + 10){ s.y = -10; s.x = Math.random() * fxW; }
      if(s.x < -10) s.x = fxW + 10;
      if(s.x > fxW + 10) s.x = -10;

      fxc.save();
      fxc.globalAlpha = s.layer === 1 ? 0.35 : (s.layer === 2 ? 0.55 : 0.80);
      fxc.fillStyle = 'rgba(255,255,255,.95)';
      fxc.beginPath();
      fxc.arc(s.x, s.y, s.r, 0, Math.PI*2);
      fxc.fill();
      fxc.restore();
    }

    drawLights(t);
    drawConfetti();

    requestAnimationFrame(fxTick);
  }

  // -----------------------
  // EVENT BINDINGS
  // -----------------------
  function bindCapsules(){
    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('[data-cap-open]') : null;
      if(!b) return;
      const id = b.getAttribute('data-cap-open');
      openCapsule(id);
    }, true);
  }

  function escapeHtml(s){
    return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // -----------------------
  // BOOT
  // -----------------------
  document.addEventListener('DOMContentLoaded', () => {
    fxResize();
    requestAnimationFrame(fxTick);

    initCard();
    bindResolutionControls();
    bindCapsules();
    bindGame();
    bindMusic();

    const tap = byId('truthTap');
    if(tap) tap.onclick = () => { addTruth(); confettiBurst(8); };

    const cel = byId('celebrateNY');
    if(cel) cel.onclick = () => celebrate();

    // start page
    const hash = (location.hash || '').replace('#','');
    show(hash || 'home');
    // render initial
    renderResolutions();
    renderCapsules();
    renderSecret();
    startNewYear();
    resizeGame();
  });

  window.addEventListener('resize', () => {
    fxResize();
    renderMap();
  });
})();


/* MUSIC_UPLOAD_V1 */
(() => {
  const $ = (id) => document.getElementById(id);
  const audio = $('musicPlayer');
  const file = $('musicFile');
  const now = $('musicNow');
  if (!audio || !file) return;

  const setNow = (t) => { if (now) now.textContent = t; };

  file.addEventListener('change', () => {
    const f = file.files && file.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    audio.src = url;
    audio.currentTime = 0;
    audio.play().then(() => setNow(`${f.name} (playing)`))
      .catch(() => setNow(`${f.name} (loaded)`));
  });

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-music]') : null;
    if (!btn) return;
    const act = btn.getAttribute('data-music');
    if (act === 'play') {
      audio.play().catch(() => {});
      setNow((audio.src ? (audio.src.split('/').pop() || 'Audio') : 'Audio') + ' (playing)');
    }
    if (act === 'pause') {
      audio.pause();
      setNow((audio.src ? (audio.src.split('/').pop() || 'Audio') : 'Audio') + ' (paused)');
    }
    if (act === 'stop') {
      audio.pause();
      audio.currentTime = 0;
      setNow('Stopped');
    }
  }, true);
})();


/* VOICE_BOOTH_V1 */
(() => {
  const byId = (id) => document.getElementById(id);

  // Small IndexedDB helper (no libraries)
  const openDB = () => new Promise((resolve, reject) => {
    const req = indexedDB.open('christmas_for_iiah_voice', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('notes')) {
        db.createObjectStore('notes', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  const dbPut = (db, val) => new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readwrite');
    tx.objectStore('notes').put(val);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });

  const dbGetAll = (db) => new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readonly');
    const req = tx.objectStore('notes').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });

  const dbDelete = (db, id) => new Promise((resolve, reject) => {
    const tx = db.transaction('notes', 'readwrite');
    tx.objectStore('notes').delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });

  function fmtTime(sec){
    const s = Math.max(0, sec|0);
    const mm = String(Math.floor(s/60)).padStart(2,'0');
    const ss = String(s%60).padStart(2,'0');
    return `${mm}:${ss}`;
  }

  let inited = false;
  async function initVoice(){
    if (inited) return;
    const recBtn = byId('vnRecord');
    const stopBtn = byId('vnStop');
    const saveBtn = byId('vnSave');
    const timerEl = byId('vnTime');
    const dot = byId('vnDot');
    const status = byId('vnStatus');
    const player = byId('vnPlayer');
    const list = byId('vnList');

    if (!recBtn || !stopBtn || !saveBtn || !timerEl || !player || !list) return;

    inited = true;

    let db = null;
    try { db = await openDB(); } catch (e) {
      if (status) status.textContent = 'Storage blocked. Voice notes can preview but may not save.';
    }

    let mediaStream = null;
    let recorder = null;
    let chunks = [];
    let lastBlob = null;
    let countdown = 10;
    let tickTimer = null;
    let autoStopTimer = null;

    function setLive(live){
      if (!dot) return;
      dot.classList.toggle('live', !!live);
    }

    function setUI(state){
      // state: idle | recording | recorded
      if (state === 'idle') {
        recBtn.disabled = false;
        stopBtn.disabled = true;
        saveBtn.disabled = true;
        timerEl.textContent = '00:10';
        setLive(false);
      }
      if (state === 'recording') {
        recBtn.disabled = true;
        stopBtn.disabled = false;
        saveBtn.disabled = true;
        setLive(true);
      }
      if (state === 'recorded') {
        recBtn.disabled = false;
        stopBtn.disabled = true;
        saveBtn.disabled = false;
        setLive(false);
      }
    }

    async function refreshList(){
      list.innerHTML = '';
      if (!db) {
        const div = document.createElement('div');
        div.className = 'voiceItem';
        div.innerHTML = `<div class="voiceMeta">Saved Notes unavailable</div><div class="voiceSmall">Storage not available in this browser context.</div>`;
        list.appendChild(div);
        return;
      }

      const items = (await dbGetAll(db)).sort((a,b) => b.createdAt - a.createdAt);

      if (!items.length) {
        const div = document.createElement('div');
        div.className = 'voiceItem';
        div.innerHTML = `<div class="voiceMeta">No saved notes yet</div><div class="voiceSmall">Record one. Save it. Future you will thank you.</div>`;
        list.appendChild(div);
        return;
      }

      items.forEach(it => {
        const div = document.createElement('div');
        div.className = 'voiceItem';
        const dt = new Date(it.createdAt);
        const label = dt.toLocaleString();
        div.innerHTML = `
          <div class="voiceItemTop">
            <div>
              <div class="voiceMeta">${label}</div>
              <div class="voiceSmall">${it.seconds || 10}s note • Stored locally</div>
            </div>
          </div>
          <div class="voiceRow">
            <button class="btn primary" type="button" data-vn="play" data-id="${it.id}">Play</button>
            <button class="btn secondary" type="button" data-vn="delete" data-id="${it.id}">Delete</button>
          </div>
        `;
        list.appendChild(div);
      });
    }

    async function start(){
      try{
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        if (status) status.textContent = 'Mic permission denied. Allow microphone access, then try again.';
        return;
      }

      chunks = [];
      lastBlob = null;

      // Pick a supported mime if possible
      let mime = '';
      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/mpeg'
      ];
      for (const c of candidates) {
        if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c)) { mime = c; break; }
      }

      recorder = new MediaRecorder(mediaStream, mime ? { mimeType: mime } : undefined);
      recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        try { mediaStream.getTracks().forEach(t => t.stop()); } catch {}
        mediaStream = null;

        lastBlob = new Blob(chunks, { type: (mime || 'audio/webm') });
        const url = URL.createObjectURL(lastBlob);
        player.src = url;

        if (status) status.textContent = 'Recorded. Preview it, then Save.';
        setUI('recorded');
      };

      countdown = 10;
      timerEl.textContent = fmtTime(countdown);
      setUI('recording');
      if (status) status.textContent = 'Recording… say it like you mean it.';
      recorder.start();

      // countdown tick
      clearInterval(tickTimer);
      tickTimer = setInterval(() => {
        countdown -= 1;
        timerEl.textContent = fmtTime(countdown);
        if (countdown <= 0) {
          stop();
        }
      }, 1000);

      // hard stop at 10s
      clearTimeout(autoStopTimer);
      autoStopTimer = setTimeout(() => stop(), 10150);
    }

    function stop(){
      clearInterval(tickTimer);
      clearTimeout(autoStopTimer);
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        setUI('idle');
      }
    }

    async function save(){
      if (!db || !lastBlob) return;
      const id = 'vn_' + Date.now() + '_' + Math.random().toString(16).slice(2);
      await dbPut(db, { id, createdAt: Date.now(), seconds: 10, blob: lastBlob });
      if (status) status.textContent = 'Saved. That’s a real time capsule.';
      saveBtn.disabled = true;
      await refreshList();
    }

    recBtn.addEventListener('click', start);
    stopBtn.addEventListener('click', stop);
    saveBtn.addEventListener('click', save);

    // list actions
    document.addEventListener('click', async (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-vn]') : null;
      if (!btn) return;
      const act = btn.getAttribute('data-vn');
      const id = btn.getAttribute('data-id');
      if (!id || !db) return;

      if (act === 'delete') {
        await dbDelete(db, id);
        await refreshList();
        if (status) status.textContent = 'Deleted.';
      }

      if (act === 'play') {
        const items = await dbGetAll(db);
        const it = items.find(x => x.id === id);
        if (!it || !it.blob) return;
        const url = URL.createObjectURL(it.blob);
        player.src = url;
        player.play().catch(() => {});
        if (status) status.textContent = 'Playing saved note.';
      }
    }, true);

    setUI('idle');
    await refreshList();
  }

  // Initialize when DOM is ready
  document.addEventListener('DOMContentLoaded', initVoice);

  // If your router calls hooks when opening pages, this keeps it safe:
  window.__startVoiceBooth = initVoice;
})();


/* VOICE_BOOTH_JS_V2 */
(() => {
  const byId = (id) => document.getElementById(id);

  // Modal helpers
  function openRM(){
    const m = byId('rmModal');
    if (!m) return;
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
  }
  function closeRM(){
    const m = byId('rmModal');
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }

  // Tiny IndexedDB wrapper
  function openDB(){
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('christmas_for_iiah_voice', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('notes')) {
          db.createObjectStore('notes', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function dbPut(db, val){
    return new Promise((resolve, reject) => {
      const tx = db.transaction('notes', 'readwrite');
      tx.objectStore('notes').put(val);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }
  function dbGetAll(db){
    return new Promise((resolve, reject) => {
      const tx = db.transaction('notes', 'readonly');
      const req = tx.objectStore('notes').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }
  function dbDelete(db, id){
    return new Promise((resolve, reject) => {
      const tx = db.transaction('notes', 'readwrite');
      tx.objectStore('notes').delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  function fmtTime(sec){
    sec = Math.max(0, sec|0);
    const mm = String(Math.floor(sec/60)).padStart(2,'0');
    const ss = String(sec%60).padStart(2,'0');
    return mm + ':' + ss;
  }

  let inited = false;

  async function initVoiceBooth(){
    if (inited) return;

    const recBtn = byId('vnRecord');
    const stopBtn = byId('vnStop');
    const saveBtn = byId('vnSave');
    const timerEl = byId('vnTime');
    const dot = byId('vnDot');
    const status = byId('vnStatus');
    const player = byId('vnPlayer');
    const list = byId('vnList');

    // If page isn't in DOM yet, bail quietly
    if (!recBtn || !stopBtn || !saveBtn || !timerEl || !player || !list) return;

    inited = true;

    // RestoredMinds popup bindings
    const rmStart = byId('rmStartBtn');
    const rmClose = byId('rmClose');
    const rmOk = byId('rmOk');

    if (rmStart) rmStart.addEventListener('click', openRM);
    if (rmClose) rmClose.addEventListener('click', closeRM);
    if (rmOk) rmOk.addEventListener('click', closeRM);

    const modal = byId('rmModal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeRM();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeRM();
    });

    let db = null;
    try { db = await openDB(); } catch (e) {
      if (status) status.textContent = 'Storage blocked. You can preview, but saving may not work here.';
    }

    let mediaStream = null;
    let recorder = null;
    let chunks = [];
    let lastBlob = null;
    let countdown = 10;
    let tickTimer = null;
    let autoStopTimer = null;

    function setLive(live){
      if (!dot) return;
      if (live) dot.classList.add('live'); else dot.classList.remove('live');
    }

    function setUI(state){
      if (state === 'idle') {
        recBtn.disabled = false;
        stopBtn.disabled = true;
        saveBtn.disabled = true;
        timerEl.textContent = '00:10';
        setLive(false);
      }
      if (state === 'recording') {
        recBtn.disabled = true;
        stopBtn.disabled = false;
        saveBtn.disabled = true;
        setLive(true);
      }
      if (state === 'recorded') {
        recBtn.disabled = false;
        stopBtn.disabled = true;
        saveBtn.disabled = false;
        setLive(false);
      }
    }

    async function refreshList(){
      list.innerHTML = '';
      if (!db) {
        const d = document.createElement('div');
        d.className = 'voiceItem';
        d.innerHTML = '<div class="voiceMeta">Saved Notes unavailable</div><div class="voiceSmall">Storage not available in this browser context.</div>';
        list.appendChild(d);
        return;
      }

      const items = (await dbGetAll(db)).sort((a,b) => b.createdAt - a.createdAt);

      if (!items.length) {
        const d = document.createElement('div');
        d.className = 'voiceItem';
        d.innerHTML = '<div class="voiceMeta">No saved notes yet</div><div class="voiceSmall">Record one. Save it. Future you will smile.</div>';
        list.appendChild(d);
        return;
      }

      items.forEach(it => {
        const d = document.createElement('div');
        d.className = 'voiceItem';
        const dt = new Date(it.createdAt);
        const label = dt.toLocaleString();

        d.innerHTML =
          '<div class="voiceMeta">' + label + '</div>' +
          '<div class="voiceSmall">' + (it.seconds || 10) + 's note • Stored locally</div>' +
          '<div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">' +
            '<button class="btn primary" type="button" data-vn="play" data-id="' + it.id + '">Play</button>' +
            '<button class="btn secondary" type="button" data-vn="delete" data-id="' + it.id + '">Delete</button>' +
          '</div>';

        list.appendChild(d);
      });
    }

    async function start(){
      try{
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        if (status) status.textContent = 'Microphone permission denied. Allow mic access, then try again.';
        return;
      }

      chunks = [];
      lastBlob = null;

      let mime = '';
      const candidates = ['audio/webm;codecs=opus','audio/webm','audio/mp4'];
      for (const c of candidates) {
        if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c)) { mime = c; break; }
      }

      recorder = new MediaRecorder(mediaStream, mime ? { mimeType: mime } : undefined);
      recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        try { mediaStream.getTracks().forEach(t => t.stop()); } catch {}
        mediaStream = null;

        lastBlob = new Blob(chunks, { type: (mime || 'audio/webm') });
        const url = URL.createObjectURL(lastBlob);
        player.src = url;

        if (status) status.textContent = 'Recorded. Preview it, then Save.';
        setUI('recorded');
      };

      countdown = 10;
      timerEl.textContent = fmtTime(countdown);
      setUI('recording');
      if (status) status.textContent = 'Recording…';
      recorder.start();

      clearInterval(tickTimer);
      tickTimer = setInterval(() => {
        countdown -= 1;
        timerEl.textContent = fmtTime(countdown);
        if (countdown <= 0) stop();
      }, 1000);

      clearTimeout(autoStopTimer);
      autoStopTimer = setTimeout(() => stop(), 10150);
    }

    function stop(){
      clearInterval(tickTimer);
      clearTimeout(autoStopTimer);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      else setUI('idle');
    }

    async function save(){
      if (!db || !lastBlob) return;
      const id = 'vn_' + Date.now() + '_' + Math.random().toString(16).slice(2);
      await dbPut(db, { id: id, createdAt: Date.now(), seconds: 10, blob: lastBlob });
      if (status) status.textContent = 'Saved. That’s a real time capsule.';
      saveBtn.disabled = true;
      await refreshList();
    }

    recBtn.addEventListener('click', start);
    stopBtn.addEventListener('click', stop);
    saveBtn.addEventListener('click', save);

    document.addEventListener('click', async (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-vn]') : null;
      if (!btn || !db) return;
      const act = btn.getAttribute('data-vn');
      const id = btn.getAttribute('data-id');
      if (!id) return;

      if (act === 'delete') {
        await dbDelete(db, id);
        await refreshList();
        if (status) status.textContent = 'Deleted.';
      }

      if (act === 'play') {
        const items = await dbGetAll(db);
        const it = items.find(x => x.id === id);
        if (!it || !it.blob) return;
        const url = URL.createObjectURL(it.blob);
        player.src = url;
        player.play().catch(() => {});
        if (status) status.textContent = 'Playing saved note.';
      }
    }, true);

    setUI('idle');
    await refreshList();
  }

  // Always attempt init after load
  document.addEventListener('DOMContentLoaded', initVoiceBooth);

  // If your router exists, let it call this when opening #voice
  window.__startVoiceBooth = initVoiceBooth;

  // If you already have show(id), patch it safely without breaking it:
  if (typeof window.show === 'function') {
    const _show = window.show;
    window.show = function(id){
      _show(id);
      if (id === 'voice' && typeof window.__startVoiceBooth === 'function') window.__startVoiceBooth();
    };
  }
})();


/* NAV_GUARD_V1 (hardens all buttons + page switching + modal) */
(() => {
  const byId = (id) => document.getElementById(id);
  const pages = () => Array.from(document.querySelectorAll('section.page[id]')).map(x => x.id);

  function showPage(id){
    const ids = pages();
    let target = id;

    if (!target || ids.indexOf(target) === -1) {
      // fallback to home or first page
      target = ids.indexOf('home') !== -1 ? 'home' : (ids[0] || null);
    }
    if (!target) return;

    // hide all, show target
    document.querySelectorAll('section.page').forEach(p => {
      p.classList.remove('active');
      p.setAttribute('aria-hidden','true');
    });

    const el = byId(target);
    if (!el) return;
    el.classList.add('active');
    el.setAttribute('aria-hidden','false');

    // hash sync
    try { location.hash = '#' + target; } catch {}

    // hooks (safe)
    try {
      if (target === 'voice' && typeof window.__startVoiceBooth === 'function') window.__startVoiceBooth();
      if (target === 'newyear' && typeof window.__startNewYearCountdown === 'function') window.__startNewYearCountdown();
      if (target === 'game' && typeof window.__startGame === 'function') window.__startGame();
      if (target === 'secret' && typeof window.__renderSecret === 'function') window.__renderSecret();
    } catch {}
  }

  // Modal
  function openRM(){
    const m = byId('rmModal');
    if (!m) return;
    m.classList.add('open');
    m.setAttribute('aria-hidden','false');
  }
  function closeRM(){
    const m = byId('rmModal');
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden','true');
  }

  // Click router
  document.addEventListener('click', (e) => {
    const go = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
    if (go) {
      e.preventDefault();
      e.stopPropagation();
      showPage(go.getAttribute('data-go'));
      return;
    }

    // RestoredMinds popup button
    if (e.target && e.target.id === 'rmStartBtn') { e.preventDefault(); openRM(); return; }

    // modal close buttons
    if (e.target && (e.target.id === 'rmClose' || e.target.id === 'rmOk')) { e.preventDefault(); closeRM(); return; }

    // click backdrop closes
    const modal = byId('rmModal');
    if (modal && e.target === modal) closeRM();
  }, true);

  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeRM(); });

  // Boot: start on hash or home
  document.addEventListener('DOMContentLoaded', () => {
    const start = (location.hash || '').replace('#','');
    if (start) showPage(start);
    else showPage('home');
  });

  // expose (optional)
  window.__showPage = showPage;
})();


/* MOOD_ROOMS_JS_V1 */
(() => {
  const byId = (id) => document.getElementById(id);

  const KEY_STARS = 'dw_stars_v1';
  const KEY_DROPS = 'dw_lovedrops_v1';

  const moods = [
    { id:'stressed', t:'I’m stressed', s:'Slow down. Stabilize.', voice:'Breathe. You’re safe. I’ve got you. We’re not behind. We’re building.', action:'10 slow breaths. Drink water. Write the next ONE task. Then stop.' },
    { id:'sad', t:'I’m sad', s:'Softness is allowed.', voice:'I love you. You don’t have to be strong right now. I’m here.', action:'Name the feeling. Put one hand on your chest. One sentence: “I feel ___, and I’m still loved.”' },
    { id:'motivation', t:'I need motivation', s:'Momentum wins.', voice:'Start small. Start now. RestoredMinds will be successful. You’re inevitable.', action:'Open RestoredMinds notes. Write 3 micro-tasks. Do the first in 5 minutes.' },
    { id:'miss', t:'I miss you', s:'Connection in one tap.', voice:'I miss you too. You’re my person. I’m proud to be yours.', action:'Send one message. One sentence. No overthinking. Just love.' },
    { id:'loved', t:'I need to feel loved', s:'Here. Now.', voice:'You are chosen. On purpose. Every day. I love you, Iiah.', action:'Read the Love Letter page once. Then play one saved voice note.' },
    { id:'confident', t:'I need confidence', s:'Evidence beats doubt.', voice:'Look at what you’ve survived. Look at what you’re building. You’re real.', action:'Write 3 wins from this month. Even small ones. Especially small ones.' }
  ];

  const loveDrops = [
    "You’re not a phase. You’re home.",
    "I love your mind. I love how you grow.",
    "Iiah, you are my favorite decision.",
    "The way you care changes rooms. Changes people.",
    "You’re safe with me. Always.",
    "RestoredMinds is not a dream. It’s a future you’re building.",
    "I love you in calm days and messy days.",
    "Your kindness is strength wearing perfume.",
    "You deserve softness and stability. I want to give you both.",
    "You don’t have to earn love. You already have mine.",
    "I’m proud of you. Quietly. Deeply. Constantly.",
    "I choose you with intention.",
    "Your voice is my peace.",
    "You’re the gift I didn’t know to pray for.",
    "I love how you remember things I forget.",
    "Your nurturing is rare. And I see it.",
    "You make life feel more human.",
    "I love you, Iiah. Forever is the plan.",
    "You’re becoming even more you. And I love that.",
    "You’re going to win. And I’m going to clap the loudest."
  ];

  function readJSON(key, fallback){
    try{ return JSON.parse(localStorage.getItem(key) || ''); } catch { return fallback; }
  }
  function writeJSON(key, val){
    try{ localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function openMood(){
    const m = byId('moodModal');
    if (!m) return;
    m.classList.add('open');
    m.setAttribute('aria-hidden','false');
    renderProof();
    renderStarsMeta();
  }
  function closeMood(){
    const m = byId('moodModal');
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden','true');
  }

  function renderGrid(){
    const g = byId('moodGrid');
    if (!g) return;
    g.innerHTML = '';
    moods.forEach(mm => {
      const d = document.createElement('div');
      d.className = 'moodPick';
      d.setAttribute('data-mood', mm.id);
      d.innerHTML = '<div class="t">'+mm.t+'</div><div class="s">'+mm.s+'</div>';
      g.appendChild(d);
    });
  }

  function setRoom(id){
    const m = moods.find(x => x.id === id) || moods[0];
    const title = byId('roomTitle');
    const mini  = byId('roomMini');
    const voice = byId('roomVoice');
    const act   = byId('roomAction');

    if (title) title.textContent = m.t;
    if (mini)  mini.textContent  = m.s;
    if (voice) voice.textContent = m.voice;
    if (act)   act.textContent   = m.action;

    renderProof();
  }

  function renderProof(){
    const grid = byId('proofGrid');
    if (!grid) return;

    const stars = readJSON(KEY_STARS, []);
    const drops = readJSON(KEY_DROPS, []);

    // Try to read your resolutions keys if they exist, without breaking anything.
    const res =
      readJSON('resolutions_2026_v1', null) ||
      readJSON('dw_resolutions_2026', null) ||
      readJSON('resolutions_v1', null);

    let resText = 'No tracker data found yet.';
    if (res && Array.isArray(res.items)) {
      const done = res.items.filter(x => x && x.done).length;
      resText = done + '/' + res.items.length + ' completed';
    } else if (Array.isArray(res)) {
      const done = res.filter(x => x && x.done).length;
      resText = done + '/' + res.length + ' completed';
    }

    grid.innerHTML = '';
    const cards = [
      { k:'Memory Stars', v: stars.length + ' saved' },
      { k:'Love Drops', v: drops.length + ' logged' },
      { k:'2026 Resolutions', v: resText },
      { k:'Today', v: new Date().toLocaleDateString() }
    ];

    cards.forEach(c => {
      const d = document.createElement('div');
      d.className = 'proofCard';
      d.innerHTML = '<div class="k">'+c.k+'</div><div class="v">'+c.v+'</div>';
      grid.appendChild(d);
    });
  }

  function renderStarsMeta(){
    const meta = byId('starMeta');
    if (!meta) return;
    const stars = readJSON(KEY_STARS, []);
    if (!stars.length) {
      meta.textContent = 'No stars saved yet. First one hits different.';
      return;
    }
    const r = stars[Math.floor(Math.random()*stars.length)];
    meta.textContent = 'Stars: ' + stars.length + ' • Random: “' + (r.text || '') + '”';
  }

  function saveStar(){
    const ta = byId('starText');
    if (!ta) return;
    const text = (ta.value || '').trim();
    if (!text) return;

    const stars = readJSON(KEY_STARS, []);
    const today = new Date().toISOString().slice(0,10);

    // one per day (overwrite if same day)
    const idx = stars.findIndex(x => x && x.day === today);
    const entry = { day: today, text: text, at: Date.now() };
    if (idx >= 0) stars[idx] = entry; else stars.push(entry);

    writeJSON(KEY_STARS, stars);
    ta.value = '';
    renderStarsMeta();
    renderProof();
  }

  function dropLove(){
    const out = byId('loveDrop');
    const hist = byId('loveHistory');
    if (out) out.style.display = 'block';

    const msg = loveDrops[Math.floor(Math.random()*loveDrops.length)];
    if (out) out.textContent = msg;

    const drops = readJSON(KEY_DROPS, []);
    drops.push({ at: Date.now(), msg: msg });
    writeJSON(KEY_DROPS, drops);

    if (hist) hist.textContent = 'Logged love drops: ' + drops.length;
    renderProof();
  }

  function showDropHistory(){
    const box = byId('loveHistory');
    if (!box) return;
    const drops = readJSON(KEY_DROPS, []);
    if (!drops.length) { box.textContent = 'No love drops yet. Tap the button.'; return; }

    const last = drops.slice(-6).reverse().map(d => {
      const dt = new Date(d.at).toLocaleString();
      return '• ' + dt + '  ' + d.msg;
    }).join('\n');

    box.textContent = last;
    box.style.whiteSpace = 'pre-wrap';
  }

  function bind(){
    document.addEventListener('click', (e) => {
      const fixed = e.target && e.target.closest ? e.target.closest('#fixedMoodBtn') : null;
      if (fixed) { e.preventDefault(); openMood(); return; }

      if (e.target && e.target.id === 'moodClose') { e.preventDefault(); closeMood(); return; }

      const modal = byId('moodModal');
      if (modal && e.target === modal) closeMood();

      const pick = e.target && e.target.closest ? e.target.closest('[data-mood]') : null;
      if (pick) { e.preventDefault(); setRoom(pick.getAttribute('data-mood')); return; }

      if (e.target && e.target.id === 'starSaveBtn') { e.preventDefault(); saveStar(); return; }

      if (e.target && e.target.id === 'loveDropBtn') { e.preventDefault(); dropLove(); return; }
      if (e.target && e.target.id === 'loveDropHistoryBtn') { e.preventDefault(); showDropHistory(); return; }
    }, true);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMood();
    });
  }

  function boot(){
    renderGrid();
    setRoom('loved');
    bind();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* MOOD_TTS_V1 */
(() => {
  const byId = (id) => document.getElementById(id);

  function ensureTtsButton(){
    const modal = byId('moodModal');
    const roomVoice = byId('roomVoice'); // from your Mood Rooms layout
    if (!modal || !roomVoice) return;

    // Don’t duplicate
    if (byId('moodSpeakBtn')) return;

    const wrap = document.createElement('div');
    wrap.style.marginTop = '10px';
    wrap.style.display = 'flex';
    wrap.style.gap = '10px';
    wrap.style.flexWrap = 'wrap';

    const speak = document.createElement('button');
    speak.id = 'moodSpeakBtn';
    speak.type = 'button';
    speak.className = 'btn primary';
    speak.textContent = 'Play Voice Prompt';

    const stop = document.createElement('button');
    stop.id = 'moodSpeakStopBtn';
    stop.type = 'button';
    stop.className = 'btn secondary';
    stop.textContent = 'Stop';

    wrap.appendChild(speak);
    wrap.appendChild(stop);

    // Insert right after the roomVoice text block
    roomVoice.parentNode.appendChild(wrap);

    const speakText = () => {
      const text = (roomVoice.textContent || '').trim();
      if (!text) return;

      if (!('speechSynthesis' in window)) {
        alert('Text-to-speech not supported in this browser.');
        return;
      }

      try { window.speechSynthesis.cancel(); } catch {}
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      u.pitch = 1.0;
      u.volume = 1.0;
      window.speechSynthesis.speak(u);
    };

    speak.addEventListener('click', (e) => { e.preventDefault(); speakText(); });
    stop.addEventListener('click', (e) => { e.preventDefault(); try { window.speechSynthesis.cancel(); } catch {} });
  }

  // Run on load + when modal opens
  document.addEventListener('DOMContentLoaded', ensureTtsButton);

  // If you toggle modal via class "open", watch for it
  const obs = new MutationObserver(() => ensureTtsButton());
  window.addEventListener('load', () => {
    const m = byId('moodModal');
    if (m) obs.observe(m, { attributes:true, attributeFilter:['class','style'] });
  });
})();

/* TRUTH_BOX_FORCE_FIX_V1 */
(() => {
  function forceTruthBox(){
    const btns = Array.from(document.querySelectorAll('button, a, .btn'));
    const targetBtn = btns.find(b => ((b.textContent||'').trim().toLowerCase() === 'tap for little truth') ||
                                     ((b.textContent||'').trim().toLowerCase() === 'tap little truth'));
    if (!targetBtn) return;

    const box =
      targetBtn.closest('#truth, #truthBox, #truthPanel, [data-truth], .truth, .truthBox, .truthPanel') ||
      targetBtn.closest('.panel, .card, .paper, .cardWrap') ||
      targetBtn.parentElement;

    if (!box) return;

    // Size + layout (stop the giant slab problem)
    box.style.width = 'min(760px, 92vw)';
    box.style.maxWidth = '760px';
    box.style.margin = '12px auto 0';
    box.style.padding = '14px 14px';
    box.style.borderRadius = '20px';
    box.style.boxSizing = 'border-box';

    // Christmas glass look (NOT a huge white page)
    box.style.background =
      'radial-gradient(700px 320px at 20% 0%, rgba(231,183,95,.18), transparent 60%),' +
      'radial-gradient(640px 320px at 90% 10%, rgba(177,15,46,.16), transparent 62%),' +
      'rgba(255,255,255,.08)';
    box.style.border = '1px solid rgba(231,183,95,.24)';
    box.style.boxShadow = '0 18px 60px rgba(0,0,0,.22)';
    box.style.backdropFilter = 'blur(10px)';
    box.style.webkitBackdropFilter = 'blur(10px)';

    // Make text inside readable on the glass
    box.querySelectorAll('*').forEach(el => {
      el.style.color = 'rgba(255,255,255,.92)';
    });

    // Make the truth button look Christmas and readable
    if (targetBtn && targetBtn.style) {
      targetBtn.style.background = 'linear-gradient(135deg, rgba(177,15,46,.98), rgba(214,46,86,.95))';
      targetBtn.style.color = '#fff';
      targetBtn.style.border = '0';
      targetBtn.style.borderRadius = '999px';
      targetBtn.style.fontWeight = '900';
      targetBtn.style.boxShadow = '0 16px 44px rgba(177,15,46,.22)';
    }
  }

  document.addEventListener('DOMContentLoaded', forceTruthBox);
  window.addEventListener('load', forceTruthBox);
  setTimeout(forceTruthBox, 300);
})();

/* TRUTH_RELOCATE_V1 */
(() => {
  const KEY = 'dw_truth_saves_v1';

  const truths = [
    "Iiah, you’re not a phase. You’re home.",
    "You’re my favorite kind of peace: intentional.",
    "I love your mind. I love the way you grow.",
    "You’re soft and strong at the same time, and I’m proud of you.",
    "You make love feel safe. That’s rare. That’s you.",
    "I don’t love you by accident. I choose you on purpose.",
    "RestoredMinds will be successful. You’re built for it."
  ];

  function pickTruth(){
    return truths[Math.floor(Math.random() * truths.length)];
  }

  function hideOldTruthUI(){
    const btns = Array.from(document.querySelectorAll('button, a, .btn'));
    const oldBtn = btns.find(b => /tap\s*(for\s*)?little\s*truth/i.test((b.textContent||'').trim()));
    if (!oldBtn) return;

    const box =
      oldBtn.closest('#truth, #truthBox, #truthPanel, [data-truth], .truth, .truthBox, .truthPanel') ||
      oldBtn.closest('.panel, .card, .paper, .cardWrap') ||
      oldBtn.parentElement;

    if (box) box.style.display = 'none';
  }

  function ensureUI(){
    if (document.getElementById('truthFab')) return;

    // Floating button
    const fab = document.createElement('button');
    fab.id = 'truthFab';
    fab.type = 'button';
    fab.textContent = 'Little Truth';
    document.body.appendChild(fab);

    // Overlay
    const overlay = document.createElement('div');
    overlay.id = 'truthOverlay';
    overlay.innerHTML = `
      <div id="truthCard" role="dialog" aria-modal="true" aria-label="Little Truth">
        <div id="truthTop">
          <div id="truthBadge">Little Truth</div>
          <button id="truthClose" type="button" aria-label="Close">✕</button>
        </div>
        <div id="truthBody">
          <p id="truthLine"></p>
          <div id="truthSub">A small truth, on demand. Because feelings are real and so is your growth.</div>
        </div>
        <div id="truthActions">
          <button id="truthSave" type="button">Save</button>
          <button id="truthNext" type="button">Another</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const line = overlay.querySelector('#truthLine');
    const close = overlay.querySelector('#truthClose');
    const next = overlay.querySelector('#truthNext');
    const save = overlay.querySelector('#truthSave');

    function open(){
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden','false');
      line.textContent = pickTruth();
    }
    function shut(){
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden','true');
    }
    function saveTruth(){
      const v = (line.textContent || '').trim();
      if (!v) return;
      let arr = [];
      try { arr = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch {}
      arr.push({ at: Date.now(), text: v });
      try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch {}
      save.textContent = 'Saved ✓';
      setTimeout(() => (save.textContent = 'Save'), 900);
    }

    fab.addEventListener('click', open);
    close.addEventListener('click', shut);
    next.addEventListener('click', () => (line.textContent = pickTruth()));
    save.addEventListener('click', saveTruth);

    overlay.addEventListener('click', (e) => { if (e.target === overlay) shut(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    hideOldTruthUI();
    ensureUI();
  });

  window.addEventListener('load', () => {
    hideOldTruthUI();
    ensureUI();
  });

})();


/* TRUTH_OVERLAY_JS_V1 */
(() => {
  const byId = (id) => document.getElementById(id);

  const KEY = "dw_truth_saved_v1";
  const truths = [
    "Iiah, you’re my peace and my excitement in the same breath.",
    "You don’t just love. You build people back up.",
    "I notice the little things you do. I’m grateful for all of them.",
    "You’re not a chapter. You’re the whole plan.",
    "Your mind is beautiful. Your heart is even louder.",
    "When I say I love you, I mean I choose you on purpose.",
    "RestoredMinds will be successful. You were made for this."
  ];

  function readSaved(){
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  }
  function writeSaved(list){
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  }
  function renderSaved(){
    const el = byId("truthSavedList");
    if (!el) return;
    const list = readSaved();
    el.textContent = list.length ? list.map(x => "• " + x).slice(-8).reverse().join("\n") : "Nothing saved yet.";
  }

  function open(){
    const ov = byId("truthOverlay");
    if (!ov) return;
    ov.classList.add("open");
    ov.setAttribute("aria-hidden","false");
    showAnother();
    renderSaved();
  }
  function close(){
    const ov = byId("truthOverlay");
    if (!ov) return;
    ov.classList.remove("open");
    ov.setAttribute("aria-hidden","true");
  }

  function showAnother(){
    const line = byId("truthLine");
    if (!line) return;
    line.textContent = truths[Math.floor(Math.random() * truths.length)];
  }

  function saveCurrent(){
    const line = byId("truthLine");
    if (!line) return;
    const t = (line.textContent || "").trim();
    if (!t) return;
    const list = readSaved();
    if (!list.includes(t)) list.push(t);
    writeSaved(list);
    renderSaved();
  }

  document.addEventListener("click", (e) => {
    const t = e.target;

    if (t && t.id === "truthFab") { e.preventDefault(); open(); return; }
    if (t && (t.id === "truthClose" || t.id === "truthBack")) { e.preventDefault(); close(); return; }
    if (t && t.id === "truthAnother") { e.preventDefault(); showAnother(); return; }
    if (t && t.id === "truthSave") { e.preventDefault(); saveCurrent(); return; }

    // click outside closes
    const ov = byId("truthOverlay");
    if (ov && ov.classList.contains("open") && t === ov) { close(); }
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
})();

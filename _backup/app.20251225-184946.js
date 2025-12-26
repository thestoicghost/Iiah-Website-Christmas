(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);

  // ---------- NAV ----------
  function pages(){ return Array.from(document.querySelectorAll("section.page[id]")); }
  function pageIds(){ return pages().map(p => p.id); }

  function show(id){
    const ids = pageIds();
    const target = ids.includes(id) ? id : (ids.includes("home") ? "home" : ids[0]);
    pages().forEach(p => { p.classList.remove("active"); p.setAttribute("aria-hidden","true"); });
    const el = byId(target);
    if (!el) return;
    el.classList.add("active");
    el.setAttribute("aria-hidden","false");
    try { location.hash = "#" + target; } catch {}
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (target === "newyear") startNewYear();
    if (target === "capsule") renderCapsule();
    if (target === "secret") renderSecret();
    if (target === "resolutions") renderResolutions();
  }
  window.show = show;

  document.addEventListener("click", (e) => {
    const go = e.target && e.target.closest ? e.target.closest("[data-go]") : null;
    if (go){
      e.preventDefault();
      const id = go.getAttribute("data-go");
      show(id);
      return;
    }
  }, true);

  document.addEventListener("DOMContentLoaded", () => {
    const start = (location.hash || "").replace("#","").trim();
    if (start) show(start); else show("home");
  });

  // ---------- HOME: Little Truths ----------
  const truths = [
    "You are the kind of woman love is supposed to feel like.",
    "I don’t just want you. I choose you. On purpose.",
    "Your kindness makes people safer, including me.",
    "You’re not hard to love. You’re rare to find.",
    "Your mind is beautiful. Watching you grow is one of my favorite things.",
    "You are not a phase. You’re home.",
    "I love the way you care, even when nobody is watching.",
    "You make “future” feel like something I actually want."
  ];
  function initTruths(){
    const btn = byId("truthTap");
    const card = byId("truthCard");
    if(!btn || !card) return;
    btn.addEventListener("click", () => {
      const t = truths[Math.floor(Math.random()*truths.length)];
      card.textContent = t;
    });
  }

  // ---------- LETTER: 3D flip + print ----------
  function initCard(){
    const flip = byId("flipCard");
    const card = byId("card3d");
    const printBtn = byId("printCard");
    if (flip && card){
      flip.addEventListener("click", () => card.classList.toggle("flipped"));
      card.addEventListener("click", () => card.classList.toggle("flipped"));
    }
    if (printBtn){
      printBtn.addEventListener("click", () => window.print());
    }
  }

  // ---------- NEW YEAR ----------
  let nyTimer = null;
  function startNewYear(){
    const el = byId("nyCountdown");
    if(!el) return;

    const target = new Date("2026-01-01T00:00:00");
    const pad = (n) => String(n).padStart(2,"0");

    const tick = () => {
      const now = new Date();
      let ms = target.getTime() - now.getTime();
      if (ms <= 0){
        el.textContent = "🎆 It’s 2026. Make a wish, baby.";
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
    if (nyTimer) clearInterval(nyTimer);
    nyTimer = setInterval(tick, 1000);
  }

  function initNY(){
    const btn = byId("celebrateNY");
    const spark = byId("nySpark");
    if(btn && spark){
      btn.addEventListener("click", () => {
        spark.innerHTML = "";
        spark.style.position = "relative";
        for(let i=0;i<34;i++){
          const d = document.createElement("div");
          d.style.position="absolute";
          d.style.left = (Math.random()*100)+"%";
          d.style.top = (Math.random()*80)+"%";
          d.style.width = (8+Math.random()*18)+"px";
          d.style.height = d.style.width;
          d.style.borderRadius="999px";
          d.style.background = Math.random() < .5 ? "rgba(255,79,163,.58)" : "rgba(231,183,95,.58)";
          d.style.filter = "blur(1px)";
          d.style.boxShadow = "0 10px 30px rgba(0,0,0,.10)";
          d.style.animation = "pop .9s ease-out forwards";
          spark.appendChild(d);
        }
      });
    }
    const style = document.createElement("style");
    style.textContent = `@keyframes pop{from{transform:translateY(12px) scale(.6);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}`;
    document.head.appendChild(style);
  }

  // ---------- RESOLUTIONS (3) ----------
  const RES_KEY = "iiah_resolutions_v1";
  const CHECK_KEY = "iiah_resolution_checks_v1";

  function todayKey(){
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,"0");
    const day = String(d.getDate()).padStart(2,"0");
    return `${y}-${m}-${day}`;
  }

  function loadRes(){ try { return JSON.parse(localStorage.getItem(RES_KEY) || "[]"); } catch { return []; } }
  function saveRes(arr){ localStorage.setItem(RES_KEY, JSON.stringify(arr)); }
  function loadChecks(){ try { return JSON.parse(localStorage.getItem(CHECK_KEY) || "{}"); } catch { return {}; } }
  function saveChecks(obj){ localStorage.setItem(CHECK_KEY, JSON.stringify(obj)); }

  function streakFor(resIdx, checks){
    const end = new Date();
    let streak = 0;
    for(let i=0;i<370;i++){
      const d = new Date(end.getTime() - i*86400000);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      const day = checks[key];
      if(day && day[String(resIdx)] === true) streak++;
      else break;
    }
    return streak;
  }

  function totalChecks(resIdx, checks){
    let c = 0;
    for(const k of Object.keys(checks)){
      const day = checks[k];
      if(day && day[String(resIdx)] === true) c++;
    }
    return c;
  }

  function renderResolutions(){
    const r1 = byId("r1"); const r2 = byId("r2"); const r3 = byId("r3");
    const saveBtn = byId("saveRes");
    const checkList = byId("checkList");
    const progressGrid = byId("progressGrid");
    const todayLabel = byId("todayLabel");
    if(!r1 || !r2 || !r3 || !saveBtn || !checkList || !progressGrid || !todayLabel) return;

    const res = loadRes();
    if(res.length === 3){
      r1.value = res[0] || "";
      r2.value = res[1] || "";
      r3.value = res[2] || "";
    }

    todayLabel.textContent = `Today: ${todayKey()}`;

    saveBtn.onclick = () => {
      const arr = [r1.value.trim(), r2.value.trim(), r3.value.trim()].map(x => x || "—");
      saveRes(arr);
      renderResolutions();
    };

    const checks = loadChecks();
    const t = todayKey();
    if(!checks[t]) checks[t] = { "0":false, "1":false, "2":false };

    const labels = loadRes();
    checkList.innerHTML = "";
    for(let i=0;i<3;i++){
      const row = document.createElement("div");
      row.className = "checkRow";

      const left = document.createElement("div");
      const label = labels[i] || ("Resolution " + (i+1));
      left.innerHTML = `<div class="label">${label}</div><div class="meta">Streak: ${streakFor(i, checks)} days</div>`;

      const right = document.createElement("div");
      right.className = "toggle";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!checks[t][String(i)];
      cb.onchange = () => {
        checks[t][String(i)] = cb.checked;
        saveChecks(checks);
        renderResolutions();
      };
      right.appendChild(cb);

      row.appendChild(left);
      row.appendChild(right);
      checkList.appendChild(row);
    }

    progressGrid.innerHTML = "";
    for(let i=0;i<3;i++){
      const label = labels[i] || ("Resolution " + (i+1));
      const total = totalChecks(i, checks);
      const pct = Math.max(0, Math.min(100, Math.round((total/365)*100)));
      const div = document.createElement("div");
      div.className = "prog";
      div.innerHTML = `<div class="progTitle">${label}</div><div class="bar"><div class="fill" style="width:${pct}%"></div></div><div class="progMeta">${total} check-ins • ${pct}% of year</div>`;
      progressGrid.appendChild(div);
    }
  }

  // ---------- TIME CAPSULE ----------
  const CAP_UNLOCK_KEY = "iiah_capsule_unlocked_v1";
  const CAP_NOTE_KEY = "iiah_capsule_note_v1";
  const CAP_PASS = "Iiah1225";

  function capTargetDate(){ return new Date("2026-12-25T00:00:00"); }

  function formatCountdown(ms){
    if(ms <= 0) return "Unlocked";
    const s = Math.floor(ms/1000);
    const d = Math.floor(s/86400);
    const h = Math.floor((s%86400)/3600);
    const m = Math.floor((s%3600)/60);
    const ss = s%60;
    const pad = (n) => String(n).padStart(2,"0");
    return `${d}d ${pad(h)}h ${pad(m)}m ${pad(ss)}s`;
  }

  let capTimer = null;
  function renderCapsule(){
    const dateEl = byId("capDate");
    const countEl = byId("capCountdown");
    const pass = byId("capPass");
    const unlockBtn = byId("capUnlock");
    const lockBtn = byId("capLock");
    const vault = byId("capVault");
    const note = byId("capNote");
    const saveNote = byId("capSaveNote");
    const clearNote = byId("capClearNote");

    if(!dateEl || !countEl || !vault) return;

    const target = capTargetDate();
    dateEl.textContent = target.toDateString();

    const tick = () => { countEl.textContent = formatCountdown(target.getTime() - Date.now()); };
    tick();
    if(capTimer) clearInterval(capTimer);
    capTimer = setInterval(tick, 1000);

    const unlocked = localStorage.getItem(CAP_UNLOCK_KEY) === "1";
    vault.style.display = unlocked ? "block" : "none";

    if(unlockBtn && pass){
      unlockBtn.onclick = () => {
        const canTime = (target.getTime() - Date.now()) <= 0;
        const okPass = pass.value.trim() === CAP_PASS;
        if(!canTime){ alert("Not yet. Opens on " + target.toDateString() + "."); return; }
        if(!okPass){ alert("Wrong passcode."); return; }
        localStorage.setItem(CAP_UNLOCK_KEY, "1");
        pass.value = "";
        renderCapsule();
      };
    }

    if(lockBtn){
      lockBtn.onclick = () => { localStorage.removeItem(CAP_UNLOCK_KEY); renderCapsule(); };
    }

    if(note){ note.value = localStorage.getItem(CAP_NOTE_KEY) || ""; }
    if(saveNote && note){ saveNote.onclick = () => { localStorage.setItem(CAP_NOTE_KEY, note.value || ""); alert("Saved."); }; }
    if(clearNote && note){ clearNote.onclick = () => { note.value=""; localStorage.setItem(CAP_NOTE_KEY, ""); }; }
  }

  // ---------- SECRET LETTER ----------
  const SECRET_UNLOCK_KEY = "iiah_secret_unlocked_v3";
  const SECRET_PASS = "Iiah1225";

  function renderSecret(){
    const pass = byId("secretPass");
    const unlockBtn = byId("secretUnlock");
    const lockBtn = byId("secretLock");
    const box = byId("secretBox");
    const hint = byId("secretHint");
    if(!box || !hint) return;

    const unlocked = localStorage.getItem(SECRET_UNLOCK_KEY) === "1";
    box.style.display = unlocked ? "block" : "none";
    hint.textContent = unlocked ? "Unlocked. This is yours." : "Enter the passcode to unlock.";

    if(unlockBtn && pass){
      unlockBtn.onclick = () => {
        if(pass.value.trim() === SECRET_PASS){
          localStorage.setItem(SECRET_UNLOCK_KEY, "1");
          pass.value = "";
          renderSecret();
        } else {
          hint.textContent = "Wrong passcode. Try again.";
        }
      };
    }
    if(lockBtn){
      lockBtn.onclick = () => { localStorage.removeItem(SECRET_UNLOCK_KEY); renderSecret(); };
    }
  }

  // ---------- GAME ----------
  function initGame(){
    const c = byId("gameCanvas");
    const hud = byId("gameHud");
    const startBtn = byId("gameStart");
    const pauseBtn = byId("gamePause");
    const resetBtn = byId("gameReset");
    if(!c || !hud || !startBtn || !pauseBtn || !resetBtn) return;

    const ctx = c.getContext("2d");
    let W=900,H=420, raf=null, running=false;
    let basket = { x:0, y:0, w:150, h:26 };
    let hearts = [];
    let score=0, misses=0, spawn=0;

    function resize(){
      const r = c.getBoundingClientRect();
      c.width = Math.max(360, Math.floor(r.width));
      c.height = 420;
      W=c.width; H=c.height;
      basket.y = H - 54;
      basket.x = (W - basket.w)/2;
      draw();
    }

    function rand(a,b){ return a + Math.random()*(b-a); }

    function heart(x,y,s,color){
      ctx.save();
      ctx.fillStyle=color;
      ctx.shadowColor="rgba(255,79,163,.28)";
      ctx.shadowBlur=18;
      ctx.beginPath();
      ctx.moveTo(x, y + s*0.25);
      ctx.bezierCurveTo(x, y, x - s*0.5, y, x - s*0.5, y + s*0.3);
      ctx.bezierCurveTo(x - s*0.5, y + s*0.6, x, y + s*0.75, x, y + s);
      ctx.bezierCurveTo(x, y + s*0.75, x + s*0.5, y + s*0.6, x + s*0.5, y + s*0.3);
      ctx.bezierCurveTo(x + s*0.5, y, x, y, x, y + s*0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function spawnHeart(){
      hearts.push({
        x: rand(22, W-22),
        y: -24,
        s: rand(18, 30),
        vy: rand(1.8, 3.6),
        drift: rand(-0.5, 0.5),
        color: Math.random()<.5 ? "rgba(255,79,163,.95)" : "rgba(177,15,46,.92)"
      });
    }

    function draw(){
      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,"rgba(255,255,255,.95)");
      g.addColorStop(1,"rgba(255,240,246,.95)");
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);

      ctx.globalAlpha=.35;
      ctx.fillStyle="rgba(231,183,95,.95)";
      for(let i=0;i<22;i++){
        const x = (i*97 + (Date.now()/28)%97) % W;
        const y = (i*49 + (Date.now()/41)%49) % H;
        ctx.beginPath(); ctx.arc(x,y,2.2,0,Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha=1;

      hearts.forEach(h=>{ h.x += h.drift; heart(h.x,h.y,h.s,h.color); });

      ctx.fillStyle="rgba(177,15,46,.92)";
      ctx.fillRect(basket.x, basket.y, basket.w, basket.h);
      ctx.fillStyle="rgba(231,183,95,.95)";
      ctx.fillRect(basket.x+8, basket.y+6, basket.w-16, basket.h-12);

      hud.textContent = `Score: ${score} • Misses: ${misses}/3`;
      if(misses>=3){
        ctx.fillStyle="rgba(177,15,46,.92)";
        ctx.font="1000 24px ui-serif, Georgia, serif";
        ctx.fillText("Round over. Reset and try again.", 18, 40);
      }
    }

    function step(){
      if(!running) return;
      spawn++;
      if(spawn % 26 === 0) spawnHeart();
      hearts.forEach(h=>{ h.y += h.vy; });

      hearts = hearts.filter(h=>{
        const caught = (h.y + h.s >= basket.y) && (h.y <= basket.y + basket.h) &&
          (h.x >= basket.x - 10) && (h.x <= basket.x + basket.w + 10);
        if(caught){ score++; return false; }
        if(h.y > H + 40){ misses++; return false; }
        return true;
      });

      if(misses>=3){ running=false; draw(); return; }
      draw();
      raf = requestAnimationFrame(step);
    }

    function setBasket(px){
      basket.x = Math.max(0, Math.min(W-basket.w, px - basket.w/2));
      draw();
    }

    let dragging=false;
    c.addEventListener("pointerdown", (e)=>{ dragging=true; c.setPointerCapture(e.pointerId); setBasket(e.offsetX); });
    c.addEventListener("pointermove", (e)=>{ if(dragging) setBasket(e.offsetX); });
    c.addEventListener("pointerup", ()=>{ dragging=false; });

    window.addEventListener("keydown", (e)=>{
      if(e.key === "ArrowLeft") basket.x = Math.max(0, basket.x-28);
      if(e.key === "ArrowRight") basket.x = Math.min(W-basket.w, basket.x+28);
      draw();
    });

    startBtn.onclick = ()=>{ if(!running && misses<3){ running=true; raf=requestAnimationFrame(step); } };
    pauseBtn.onclick = ()=>{ running=false; if(raf) cancelAnimationFrame(raf); draw(); };
    resetBtn.onclick = ()=>{ running=false; if(raf) cancelAnimationFrame(raf); score=0; misses=0; hearts=[]; spawn=0; draw(); };

    window.addEventListener("resize", resize);
    resize();
  }

  // ---------- MUSIC + BADDIES (unchanged basics) ----------
  function initMusic(){ /* keep existing file-upload music from your current build if present */ }
  function initBaddies(){ /* keep existing baddies open-new-tab from your current build if present */ }

  // ---------- CHRISTMAS FX (MORE SNOW + TWINKLE LIGHTS) ----------
  function initFx(){
    const canvas = byId("fx");
    if(!canvas) return;
    const ctx = canvas.getContext("2d");

    let W=0,H=0;
    const snowA = [];
    const snowB = [];
    const bulbs = [];

    function resize(){
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function init(){
      snowA.length = 0;
      snowB.length = 0;
      bulbs.length = 0;

      // MORE snow (two layers)
      for(let i=0;i<420;i++){
        snowA.push({ x:Math.random()*W, y:Math.random()*H, r: 0.8+Math.random()*2.2, v: 0.7+Math.random()*1.9, drift:(Math.random()-0.5)*0.7, a:0.85 });
      }
      for(let i=0;i<140;i++){
        snowB.push({ x:Math.random()*W, y:Math.random()*H, r: 1.8+Math.random()*3.6, v: 0.9+Math.random()*2.4, drift:(Math.random()-0.5)*1.0, a:0.55 });
      }

      // lights across top
      for(let i=0;i<34;i++){
        bulbs.push({
          x: (i/(34-1))*W,
          y: 64 + Math.sin(i*0.55)*12,
          r: 5 + Math.random()*4,
          hue: i%4===0 ? [255,79,163] : (i%4===1 ? [231,183,95] : (i%4===2 ? [177,15,46] : [10,106,58])),
          phase: Math.random()*Math.PI*2
        });
      }
    }

    function drawBulbs(){
      bulbs.forEach((b,i)=>{
        const a = 0.35 + (Math.sin(Date.now()/380 + b.phase) * 0.25);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${b.hue[0]},${b.hue[1]},${b.hue[2]},${a})`;
        ctx.shadowColor = `rgba(${b.hue[0]},${b.hue[1]},${b.hue[2]},.35)`;
        ctx.shadowBlur = 18;
        ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if(i>0){
          const p = bulbs[i-1];
          ctx.strokeStyle = "rgba(0,0,0,.12)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo((p.x+b.x)/2, p.y+18, b.x, b.y);
          ctx.stroke();
        }
      });
    }

    function drawSnow(arr){
      arr.forEach(s=>{
        s.y += s.v;
        s.x += s.drift;
        if(s.y > H+10){ s.y = -10; s.x = Math.random()*W; }
        if(s.x < -10) s.x = W+10;
        if(s.x > W+10) s.x = -10;
        ctx.globalAlpha = s.a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function frame(){
      ctx.clearRect(0,0,W,H);
      drawBulbs();
      ctx.fillStyle = "rgba(255,255,255,.95)";
      drawSnow(snowA);
      drawSnow(snowB);
      requestAnimationFrame(frame);
    }

    resize(); init(); frame();
    window.addEventListener("resize", ()=>{ resize(); init(); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initFx();
    initTruths();
    initCard();
    initNY();
    initGame();
    startNewYear();
    renderResolutions();
    renderCapsule();
    renderSecret();
  });

})();

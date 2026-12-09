/* الحلقة الرئيسية: الحالات، المراحل، المقطع الافتتاحي، الرسم. */
(function () {
  'use strict';

  const { TILE, W, H, PW } = Physics;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const SAVE_KEY = 'zedpou.redgoblin.progress';
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const $ = (id) => document.getElementById(id);
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

  let mode = 'menu';          // menu | intro | play | puzzle | pause | end
  let pausedFrom = 'play';
  let stageIndex = 0;
  let stage = null, world = null, player = null;
  let intro = null;
  const goblin = { x: 0, y: 0, visible: false };
  const rope = { cut: false };
  let solved = false;
  let jumpBuf = 0;
  let clock = 0;
  let stageClock = 0;
  let last = 0;

  function loadProgress() {
    try {
      const n = parseInt(localStorage.getItem(SAVE_KEY), 10);
      return Number.isInteger(n) && n >= 0 && n < STAGES.length ? n : 0;
    } catch (e) { return 0; }
  }

  function saveProgress(n) {
    try { localStorage.setItem(SAVE_KEY, String(n)); } catch (e) { /* التخزين اختياري */ }
  }

  function startStage(i) {
    stageIndex = i;
    stage = STAGES[i];
    world = Physics.buildWorld(stage);
    player = Physics.makePlayer(stage);
    solved = false;
    jumpBuf = 0;
    stageClock = 0;
    rope.cut = false;
    goblin.visible = false;
    intro = { t: 0, cutDone: false };
    mode = 'intro';
    UI.hideScreens();
    UI.setStageLabel(`المرحلة ${stage.id} من ${STAGES.length}: ${stage.title}`);
    UI.showCaption(stage.intro.join(' '), 0);
    saveProgress(i);
  }

  function endIntro() {
    mode = 'play';
    goblin.visible = false;
    UI.hideCaption();
  }

  function updateIntro(dt) {
    intro.t += dt;
    if (intro.t > 1 && (Input.consume('interact') || Input.consume('jump'))) intro.t = 6;
    const t = intro.t;
    const tx = stage.panel[0] * TILE + TILE / 2;
    const ty = stage.panel[1] * TILE + TILE / 2;
    if (t < 2) {
      const k = smooth(t / 2);
      goblin.visible = true;
      goblin.x = lerp(W * TILE + 60, tx + 70, k);
      goblin.y = lerp(-90, ty - 70, k);
    } else if (t < 4.5) {
      goblin.visible = true;
      goblin.x = tx + 70;
      goblin.y = ty - 70;
      if (!intro.cutDone && t >= 2.2) {
        intro.cutDone = true;
        rope.cut = true;
        SFX.play('rope');
        SFX.play('laugh');
        UI.showCaption(stage.goblinLine, 2600);
      }
    } else if (t < 6) {
      const k = smooth((t - 4.5) / 1.5);
      goblin.x = lerp(tx + 70, W * TILE + 60, k);
      goblin.y = lerp(ty - 70, -90, k);
    } else {
      endIntro();
    }
  }

  function tryInteract() {
    const [px, py] = stage.panel;
    const cx = px * TILE + TILE / 2;
    const cy = py * TILE + TILE / 2;
    const dist = Math.hypot(player.x + PW / 2 - cx, player.y + 15 - cy);
    if (dist > 90) {
      UI.showCaption('اقترب من اللوحة أولاً.', 1500);
      return;
    }
    mode = 'puzzle';
    Input.clear();
    UI.openPuzzle(Puzzles.PUZZLES[stage.puzzle], onSolved);
  }

  function onSolved() {
    solved = true;
    Physics.setDoor(world, true);
    mode = 'play';
    UI.showCaption(stage.solvedLine, 3500);
  }

  function advance() {
    if (stageIndex + 1 < STAGES.length) {
      startStage(stageIndex + 1);
    } else {
      mode = 'end';
      saveProgress(0);
      UI.hideCaption();
      UI.showScreen('screen-end');
    }
  }

  function updatePlay(dt) {
    if (Input.consume('jump')) jumpBuf = 0.12;
    else jumpBuf = Math.max(0, jumpBuf - dt);
    const input = { left: Input.held.left, right: Input.held.right, jump: jumpBuf > 0 };
    if (Physics.step(player, world, input, dt)) jumpBuf = 0;
    if (Input.consume('interact') && !solved) tryInteract();
    if (solved && Physics.reachedDoor(player, world)) advance();
    if (player.y > H * TILE + 120) startStage(stageIndex);
  }

  function resume() {
    mode = pausedFrom;
    UI.hideScreens();
  }

  function toMenu() {
    mode = 'menu';
    UI.hideCaption();
    UI.showScreen('screen-menu');
    $('btn-continue').hidden = loadProgress() === 0;
  }

  function handleGlobalKeys() {
    if (Input.consume('pause')) {
      if (mode === 'puzzle') { UI.closePuzzle(); mode = 'play'; }
      else if (mode === 'pause') resume();
      else { pausedFrom = mode; mode = 'pause'; UI.showScreen('screen-pause'); }
    }
    if (mode !== 'puzzle' && Input.consume('restart')) startStage(stageIndex);
  }

  /* ---------- الرسم ---------- */

  function drawDecor() {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const d of stage.decor || []) {
      const x = d.x * TILE + TILE / 2;
      const y = d.y * TILE + TILE / 2;
      if (d.kind === 'plate') {
        ctx.fillStyle = '#1f1f1f';
        ctx.fillRect(x - 22, y - 14, 44, 28);
        ctx.strokeStyle = '#3a3a3a';
        ctx.strokeRect(x - 21.5, y - 13.5, 43, 27);
        ctx.fillStyle = '#d6d3cc';
        ctx.font = 'bold 16px Cairo, Tahoma, sans-serif';
        ctx.fillText(d.text, x, y + 1);
      } else {
        ctx.fillStyle = d.kind === 'faint' ? 'rgba(184,0,0,0.3)' : '#6b6b6b';
        ctx.font = '18px Cairo, Tahoma, sans-serif';
        ctx.fillText(d.text, x, y);
      }
    }
    if (stage.wallText) {
      const wt = stage.wallText;
      let a = 1;
      if (stageClock > 3) a = Math.max(0.12, 1 - (stageClock - 3) / 7);
      ctx.fillStyle = `rgba(184,0,0,${a})`;
      ctx.font = 'bold 26px monospace';
      ctx.fillText(wt.text, wt.x * TILE + TILE / 2, wt.y * TILE + TILE / 2);
    }
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  function drawPlatforms() {
    for (const [x, y, wd] of stage.platforms) {
      ctx.fillStyle = '#262626';
      ctx.fillRect(x * TILE, y * TILE, wd * TILE, 10);
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(x * TILE, y * TILE, wd * TILE, 3);
    }
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(0, 0, TILE, H * TILE);
    ctx.fillRect((W - 1) * TILE, 0, TILE, H * TILE);
    ctx.fillRect(0, (H - 1) * TILE, W * TILE, TILE);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(0, (H - 1) * TILE, W * TILE, 3);
  }

  function drawDoor() {
    const [dx, dy] = stage.door;
    const x = dx * TILE, y = dy * TILE, hgt = TILE * 2;
    if (solved) {
      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(x, y, TILE, hgt);
      ctx.strokeStyle = '#3a3a3a';
      ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, hgt - 1);
    } else {
      const pulse = reduceMotion ? 0.6 : 0.4 + 0.3 * Math.sin(clock * 3);
      ctx.fillStyle = '#1a0000';
      ctx.fillRect(x, y, TILE, hgt);
      ctx.strokeStyle = `rgba(184,0,0,${Math.min(1, pulse + 0.3)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, TILE - 2, hgt - 2);
      ctx.lineWidth = 1;
    }
  }

  function drawPanel() {
    const [px, py] = stage.panel;
    const x = px * TILE + 5, y = py * TILE + 4;
    ctx.fillStyle = '#1f1f1f';
    ctx.fillRect(x, y, 22, 26);
    ctx.strokeStyle = '#3a3a3a';
    ctx.strokeRect(x + 0.5, y + 0.5, 21, 25);
    const pulse = reduceMotion ? 0.8 : 0.5 + 0.5 * Math.sin(clock * 4);
    ctx.fillStyle = solved ? '#3b0a0a' : `rgba(239,43,43,${0.4 + 0.6 * pulse})`;
    ctx.beginPath();
    ctx.arc(x + 11, y + 13, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRope() {
    const x = stage.panel[0] * TILE + TILE / 2;
    const panelTop = stage.panel[1] * TILE + 4;
    ctx.strokeStyle = '#5a1010';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, rope.cut ? 40 : panelTop);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function drawGoblin() {
    const bob = Math.sin(clock * 8) * 3;
    ctx.save();
    ctx.translate(goblin.x, goblin.y + bob);
    ctx.fillStyle = '#b80000';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a0000';
    ctx.beginPath();
    ctx.moveTo(-14, -14); ctx.lineTo(-22, -34); ctx.lineTo(-6, -22); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -14); ctx.lineTo(22, -34); ctx.lineTo(6, -22); ctx.fill();
    ctx.fillStyle = '#ffcc66';
    ctx.beginPath();
    ctx.arc(-7, -4, 3, 0, Math.PI * 2);
    ctx.arc(7, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHero() {
    const cx = player.x + PW / 2;
    const top = player.y;
    const walking = player.onGround && (Input.held.left || Input.held.right);
    const swing = walking ? Math.sin(player.walk) * 5 : 0;
    const grd = ctx.createRadialGradient(cx, top + 14, 4, cx, top + 14, 90);
    grd.addColorStop(0, 'rgba(255,170,90,0.18)');
    grd.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(cx - 90, top - 76, 180, 180);
    ctx.save();
    ctx.translate(cx, 0);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = '#8a867e';
    ctx.fillRect(-5, top + 22, 4, 8 + swing * 0.3);
    ctx.fillRect(1, top + 22, 4, 8 - swing * 0.3);
    ctx.fillStyle = '#d6d3cc';
    ctx.fillRect(-6, top + 10, 12, 12);
    ctx.beginPath();
    ctx.arc(0, top + 7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb35c';
    ctx.fillRect(7, top + 14, 3, 4);
    ctx.restore();
  }

  function drawWebFlicker() {
    if (reduceMotion) return;
    const a = 0.03 + 0.03 * (0.5 + 0.5 * Math.sin(clock * 7));
    ctx.fillStyle = `rgba(184,0,0,${a})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, '#161616');
    g.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!stage) return;
    drawDecor();
    drawPlatforms();
    drawDoor();
    drawPanel();
    if (mode === 'intro') drawRope();
    if (goblin.visible) drawGoblin();
    drawHero();
    if (stage.id === 7 && mode === 'play' && !solved) drawWebFlicker();
  }

  /* ---------- الحلقة ---------- */

  function frame(now) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    if (mode !== 'menu' && mode !== 'end') handleGlobalKeys();
    if (mode === 'intro') { stageClock += dt; updateIntro(dt); }
    else if (mode === 'play') { stageClock += dt; updatePlay(dt); }
    else if (mode === 'puzzle' && !UI.isOpen()) mode = 'play';
    draw();
    requestAnimationFrame(frame);
  }

  function bind() {
    $('btn-start').addEventListener('click', () => startStage(0));
    $('btn-continue').addEventListener('click', () => startStage(loadProgress()));
    $('btn-resume').addEventListener('click', resume);
    $('btn-restart-stage').addEventListener('click', () => startStage(stageIndex));
    $('btn-to-menu').addEventListener('click', toMenu);
    $('btn-restart-all').addEventListener('click', () => { saveProgress(0); startStage(0); });
    $('btn-pause').addEventListener('click', () => {
      if (mode === 'play' || mode === 'intro') {
        pausedFrom = mode;
        mode = 'pause';
        UI.showScreen('screen-pause');
      }
    });
    for (const b of document.querySelectorAll('[data-action]')) {
      const act = b.dataset.action;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); Input.touch(act, true); });
      const up = () => Input.touch(act, false);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointerleave', up);
      b.addEventListener('pointercancel', up);
    }
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      $('touch').hidden = false;
    }
    canvas.addEventListener('click', () => canvas.focus());
  }

  bind();
  toMenu();
  requestAnimationFrame(frame);
})();

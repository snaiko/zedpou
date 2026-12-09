/* واجهة اللوحات والتعليقات والشاشات (DOM). */
(function (root) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let puzzle = null;
  let onSolved = null;
  let solvedNow = false;
  let fails = 0;
  let sel = [];
  let seq = [];
  let order = [];
  let timer = null;
  let remaining = 0;

  function feedback(msg, kind) {
    const f = $('puzzle-feedback');
    f.textContent = msg;
    f.className = kind || '';
  }

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeBtn(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(label);
    return b;
  }

  function fail(msg) {
    fails++;
    feedback(msg, 'error');
    if (typeof SFX !== 'undefined') SFX.play('error');
    if (fails >= 2 && puzzle.hint) $('puzzle-hint').hidden = false;
  }

  function solve() {
    solvedNow = true;
    stopTimer();
    feedback('صحيح. تتحرك الآلية.', 'ok');
    if (typeof SFX !== 'undefined') SFX.play('success');
    const cb = onSolved;
    setTimeout(() => { closePuzzle(); if (cb) cb(); }, 900);
  }

  function pickGrid(label) {
    if (solvedNow) return;
    if (sel.includes(label)) sel = sel.filter((v) => v !== label);
    else sel.push(label);
    if (sel.length === puzzle.count) {
      if (puzzle.check(sel.slice())) return solve();
      fail('هذه المجموعة لا تعمل. أعد المحاولة.');
      sel = [];
    }
    render();
  }

  function pressSeq(label) {
    if (solvedNow) return;
    seq.push(label);
    if (seq.length === puzzle.length) {
      if (puzzle.check(seq.slice())) return solve();
      fail('الترتيب خاطئ، والمحطات أعادت ضبط نفسها.');
      seq = [];
    }
    render();
  }

  function submitInput() {
    if (solvedNow) return;
    const v = $('puzzle-input').value;
    if (puzzle.check(v)) return solve();
    fail('الإجابة غير صحيحة.');
    render();
  }

  function renderGrid(body) {
    const g = document.createElement('div');
    g.className = 'grid';
    for (const label of order) {
      const b = makeBtn(label);
      if (sel.includes(label)) b.className = 'on';
      b.addEventListener('click', () => pickGrid(label));
      g.appendChild(b);
    }
    body.appendChild(g);
  }

  function renderSequence(body) {
    const g = document.createElement('div');
    g.className = 'grid seq';
    for (const label of puzzle.labels) {
      const b = makeBtn(label);
      b.addEventListener('click', () => pressSeq(label));
      g.appendChild(b);
    }
    body.appendChild(g);
    const shown = document.createElement('p');
    shown.className = 'seq-shown';
    shown.textContent = seq.length ? seq.join(' - ') : '—';
    body.appendChild(shown);
  }

  function renderInput(body) {
    const row = document.createElement('div');
    row.className = 'input-row';
    const inp = document.createElement('input');
    inp.id = 'puzzle-input';
    inp.type = 'text';
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.setAttribute('aria-label', 'الإجابة');
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submitInput(); }
    });
    const ok = makeBtn('تحقق');
    ok.addEventListener('click', submitInput);
    row.append(inp, ok);
    body.appendChild(row);
    setTimeout(() => inp.focus(), 0);
  }

  function render() {
    const body = $('puzzle-body');
    body.innerHTML = '';
    if (puzzle.type === 'grid') renderGrid(body);
    else if (puzzle.type === 'sequence') renderSequence(body);
    else renderInput(body);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function startTimer() {
    stopTimer();
    const bar = $('puzzle-timer');
    if (!puzzle.timeLimit) { bar.hidden = true; return; }
    bar.hidden = false;
    remaining = puzzle.timeLimit;
    timer = setInterval(() => {
      if (solvedNow) return;
      remaining -= 0.1;
      const k = Math.max(0, remaining / puzzle.timeLimit);
      bar.firstElementChild.style.transform = `scaleX(${k})`;
      bar.classList.toggle('flicker', k < 0.35 && !reduceMotion);
      if (remaining <= 0) {
        stopTimer();
        fail('انطفأ الضوء قبل أن تكتمل الشبكة. أعد المحاولة.');
        sel = [];
        render();
        startTimer();
      }
    }, 100);
  }

  function openPuzzle(p, cb) {
    puzzle = p;
    onSolved = cb;
    solvedNow = false;
    fails = 0;
    sel = [];
    seq = [];
    order = p.type === 'grid' ? (p.shuffle ? shuffled(p.labels) : p.labels.slice()) : [];
    $('puzzle-title').textContent = p.title;
    $('puzzle-prompt').textContent = p.prompt;
    $('puzzle-hint').hidden = true;
    $('puzzle').hidden = false;
    feedback('');
    render();
    startTimer();
  }

  function closePuzzle() {
    stopTimer();
    $('puzzle').hidden = true;
    $('puzzle-body').innerHTML = '';
    puzzle = null;
    onSolved = null;
  }

  function isOpen() { return !!puzzle; }

  let captionTimer = null;
  let typing = null;

  function showCaption(text, hold) {
    const c = $('caption');
    clearTimeout(captionTimer);
    clearInterval(typing);
    c.hidden = false;
    c.textContent = '';
    if (reduceMotion) {
      c.textContent = text;
    } else {
      let i = 0;
      typing = setInterval(() => {
        c.textContent = text.slice(0, ++i);
        if (i >= text.length) { clearInterval(typing); typing = null; }
      }, 28);
    }
    if (hold) captionTimer = setTimeout(hideCaption, hold + text.length * 28);
  }

  function hideCaption() {
    clearTimeout(captionTimer);
    clearInterval(typing);
    typing = null;
    $('caption').hidden = true;
  }

  function setStageLabel(t) { $('stage-label').textContent = t; }

  function showScreen(id) {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  }

  function hideScreens() {
    for (const s of document.querySelectorAll('.screen')) s.hidden = true;
  }

  $('puzzle-close').addEventListener('click', closePuzzle);
  $('puzzle-hint').addEventListener('click', () => {
    if (puzzle && puzzle.hint) feedback('تلميح: ' + puzzle.hint, 'hint');
  });

  root.UI = {
    openPuzzle, closePuzzle, isOpen, showCaption, hideCaption,
    setStageLabel, showScreen, hideScreens
  };
})(window);

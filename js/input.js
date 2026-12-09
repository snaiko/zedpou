/* إدخال موحد: لوحة المفاتيح وأزرار اللمس تُرسل نفس الأفعال. */
(function (root) {
  'use strict';

  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    KeyE: 'interact', Enter: 'interact', Escape: 'pause', KeyR: 'restart'
  };
  const held = { left: false, right: false, jump: false };
  const queue = { jump: false, interact: false, pause: false, restart: false };

  function isTyping() {
    const t = document.activeElement && document.activeElement.tagName;
    return t === 'INPUT' || t === 'TEXTAREA';
  }

  function setAction(action, down) {
    if (action in held) held[action] = down;
    if (down && action in queue) queue[action] = true;
  }

  document.addEventListener('keydown', (e) => {
    const action = KEYS[e.code];
    if (!action) return;
    if (isTyping() && action !== 'pause') return;
    if (action === 'jump' || e.code === 'Space') e.preventDefault();
    if (e.repeat) { if (action in held) held[action] = true; return; }
    setAction(action, true);
  });

  document.addEventListener('keyup', (e) => {
    const action = KEYS[e.code];
    if (action && action in held) held[action] = false;
  });

  window.addEventListener('blur', () => { held.left = held.right = held.jump = false; });

  function consume(action) {
    if (queue[action]) { queue[action] = false; return true; }
    return false;
  }

  function clear() { for (const k in queue) queue[k] = false; }

  function touch(action, down) { setAction(action, down); }

  root.Input = { held, consume, clear, touch };
})(window);

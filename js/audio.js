/* نقاط ربط الصوت. كل حدث له ملف، أو null إن لم يُنتَج بعد فيبقى صامتاً. */
(function (root) {
  'use strict';

  const SOUNDS = {
    rope: 'assets/sfx/rope.mp3', // قطع الخيط، من ElevenLabs
    laugh: null,                 // ضحكة العفريت (بشرية، لم تُنتج بعد)
    gasp: null,                  // شهقة الظهور
    success: null,               // همهمة النجاح
    error: null                  // أنفاس الخطأ
  };

  const cache = {};
  let enabled = true;

  function play(name, volume) {
    const src = SOUNDS[name];
    if (!src || !enabled) return;
    try {
      let a = cache[name];
      if (!a) { a = new Audio(src); cache[name] = a; }
      a.volume = volume == null ? 0.6 : volume;
      a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* الصوت اختياري */ }
  }

  function setEnabled(v) { enabled = !!v; }

  root.SFX = { play, setEnabled, SOUNDS };
})(window);

/* اختبارات بسيطة بلا مكتبات: node tests/test.js */
const assert = require('assert');
const { PUZZLES } = require('../js/puzzles.js');
const { STAGES } = require('../js/stages.js');

let passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok -', name); }

t('عقدة البداية: ثلاثة أرقام مجموعها 15', () => {
  assert.strictEqual(PUZZLES.knot.check([2, 4, 9]), true);
  assert.strictEqual(PUZZLES.knot.check([1, 2, 3]), false);
});
t('خيوط الدم: 101 فقط', () => {
  assert.strictEqual(PUZZLES.crimson.check('101'), true);
  assert.strictEqual(PUZZLES.crimson.check('5'), false);
});
t('متاهة المرايا: الترتيب 4 ثم 2 ثم 3 ثم 1', () => {
  assert.strictEqual(PUZZLES.mirror.check([4, 2, 3, 1]), true);
  assert.strictEqual(PUZZLES.mirror.check([1, 2, 3, 4]), false);
});
t('حسابات العفريت: القيمة 25', () => {
  assert.strictEqual(PUZZLES.arithmetic.check('25'), true);
  assert.strictEqual(PUZZLES.arithmetic.check('17'), false);
});
t('نقطة اللاعودة: العقدتان 0 و8', () => {
  assert.strictEqual(PUZZLES.deadlock.check([8, 0]), true);
  assert.strictEqual(PUZZLES.deadlock.check([0, 2]), false);
});
t('ظل المشنقة: python بأي حالة للأحرف', () => {
  assert.strictEqual(PUZZLES.hangman.check('Python'), true);
  assert.strictEqual(PUZZLES.hangman.check('pythn'), false);
});
t('شبكة العنكبوت: الزوايا 0 و2 و6 و8', () => {
  assert.strictEqual(PUZZLES.web.check([0, 2, 6, 8]), true);
  assert.strictEqual(PUZZLES.web.check([0, 1, 6, 8]), false);
});
t('غرفة الضغط: 60', () => {
  assert.strictEqual(PUZZLES.psych.check('60'), true);
});
t('الخيانة النهائية: الفهارس الفردية 1 و3 و5 و7', () => {
  assert.strictEqual(PUZZLES.betrayal.check([7, 5, 3, 1]), true);
  assert.strictEqual(PUZZLES.betrayal.check([0, 2, 4, 6]), false);
});
t('قمة الجنون: REDGOBLIN بأي حالة للأحرف', () => {
  assert.strictEqual(PUZZLES.core.check('redgoblin'), true);
});

t('المراحل: عشر مراحل ولكل مرحلة لغز موجود', () => {
  assert.strictEqual(STAGES.length, 10);
  for (const s of STAGES) assert.ok(PUZZLES[s.puzzle], `لغز غير موجود: ${s.puzzle}`);
});
t('المراحل: المخرج والبداية واللوحة داخل العالم', () => {
  for (const s of STAGES) {
    for (const [x, y] of [s.start, s.panel, s.door]) {
      assert.ok(x >= 0 && x < 30 && y >= 0 && y < 16, `إحداثيات خارج العالم في المرحلة ${s.id}`);
    }
  }
});
t('المراحل: القفزات ممكنة (ارتفاع حتى 4 بلاطات، وفجوة حتى 3)', () => {
  for (const s of STAGES) {
    const chain = [{ x: s.start[0], y: 15, w: 1 }, ...s.platforms.map(([x, y, w]) => ({ x, y, w }))]
      .sort((a, b) => a.x - b.x);
    for (let i = 1; i < chain.length; i++) {
      const prev = chain[i - 1], cur = chain[i];
      const gap = cur.x - (prev.x + prev.w);
      const rise = prev.y - cur.y;
      assert.ok(gap <= 3, `فجوة كبيرة في المرحلة ${s.id} بين x=${prev.x} و x=${cur.x}`);
      assert.ok(rise <= 4, `ارتفاع كبير في المرحلة ${s.id} عند x=${cur.x}`);
    }
  }
});

console.log(`\nنجح ${passed} اختبار`);

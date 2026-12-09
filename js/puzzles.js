/* ألغاز العفريت الأحمر: منطق خالص بلا واجهة، لذلك يمكن اختباره بسهولة. */
(function (root) {
  'use strict';

  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sameSet = (a, b) => {
    const x = [...a].sort((p, q) => p - q);
    const y = [...b].sort((p, q) => p - q);
    return x.length === y.length && x.every((v, i) => v === y[i]);
  };

  const PUZZLES = {
    knot: {
      id: 'knot', title: 'عقدة البداية', type: 'grid', count: 3,
      labels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      prompt: 'اختر ثلاثة أزرار بالضبط، يكون مجموع قيمها 15.',
      check: (sel) => sum(sel) === 15,
      hint: 'فكّر في الأعداد التي تجمع 15 بثلاثة في صف أو عمود أو قطر من مربع 3×3.'
    },
    crimson: {
      id: 'crimson', title: 'خيوط الدم', type: 'input',
      prompt: 'أدخل الرمز الثنائي على الوحدة. الرقم المخفي بجانب الخيط هو مرجعك.',
      check: (v) => String(v).trim() === '101',
      hint: 'حوّل الرقم المخفي بجانب الخيط إلى النظام الثنائي.'
    },
    mirror: {
      id: 'mirror', title: 'متاهة المرايا', type: 'sequence', length: 4,
      labels: [1, 2, 3, 4],
      prompt: 'اضغط المحطات الأربع بالترتيب الصحيح. المرايا قلبت الترتيب.',
      check: (seq) => seq.join('') === '4231',
      hint: 'الانعكاس يقلب الترتيب، فاحسب الترتيب الصحيح قبل أن تضغط.'
    },
    arithmetic: {
      id: 'arithmetic', title: 'حسابات العفريت', type: 'input',
      prompt: 'المعادلة: 42 − ؟ = X. ابحث عن العدد المطموس بين الأرقام الموجودة في المكان، ثم أدخل قيمة X.',
      check: (v) => String(v).trim() === '25',
      hint: 'ليست كل الأرقام في المكان صحيحة. اختر الرقم الذي يجعل المعادلة صحيحة.'
    },
    deadlock: {
      id: 'deadlock', title: 'نقطة اللاعودة', type: 'grid', count: 2,
      labels: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      prompt: 'فعّل العقدتين اللتين تمثلان طرفي القطر الأساسي للشبكة.',
      check: (sel) => sameSet(sel, [0, 8]),
      hint: 'طرفا القطر هما الزاويتان المتقابلتان في الشبكة.'
    },
    hangman: {
      id: 'hangman', title: 'ظل المشنقة', type: 'input',
      prompt: 'أدخل الكلمة التي حُفرت على الجدار ثم تلاشت. الحروف الكبيرة والصغيرة سواء.',
      check: (v) => String(v).trim().toLowerCase() === 'python',
      hint: 'راقب ما بقي من الكلمة على الجدار، فالحروف الباقية تكفي للتعرف عليها.'
    },
    web: {
      id: 'web', title: 'شبكة العنكبوت الملعونة', type: 'grid', count: 4,
      labels: [0, 1, 2, 3, 4, 5, 6, 7, 8], timeLimit: 25,
      prompt: 'فعّل زوايا الشبكة الأربع قبل أن ينطفئ الضوء الأحمر.',
      check: (sel) => sameSet(sel, [0, 2, 6, 8]),
      hint: 'الزوايا الأربع للشبكة فقط، لا الوسط ولا الحواف.'
    },
    psych: {
      id: 'psych', title: 'غرفة الضغط النفسي', type: 'input',
      prompt: 'احسب قيمة (8 × 8) − 4 وأدخل الناتج على الصمام.',
      check: (v) => String(v).trim() === '60',
      hint: 'ابدأ بما بين الأقواس، ثم أكمل العملية.'
    },
    betrayal: {
      id: 'betrayal', title: 'الخيانة النهائية', type: 'grid', count: 4,
      labels: [0, 1, 2, 3, 4, 5, 6, 7, 8], shuffle: true,
      prompt: 'العفريت خلط مواقع الأزرار. اختر الأزرار ذات الأرقام الفردية.',
      check: (sel) => sameSet(sel, [1, 3, 5, 7]),
      hint: 'الأرقام المطبوعة على الأزرار ثابتة، حتى لو تغيّر مكانها.'
    },
    core: {
      id: 'core', title: 'قمة الجنون', type: 'input',
      prompt: 'أدخل مفتاح التجاوز النهائي على لوحة القفل.',
      check: (v) => String(v).trim().toUpperCase() === 'REDGOBLIN',
      hint: 'اسم العفريت بالإنجليزية، بلا مسافات.'
    }
  };

  const api = { PUZZLES, sum, sameSet };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Puzzles = api;
})(typeof window !== 'undefined' ? window : globalThis);

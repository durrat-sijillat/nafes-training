/* دُرّة السجلات – تدريبات نافس – الصف الثالث المتوسط – الإصدار 2
   تدريب (10) ثم اختبار (5) لكل مهارة، وشهادة PDF لكل مادة عند اجتياز كل المهارات بـ 80% فأكثر.
   ترتيب الأسئلة والخيارات يتغيّر في كل محاولة (والإجابة الصحيحة تتبع خيارها).
   يُحمَّل بعد كل سكربتات الصفحة (بعد g6v2 و g3v2). لا يغيّر ملفاتها ولا مفاتيح الحفظ. */
(function () {
  if (typeof G9V2_READING === "undefined" || typeof G9V2_MATH === "undefined" || typeof G9V2_SCIENCE === "undefined") { console.warn("g9v2: ملف البيانات غير محمّل"); return; }
  if (window.__g9v2Loaded) return; window.__g9v2Loaded = true;
  var G9_SUBJECTS = [G9V2_READING, G9V2_MATH, G9V2_SCIENCE];
  var G9_GRADE = "الثالث المتوسط";
  var G9_STORE = (typeof STORE_URL !== "undefined") ? STORE_URL : "https://durrat-sijillat.com";
  var G9_CERT_KEY = (typeof CERT_KEY !== "undefined") ? CERT_KEY : "durrah_nafs_certs_v1";
  function g9Access(id) {
    if (window.DurraActivation) return DurraActivation.canAccess(id);
    if (typeof canAccess === "function") return canAccess(id);
    return false;
  }
  function g9Badge() {
    return (window.DurraActivation && DurraActivation.badgeText) ? DurraActivation.badgeText() : "تجربة مجانية محدودة";
  }
  var CODE_LETTER = { reading9v2: "R", math9v2: "M", science9v2: "S" };

  var g9 = { screen: "home", subject: null, domain: "all", onlyOpen: false, skill: null, mode: "train", index: 0, answers: [], cur: [], locked: false, timeLeft: 360, timer: null, last: null, pendingCert: null };
  window.g9 = g9;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function skillsOf(sub) { return sub.domains.flatMap(function (d) { return d.skills.map(function (s) { return Object.assign({}, s, { domain: d.name, subjectId: sub.id }); }); }); }
  function allSkills() { return G9_SUBJECTS.flatMap(skillsOf); }
  function subById(id) { return G9_SUBJECTS.find(function (s) { return s.id === id; }); }
  function us() { if (!userState.skills || typeof userState.skills !== "object") userState.skills = {}; return userState; }
  function st(id) { return (us().skills[id]) || { trainDone: false, trainBest: 0, testBest: 0, testAttempts: 0, percent: 0, bestScore: 0, stars: 0, attempts: 0 }; }
  function passed(s) { return (s.testBest || 0) >= 4; }
  function stats(sub) { var k = skillsOf(sub); return { total: k.length, train: k.filter(function (s) { return st(s.id).trainDone; }).length, passed: k.filter(function (s) { return passed(st(s.id)); }).length }; }
  function eligible(sub) { var x = stats(sub); return x.train === x.total && x.passed === x.total; }
  function save(id, patch) {
    us().skills[id] = Object.assign({}, st(id), patch);
    if (typeof persistState === "function") persistState();
    if (typeof renderLiveStatsBar === "function") renderLiveStatsBar(true);
  }
  function bar(p) { return '<div class="mt-2 h-2 rounded-full bg-[#F3EAD5]"><div class="h-full rounded-full bg-[#C5A059]" style="width:' + p + '%"></div></div>'; }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function rnd(n) { if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } return Math.floor(Math.random() * n); }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* نسخة عشوائية من الأسئلة: ترتيب جديد للأسئلة وللخيارات، مع تحديث رقم الإجابة الصحيحة */
  function shuffled(list) {
    return shuffle(list).map(function (q) {
      var order = shuffle([0, 1, 2, 3].slice(0, q.options.length));
      return { question: q.question, passage: q.passage, explanation: q.explanation, options: order.map(function (k) { return q.options[k]; }), correct: order.indexOf(q.correct) };
    });
  }

  function render() {
    var box = document.getElementById("app-container");
    if (!box) return;
    if (g9.screen === "home") box.innerHTML = vHome();
    else if (g9.screen === "subject") box.innerHTML = vSubject();
    else if (g9.screen === "skill") box.innerHTML = vSkill();
    else if (g9.screen === "quiz") { box.innerHTML = vQuiz(); startTimer(); }
    else if (g9.screen === "result") box.innerHTML = vResult();
    else if (g9.screen === "progress") box.innerHTML = vProgress();
    else if (g9.screen === "certform") box.innerHTML = vCertForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function go(screen, extra) { stopTimer(); Object.assign(g9, extra || {}); g9.screen = screen; render(); }
  function stopTimer() { if (g9.timer) { clearInterval(g9.timer); g9.timer = null; } }
  function startTimer() {
    stopTimer();
    if (g9.mode !== "test" || g9.locked) return;
    g9.timer = setInterval(function () {
      var el = document.getElementById("g9-time");
      if (!el || g9.screen !== "quiz") { stopTimer(); return; }
      g9.timeLeft -= 1;
      el.textContent = fmtTime(g9.timeLeft);
      if (g9.timeLeft <= 0) { stopTimer(); submit(true); }
    }, 1000);
  }
  function fmtTime(s) { s = Math.max(0, s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  function enterG9() { if (typeof viewState !== "undefined") viewState.selectedGrade = "grade9"; go("home"); }

  function vHome() {
    var all = allSkills(); var p = all.filter(function (s) { return passed(st(s.id)); }).length;
    var lvl = (document.getElementById("stat-level") || {}).textContent || "برونزي";
    return '<div class="space-y-6" id="g9-home">' +
      '<p class="text-xs text-navy/70"><button type="button" onclick="navigateTo(\'home\')" class="underline">الرئيسية</button> / الثالث المتوسط</p>' +
      '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-6">' +
        '<div class="flex flex-wrap gap-2"><span class="rounded-full bg-[#14284B] px-3 py-1 text-xs text-[#E5C47B]">الصف الثالث المتوسط • تدريب ثم اختبار لكل مهارة</span><span class="rounded-full bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#14284B]">' + g9Badge() + '</span></div>' +
        '<h2 class="mt-3 font-display text-4xl text-[#14284B]">تدريبات نافس</h2>' +
        '<p class="mt-1 font-display text-3xl text-[#C5A059]">جاهزون للمنافسة</p>' +
        '<p class="mt-2 text-sm text-[#14284B]">المهارات مبنية على مجالات الاختبارات الوطنية للصف الثالث المتوسط – تدريبات استرشادية غير رسمية</p>' +
        '<div class="mt-4 grid gap-3 sm:grid-cols-3">' +
          '<div class="rounded-xl bg-white/70 p-3"><p class="text-xs">مستواك الحالي</p><p class="font-bold">' + esc(lvl) + '</p></div>' +
          '<div class="rounded-xl bg-white/70 p-3"><p class="text-xs">المهارات المجتازة</p><p class="font-bold" id="g9-passed-count">' + p + ' من ' + all.length + '</p></div>' +
          '<button type="button" onclick="g9Go(\'progress\')" class="rounded-xl bg-[#C5A059] p-3 font-bold text-[#14284B]">عرض لوحة التقدّم</button>' +
        '</div></section>' +
      (typeof g6Features === "function" ? g6Features() : "") +
      certBox() +
      '<div class="grid gap-4 md:grid-cols-3" id="g9-subjects">' + G9_SUBJECTS.map(function (sub) {
        var x = stats(sub);
        return '<button type="button" data-g9-subject="' + sub.id + '" onclick="g9OpenSubject(\'' + sub.id + '\')" class="rounded-2xl border border-[#C5A059] bg-white p-5 text-right">' +
          '<div class="text-3xl">' + sub.icon + '</div><h3 class="mt-2 font-display text-2xl text-[#14284B]">' + sub.title + '</h3>' +
          '<p class="text-sm"><span data-g9-count>' + x.total + '</span> مهارة • ' + esc(sub.description) + '</p>' +
          '<p class="mt-2 text-xs font-bold">المجتاز ' + x.passed + ' من ' + x.total + '</p>' + bar(pct(x.passed, x.total)) + '</button>';
      }).join("") + '</div>' +
      '<p class="text-xs text-[#14284B]/70">اختبار نافس للصف الثالث المتوسط يشمل القراءة والرياضيات والعلوم.</p>' +
    '</div>';
  }
  function certBox(onlyId) {
    var lines = G9_SUBJECTS.filter(function (s) { return !onlyId || s.id === onlyId; }).map(function (sub) {
      var x = stats(sub); var done = eligible(sub);
      return '<div class="rounded-xl bg-white/70 p-3" data-g9-cert="' + sub.id + '">' +
        '<p class="text-sm font-bold">' + sub.icon + ' ' + sub.title + ': التدريب ' + x.train + ' من ' + x.total + ' • الاختبار المجتاز ' + x.passed + ' من ' + x.total + ' ' + (done ? "✓" : "") + '</p>' + bar(pct(x.passed, x.total)) +
        (done ? '<button type="button" onclick="g9Issue(\'' + sub.id + '\')" class="g9-issue mt-2 rounded-lg bg-[#C5A059] px-3 py-2 text-sm font-bold text-[#14284B]">اصدر شهادة ' + sub.title + '</button>'
              : '<button type="button" onclick="g9Missing(\'' + sub.id + '\')" class="mt-2 text-xs font-bold text-[#14284B]">متطلبات الشهادة</button>') +
      '</div>';
    }).join("");
    return '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-5">' +
      '<h3 class="font-display text-2xl text-[#14284B]">🎓 شروط الحصول على شهادة إتمام التدريب</h3>' +
      '<ol class="mt-3 space-y-1 text-sm"><li>1. إكمال تدريب كل مهارات المادة.</li><li>2. اجتياز اختبار كل مهارة بـ ٨٠٪ فأكثر (٤ من ٥).</li><li>3. الشهادة لكل مادة على حدة (القراءة، الرياضيات، العلوم).</li><li>4. كتابة اسم الطالب والمدرسة بدقة قبل الإصدار.</li><li>5. الشهادة نتيجة تدريب ذاتي غير رسمية.</li></ol>' +
      '<div class="mt-3 space-y-2">' + lines + '</div></section>';
  }
  function missing(id) {
    var sub = subById(id);
    var m = skillsOf(sub).filter(function (s) { return !st(s.id).trainDone || !passed(st(s.id)); });
    alert(m.map(function (s) { return s.no + ". " + s.title + ": " + (!st(s.id).trainDone ? "التدريب غير مكتمل" : "أفضل نتيجة " + (st(s.id).testBest || 0) + " من 5"); }).join("\n") || "مكتملة");
  }

  function vSubject() {
    var sub = subById(g9.subject); var all = skillsOf(sub);
    var list = all.filter(function (s) { return (g9.domain === "all" || s.domain === g9.domain) && (!g9.onlyOpen || !passed(st(s.id))); });
    var domains = Array.from(new Set(all.map(function (s) { return s.domain; })));
    var btn = function (on, label, js) { return '<button type="button" onclick="' + js + '" class="rounded-lg border px-3 py-1 text-xs ' + (on ? "bg-[#14284B] text-[#E5C47B]" : "bg-white") + '">' + label + '</button>'; };
    return '<div class="space-y-4" id="g9-subject" data-g9-total="' + all.length + '">' +
      '<p class="text-xs text-navy/70">الرئيسية / الثالث المتوسط / ' + sub.title + '</p>' +
      '<button type="button" onclick="g9Go(\'home\')" class="rounded-lg border border-[#C5A059] px-3 py-2 text-sm">→ المواد</button>' +
      certBox(sub.id) +
      '<div class="flex flex-wrap gap-2">' + btn(g9.domain === "all", "كل المجالات", "g9.domain='all';g9Render()") +
        domains.map(function (d, i) { return btn(g9.domain === d, d, "g9.domain=g9DomainAt(" + i + ");g9Render()"); }).join("") +
        btn(g9.onlyOpen, "غير المجتاز", "g9.onlyOpen=!g9.onlyOpen;g9Render()") + '</div>' +
      (list.length ? domains.filter(function (d) { return (g9.domain === "all" || g9.domain === d) && list.some(function(s){return s.domain===d;}); }).map(function (d) {
        return '<details open class="rounded-xl border border-[#C5A059] bg-white"><summary class="cursor-pointer p-3 font-bold">' + d + '</summary><div class="space-y-2 p-3">' +
          list.filter(function (s) { return s.domain === d; }).map(row).join("") + '</div></details>';
      }).join("") : '<div class="rounded-xl border-2 border-dashed border-[#C5A059] bg-white p-6 text-center text-[#14284B]">لا توجد مهارات لهذا الفصل</div>') + '</div>';
  }
  function domainAt(i) { var sub = subById(g9.subject); return Array.from(new Set(skillsOf(sub).map(function (s) { return s.domain; })))[i]; }
  function row(s) {
    var x = st(s.id);
    return '<button type="button" data-g9-skill="' + s.id + '" onclick="g9OpenSkill(\'' + s.id + '\')" class="flex w-full items-center justify-between rounded-lg border border-[#C5A059]/50 p-3 text-right">' +
      '<span><b>' + s.no + '. ' + s.title + '</b><br><span class="text-xs">تدريب ' + (x.trainDone ? 'مكتمل' : 'غير مكتمل') + ' • اختبار ' + (x.testBest || 0) + ' من 5' + (passed(x) ? ' ✓' : '') + '</span></span>' +
      '<span>' + (!(window.DurraActivation && DurraActivation.isActive()) ? '🔒' : (x.trainDone ? (passed(x) ? '🏅' : '') : '')) + '</span></button>';
  }
  function openSubject(id) { go("subject", { subject: id, domain: "all", onlyOpen: false }); }
  function openSkill(id) {
    if (!g9Access(id)) {
      if (window.DurraActivation && DurraActivation.showGate) DurraActivation.showGate("تدريبات الصف الثالث المتوسط ضمن الاشتراك. جرّب الدرس المجاني المحدود أو فعّل الكود.");
      return;
    }
    var s = allSkills().find(function (k) { return k.id === id; });
    if (!s) return;
    go("skill", { skill: s, subject: s.subjectId });
  }
  function vSkill() {
    var s = g9.skill; var x = st(s.id); var sub = subById(g9.subject);
    return '<div class="space-y-4" id="g9-skill">' +
      '<p class="text-xs text-navy/70">الرئيسية / الثالث المتوسط / ' + sub.title + ' / ' + s.domain + '</p>' +
      '<button type="button" onclick="g9Go(\'subject\')" class="rounded-lg border border-[#C5A059] px-3 py-2 text-sm">→ المهارات</button>' +
      '<h2 class="font-display text-3xl text-[#14284B]">' + s.no + '. ' + s.title + '</h2>' +
      '<p class="text-sm">أفضل نتيجة تدريب: ' + (x.trainBest || 0) + ' من 10 • أفضل نتيجة اختبار: ' + (x.testBest || 0) + ' من 5</p>' +
      '<div class="grid gap-4 md:grid-cols-2">' +
        '<article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم التدريب – 10 أسئلة</h3><p class="text-sm">تصحيح فوري وشرح بعد كل إجابة.</p><button type="button" id="g9-start-train" onclick="g9Begin(\'train\')" class="mt-3 rounded-lg bg-[#14284B] px-4 py-2 font-bold text-[#E5C47B]">ابدأ التدريب</button></article>' +
        '<article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم الاختبار – 5 أسئلة</h3><p class="text-sm">' + (x.trainDone ? 'مؤقت 6 دقائق، والدرجة والشروح بعد التسليم. تتغيّر الأسئلة وترتيب الخيارات في كل محاولة.' : '🔒 أكمل التدريب أولاً لفتح الاختبار') + '</p><button type="button" id="g9-start-test" ' + (x.trainDone ? '' : 'disabled') + ' onclick="g9Begin(\'test\')" class="mt-3 rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B] disabled:opacity-50">ابدأ الاختبار</button></article>' +
      '</div></div>';
  }
  function begin(mode) {
    var s = g9.skill;
    if (mode === "test" && !st(s.id).trainDone) return;
    g9.mode = mode; g9.index = 0; g9.locked = false; g9.timeLeft = 360;
    g9.cur = shuffled(mode === "train" ? s.training : s.test);
    g9.answers = g9.cur.map(function () { return null; });
    g9.firstTrain = !st(s.id).trainDone;
    go("quiz");
  }
  function list() { return g9.cur; }
  var LETTERS = ["أ", "ب", "ج", "د"];
  function pick(i) {
    if (g9.locked) return;
    var q = list()[g9.index];
    if (g9.mode === "train") {
      if (g9.answers[g9.index] != null) return;
      g9.answers[g9.index] = i;
      if (i === q.correct && g9.firstTrain) { userState.points = (userState.points || 0) + 10; if (typeof persistState === "function") persistState(); if (typeof renderLiveStatsBar === "function") renderLiveStatsBar(true); }
    } else g9.answers[g9.index] = i;
    render();
  }
  function vQuiz() {
    var L = list(); var q = L[g9.index]; var ch = g9.answers[g9.index];
    var answered = g9.answers.filter(function (a) { return a != null; }).length;
    return '<div class="space-y-4" id="g9-quiz" data-mode="' + g9.mode + '">' +
      '<div class="flex items-center justify-between"><span class="rounded-full px-3 py-1 text-xs ' + (g9.mode === 'train' ? 'bg-[#14284B] text-[#E5C47B]' : 'bg-amber-200 text-amber-950') + '">' + (g9.mode === 'train' ? 'تدريب' : 'اختبار') + ' • ' + esc(g9.skill.title) + '</span>' +
      (g9.mode === 'test' ? '<b id="g9-time" dir="ltr">' + fmtTime(g9.timeLeft) + '</b>' : '<span class="text-xs">أجبت ' + answered + ' من ' + L.length + '</span>') + '</div>' +
      '<p class="text-sm font-bold">السؤال ' + (g9.index + 1) + ' من ' + L.length + '</p>' +
      (q.passage ? '<div class="rounded-xl border border-[#C5A059]/50 bg-[#FAF6EE] p-4 text-base leading-8" id="g9-passage">' + q.passage.split("\n").map(esc).join("<br>") + '</div>' : '') +
      '<h3 class="font-display text-2xl text-[#14284B]" id="g9-question">' + esc(q.question) + '</h3>' +
      '<div class="space-y-2">' + q.options.map(function (op, i) {
        var cls = 'border-[#C5A059] bg-white';
        if (g9.mode === 'train' && ch != null) cls = i === q.correct ? 'border-green-700 bg-green-50' : (i === ch ? 'border-red-700 bg-red-50' : 'border-[#C5A059] bg-white');
        else if (ch === i) cls = 'border-[#14284B] bg-[#14284B] text-[#E5C47B]';
        return '<button type="button" data-g9-opt="' + i + '" onclick="g9Pick(' + i + ')" class="w-full rounded-xl border p-4 text-right ' + cls + '"><b>' + LETTERS[i] + ')</b> ' + esc(op) + '</button>';
      }).join("") + '</div>' +
      (g9.mode === 'train' && ch != null ? '<div class="rounded-xl border p-3" id="g9-feedback"><b>' + (ch === q.correct ? '✓ صحيح' : '✗ خطأ – الإجابة الصحيحة: ' + LETTERS[q.correct] + ') ' + esc(q.options[q.correct])) + '</b><p>شرح الحل: ' + esc(q.explanation) + '</p></div>' : '') +
      '<div class="flex flex-wrap gap-2">' + L.map(function (_, i) { return '<button type="button" onclick="g9.index=' + i + ';g9Render()" class="h-9 w-9 rounded-lg border ' + (i === g9.index ? 'bg-[#C5A059]' : (g9.answers[i] != null ? 'bg-[#F3EAD5]' : '')) + '">' + (i + 1) + '</button>'; }).join("") + '</div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" onclick="g9.index=Math.max(0,g9.index-1);g9Render()" class="rounded-lg border px-3 py-2">السابق</button><button type="button" id="g9-next" onclick="g9.index=Math.min(' + (L.length - 1) + ',g9.index+1);g9Render()" class="rounded-lg border px-3 py-2">التالي</button>' +
      (g9.mode === 'test' ? '<button type="button" id="g9-submit" onclick="if(confirm(\'تسليم الاختبار؟\'))g9Submit(false)" class="rounded-lg bg-[#C5A059] px-3 py-2 font-bold">تسليم الاختبار</button>' : '<button type="button" id="g9-finish" onclick="g9FinishTrain()" class="rounded-lg bg-[#14284B] px-3 py-2 font-bold text-[#E5C47B]">إنهاء التدريب</button>') +
      '<button type="button" onclick="g9Go(\'skill\')" class="rounded-lg border px-3 py-2 text-sm">خروج</button></div></div>';
  }
  function finishTrain() {
    if (g9.answers.some(function (a) { return a == null; })) { alert("أجب عن أسئلة التدريب العشرة."); return; }
    var s = g9.skill; var L = list(); var c = L.filter(function (q, i) { return g9.answers[i] === q.correct; }).length; var p = st(s.id);
    save(s.id, { trainDone: true, trainBest: Math.max(p.trainBest || 0, c), attempts: (p.attempts || 0) + 1, lastAt: new Date().toISOString() });
    g9.last = { mode: "train", correct: c, total: L.length };
    go("result");
  }
  function submit(auto) {
    stopTimer(); g9.locked = true;
    var s = g9.skill; var L = list(); var c = L.filter(function (q, i) { return g9.answers[i] === q.correct; }).length; var p = st(s.id);
    var gain = Math.max(0, c - (p.testBest || 0)) * 20; userState.points = (userState.points || 0) + gain;
    var per = Math.round(c / L.length * 100);
    save(s.id, { testBest: Math.max(p.testBest || 0, c), testAttempts: (p.testAttempts || 0) + 1, percent: Math.max(p.percent || 0, per), bestScore: Math.max(p.bestScore || 0, c), attempts: (p.attempts || 0) + 1, stars: Math.max(p.stars || 0, per >= 90 ? 3 : per >= 70 ? 2 : per >= 40 ? 1 : 0), lastAt: new Date().toISOString() });
    g9.last = { mode: "test", correct: c, total: L.length, auto: auto };
    go("result");
  }
  function vResult() {
    var r = g9.last; var p = Math.round(r.correct / r.total * 100);
    var msg = p >= 90 ? "ممتاز" : p >= 70 ? "جيد جداً" : p >= 50 ? "جيد" : "راجع التدريب";
    var pass = r.mode === "test" && r.correct >= 4; var L = list();
    var sub = subById(g9.subject); var elig = eligible(sub);
    return '<div class="space-y-4" id="g9-result">' +
      '<h2 class="font-display text-3xl" id="g9-score">' + r.correct + ' من ' + r.total + '</h2><p>' + p + '% • ' + msg + (r.auto ? ' • انتهى الوقت وسُلّم الاختبار تلقائياً' : '') + '</p>' +
      (r.mode === "test" ? '<p class="font-bold" id="g9-pass">' + (pass ? "🏅 اجتزت المهارة" : "لم يُجتز الاختبار بعد (المطلوب 4 من 5)") + '</p>' : '<p class="font-bold">✓ اكتمل التدريب وفُتح قسم الاختبار</p>') +
      (elig ? '<div class="rounded-xl border-2 border-[#C5A059] bg-[#F3EAD5] p-3 font-bold">🎓 أكملت شروط شهادة ' + sub.title + '! <button type="button" onclick="g9Issue(\'' + sub.id + '\')" class="g9-issue mr-2 rounded-lg bg-[#C5A059] px-3 py-1 text-sm text-[#14284B]">اصدر شهادة ' + sub.title + '</button></div>' : '') +
      '<h3 class="font-bold">مراجعة الإجابات</h3>' +
      '<div class="space-y-2">' + L.map(function (q, i) {
        var a = g9.answers[i]; var ok = a === q.correct;
        return '<div class="rounded-xl border p-3 text-sm ' + (ok ? 'border-green-700/40' : 'border-red-700/40 bg-red-50/40') + '"><p class="font-bold">' + (i + 1) + '. ' + esc(q.question) + ' ' + (ok ? '✓' : '✗') + '</p><p>إجابتك المختارة: ' + (a == null ? "—" : LETTERS[a] + ') ' + esc(q.options[a])) + '</p><p>الإجابة الصحيحة: ' + LETTERS[q.correct] + ') ' + esc(q.options[q.correct]) + '</p><p>سبب الحل والشرح: ' + esc(q.explanation) + '</p></div>';
      }).join("") + '</div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" id="g9-retry" onclick="g9Begin(\'' + r.mode + '\')" class="rounded-lg border px-3 py-2">إعادة (بترتيب جديد)</button>' +
      (r.mode === "train" ? '<button type="button" id="g9-go-test" onclick="g9Begin(\'test\')" class="rounded-lg bg-[#C5A059] px-3 py-2 font-bold text-[#14284B]">انتقل إلى الاختبار</button>' : '') +
      '<button type="button" onclick="g9Next()" class="rounded-lg border px-3 py-2">المهارة التالية</button><button type="button" onclick="g9Go(\'subject\')" class="rounded-lg bg-[#14284B] px-3 py-2 text-[#E5C47B]">العودة للمهارات</button></div></div>';
  }
  function next() { var k = skillsOf(subById(g9.subject)); var i = k.findIndex(function (s) { return s.id === g9.skill.id; }); openSkill((k[i + 1] || k[0]).id); }
  function vProgress() {
    var weak = allSkills().filter(function (s) { return !passed(st(s.id)); });
    var recent = allSkills().filter(function (s) { return st(s.id).lastAt; }).sort(function (a, b) { return st(b.id).lastAt.localeCompare(st(a.id).lastAt); }).slice(0, 8);
    return '<div class="space-y-4"><button type="button" onclick="g9Go(\'home\')" class="rounded-lg border px-3 py-2">→ الرئيسية</button>' +
      '<h2 class="font-display text-3xl">لوحة التقدّم – الثالث المتوسط</h2><p>النقاط: ' + (userState.points || 0) + '</p>' +
      G9_SUBJECTS.map(function (sub) { var x = stats(sub); return '<div class="rounded-xl border p-3"><b>' + sub.icon + ' ' + sub.title + '</b> – المجتاز ' + x.passed + ' من ' + x.total + bar(pct(x.passed, x.total)) + '</div>'; }).join("") +
      '<h3 class="font-bold">آخر المحاولات</h3>' + (recent.map(function (s) { var x = st(s.id); return '<p class="text-sm">• ' + s.title + ': تدريب ' + (x.trainBest || 0) + '/10 • اختبار ' + (x.testBest || 0) + '/5</p>'; }).join("") || '<p class="text-sm">لا محاولات بعد.</p>') +
      '<h3 class="font-bold">غير المجتازة</h3>' + weak.map(function (s) { return '<div class="flex items-center justify-between rounded-lg border p-2"><span>' + s.title + '</span><button type="button" onclick="g9OpenSkill(\'' + s.id + '\')" class="rounded bg-[#C5A059] px-2 py-1 text-xs">تدرّب</button></div>'; }).join("") +
      '<button type="button" onclick="if(confirm(\'إعادة ضبط تقدم الثالث المتوسط؟ الشهادات تبقى.\')){g9ResetAll()}" class="rounded-lg border border-red-700 px-3 py-2 text-red-800">إعادة الضبط</button></div>';
  }
  function resetAll() { allSkills().forEach(function (s) { delete us().skills[s.id]; }); if (typeof persistState === "function") persistState(); render(); }

  /* الشهادات */
  function certsLoad() { try { return JSON.parse(localStorage.getItem(G9_CERT_KEY) || "[]"); } catch (e) { return []; } }
  function certsSave(l) { localStorage.setItem(G9_CERT_KEY, JSON.stringify(l)); }
  function issue(id, t) { t = t || "FULL"; var sub = subById(id); var scope = nafesScope(skillsOf(sub), t, st); if (!scope.eligible) { missing(id, t); return; } go("certform", { pendingCert: id, pendingTerm: t }); }
  function vCertForm() {
    var sub = subById(g9.pendingCert);
    var f = function (lab, id, req, ph) { return '<label class="block text-sm font-bold">' + lab + (req ? ' *' : ' (اختياري)') + '<input id="' + id + '" maxlength="60" class="mt-1 w-full rounded-lg border border-[#C5A059] p-3 font-normal" placeholder="' + ph + '"></label>'; };
    var termLabel = (g9.pendingTerm && NAFES_TERMS[g9.pendingTerm]) ? " – " + NAFES_TERMS[g9.pendingTerm].label : ""; return '<div class="mx-auto max-w-xl space-y-4 rounded-2xl border-2 border-[#C5A059] bg-[#FFFDF9] p-6" id="g9-certform"><h2 class="font-display text-3xl text-[#14284B]">🎓 بيانات شهادة ' + sub.title + termLabel + '</h2>' +
      f("اسم الطالب/ـة", "g9-c-name", true, "الاسم كما يُكتب في الشهادة") + f("اسم المدرسة", "g9-c-school", true, "اكتب اسم مدرستك") + f("اسم المعلم/ـة", "g9-c-teacher", false, "") +
      '<p class="text-sm">الصف: <b>' + G9_GRADE + '</b> • المادة: <b>' + sub.title + '</b></p><p id="g9-c-err" class="text-sm text-red-800"></p>' +
      '<div class="flex gap-2"><button type="button" id="g9-c-make" onclick="g9MakeCert()" class="rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]">إصدار الشهادة</button><button type="button" onclick="g9Go(\'home\')" class="rounded-lg border px-4 py-2">إلغاء</button></div></div>';
  }
  function makeCert() {
    var t = g9.pendingTerm || "FULL";
    var sub = subById(g9.pendingCert); if (!sub) return;
    var scope = nafesScope(skillsOf(sub), t, st); if (!scope.eligible) return;
    var v = function (id) { return (document.getElementById(id).value || "").trim(); };
    var name = v("g9-c-name"), school = v("g9-c-school"), teacher = v("g9-c-teacher");
    if (!name || !school) { document.getElementById("g9-c-err").textContent = "اكتب اسم الطالب واسم المدرسة."; return; }
    var avg = Math.round(scope.list.reduce(function (n, s) { return n + Math.round((st(s.id).testBest || 0) / 5 * 100); }, 0) / scope.list.length);
    var level = avg >= 95 ? "متميز" : avg >= 90 ? "متقدم" : "متمكن";
    var letter = CODE_LETTER[sub.id] || "X";
    var code = nafesCode("DURRA-NF9", letter, t);
    var cert = { code: code, name: name, school: school, grade: G9_GRADE, gradeKey: "g9", subject: sub.title, teacher: teacher, level: level, avg: avg, date: new Date().toISOString(), count: scope.list.length, term: t };
    var l = certsLoad(); l.unshift(cert); certsSave(l);
    showCert(cert);
  }
  function showCert(cert) {
    stopTimer();
    var box = document.getElementById("app-container");
    box.innerHTML = '<div class="space-y-4" id="g9-cert-view"><div id="cert-fit" style="overflow:hidden;position:relative"><div id="cert-inner" style="transform-origin:top right">' + nafesCertHTML(cert) + '</div></div>' +
      '<p class="text-center">مبروك! لمزيد من الملفات والتدريبات زر متجرنا</p>' +
      '<div class="flex flex-wrap justify-center gap-2"><a class="inline-flex rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]" href="' + G9_STORE + '" target="_blank" rel="noopener noreferrer">متجر دُرّة السجلات ↗</a>' +
      '<button type="button" onclick="g9Pdf()" class="rounded-lg bg-[#14284B] px-4 py-2 font-bold text-[#E5C47B]">تحميل PDF</button><button type="button" onclick="window.print()" class="rounded-lg border px-4 py-2">طباعة</button>' +
      '<button type="button" onclick="g6Go(\'certs\')" class="rounded-lg border px-4 py-2">شهاداتي</button><button type="button" onclick="g9Go(\'home\')" class="rounded-lg border px-4 py-2">الثالث المتوسط</button></div></div>';
    window.__cert = cert;
    function fitCert() { var fit = document.getElementById("cert-fit"), inner = document.getElementById("cert-inner"); if (!fit || !inner) return; var k = Math.min(1, fit.parentElement.offsetWidth / 1120); inner.style.transform = "scale(" + k + ")"; fit.style.height = (792 * k) + "px"; }
    fitCert(); window.addEventListener("resize", fitCert);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function pdf() {
    if (typeof g6Pdf === "function") return g6Pdf();
    await document.fonts.ready;
    var canvas = await nafesH2C(document.getElementById("cert-sheet"), { scale: 3, useCORS: true, backgroundColor: "#FAF6EE" });
    var p = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    p.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 297, 210);
    p.save("شهادة-" + window.__cert.subject + "-" + window.__cert.name + "-" + window.__cert.code + ".pdf");
  }

  /* تصدير الدوال المستعملة في الأزرار */
  Object.assign(window, { enterG9: enterG9, g9Go: go, g9Render: render, g9OpenSubject: openSubject, g9OpenSkill: openSkill, g9Begin: begin, g9Pick: pick, g9FinishTrain: finishTrain, g9Submit: submit, g9Next: next, g9Issue: issue, g9Missing: missing, g9MakeCert: makeCert, g9ShowCert: showCert, g9Pdf: pdf, g9ResetAll: resetAll, g9DomainAt: domainAt, g9StopTimer: stopTimer, G9_SUBJECTS: G9_SUBJECTS });

  /* الربط مع الصفحة دون تعديل ملفات السادس والثالث الابتدائي */
  if (typeof selectGradeCard === "function") {
    var _sel = selectGradeCard;
    selectGradeCard = function (gradeId) { if (gradeId === "grade9") { enterG9(); return; } stopTimer(); return _sel.apply(this, arguments); };
  }
  if (typeof navigateTo === "function") {
    var _nav = navigateTo;
    navigateTo = function () { stopTimer(); return _nav.apply(this, arguments); };
  }
  if (typeof buildHomeScreen === "function") {
    var _home = buildHomeScreen;
    buildHomeScreen = function () {
      var html = _home.apply(this, arguments);
      if (typeof viewState === "undefined" || viewState.selectedGrade !== "grade9") return html;
      html = html.replace(/navigateTo\('skills', \{ grade: 'grade9', subject: '(reading9|math9|science9)' \}\)/g, function (m, s) { return "g9OpenSubject('" + s + "v2')"; });
      var strip = '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-4 flex flex-wrap items-center justify-between gap-3" id="g9-entry"><div><p class="font-display text-2xl text-[#14284B]">🎓 الثالث المتوسط: تدريب ثم اختبار وشهادة لكل مادة</p><p class="text-sm text-[#14284B]">القراءة والرياضيات والعلوم – 89 مهارة، 10 أسئلة تدريب و5 أسئلة اختبار لكل مهارة</p></div><button type="button" onclick="enterG9()" class="rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]">ادخل التدريبات ←</button></section>';
      var mark = "<!-- مواد الصف المختار -->";
      return html.indexOf(mark) >= 0 ? html.replace(mark, strip + mark) : strip + html;
    };
  }
  if (typeof g6Go === "function") {
    var _g6go = g6Go;
    g6Go = function () { stopTimer(); return _g6go.apply(this, arguments); };
  }
  if (typeof g3Go === "function") {
    var _g3go = window.g3Go;
    window.g3Go = function () { stopTimer(); return _g3go.apply(this, arguments); };
  }
  if (typeof g6ShowCert === "function") {
    var _show = g6ShowCert;
    g6ShowCert = function (cert) { if (cert && cert.gradeKey === "g9") return showCert(cert); stopTimer(); return _show.apply(this, arguments); };
  }
  if (typeof g6Certs === "function") {
    var _certs = g6Certs;
    g6Certs = function () {
      var html = _certs.apply(this, arguments);
      if (typeof viewState !== "undefined" && viewState.selectedGrade === "grade9") html = html.replace(/onclick="(g6Go|g3Go)\('home'\)"/, 'onclick="g9Go(\'home\')"');
      return html;
    };
  }
})();

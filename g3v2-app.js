/* دُرّة السجلات – تدريبات نافس – الصف الثالث الابتدائي – الإصدار 2
   تدريب (10) ثم اختبار (5) لكل مهارة، وشهادة PDF لكل مادة عند اجتياز كل المهارات بـ 80% فأكثر.
   يُحمَّل بعد كل سكربتات الصفحة. لا يغيّر بيانات السادس أو الثالث المتوسط أو مفتاح الحفظ. */
(function () {
  if (typeof G3V2_READING === "undefined" || typeof G3V2_MATH === "undefined") { console.warn("g3v2: ملف البيانات غير محمّل"); return; }
  var G3_SUBJECTS = [G3V2_READING, G3V2_MATH];
  var G3_GRADE = "الثالث الابتدائي";
  var G3_STORE = (typeof STORE_URL !== "undefined") ? STORE_URL : "https://durrat-sijillat.com";
  var G3_CERT_KEY = (typeof CERT_KEY !== "undefined") ? CERT_KEY : "durrah_nafs_certs_v1";
  function g3Access(id) {
    if (window.DurraActivation) return DurraActivation.canAccess(id);
    if (typeof canAccess === "function") return canAccess(id);
    return false;
  }
  function g3Badge() {
    return (window.DurraActivation && DurraActivation.badgeText) ? DurraActivation.badgeText() : "تجربة مجانية محدودة";
  }

  var g3 = { screen: "home", subject: null, domain: "all", term: "all", onlyOpen: false, skill: null, mode: "train", index: 0, answers: [], locked: false, timeLeft: 360, timer: null, last: null, pendingCert: null };
  window.g3 = g3;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function skillsOf(sub) { return sub.domains.flatMap(function (d) { return d.skills.map(function (s) { return Object.assign({}, s, { domain: d.name, subjectId: sub.id }); }); }); }
  function allSkills() { return G3_SUBJECTS.flatMap(skillsOf); }
  function subById(id) { return G3_SUBJECTS.find(function (s) { return s.id === id; }); }
  function st(id) { return (userState.skills && userState.skills[id]) || { trainDone: false, trainBest: 0, testBest: 0, testAttempts: 0, percent: 0, bestScore: 0, stars: 0, attempts: 0 }; }
  function passed(s) { return (s.testBest || 0) >= 4; }
  function stats(sub) { var k = skillsOf(sub); return { total: k.length, train: k.filter(function (s) { return st(s.id).trainDone; }).length, passed: k.filter(function (s) { return passed(st(s.id)); }).length }; }
  function eligible(sub) { var x = stats(sub); return x.train === x.total && x.passed === x.total; }
  function save(id, patch) {
    userState.skills[id] = Object.assign({}, st(id), patch);
    if (typeof persistState === "function") persistState();
    if (typeof renderLiveStatsBar === "function") renderLiveStatsBar(true);
  }
  function bar(p) { return '<div class="mt-2 h-2 rounded-full bg-[#F3EAD5]"><div class="h-full rounded-full bg-[#C5A059]" style="width:' + p + '%"></div></div>'; }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  function render() {
    var box = document.getElementById("app-container");
    if (!box) return;
    if (g3.screen === "home") box.innerHTML = vHome();
    else if (g3.screen === "subject") box.innerHTML = vSubject();
    else if (g3.screen === "skill") box.innerHTML = vSkill();
    else if (g3.screen === "quiz") { box.innerHTML = vQuiz(); startTimer(); }
    else if (g3.screen === "result") box.innerHTML = vResult();
    else if (g3.screen === "progress") box.innerHTML = vProgress();
    else if (g3.screen === "certform") box.innerHTML = vCertForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function go(screen, extra) { stopTimer(); Object.assign(g3, extra || {}); g3.screen = screen; render(); }
  function stopTimer() { if (g3.timer) { clearInterval(g3.timer); g3.timer = null; } }
  function startTimer() {
    stopTimer();
    if (g3.mode !== "test" || g3.locked) return;
    g3.timer = setInterval(function () {
      var el = document.getElementById("g3-time");
      if (!el || g3.screen !== "quiz") { stopTimer(); return; }
      g3.timeLeft -= 1;
      el.textContent = fmtTime(g3.timeLeft);
      if (g3.timeLeft <= 0) { stopTimer(); submit(true); }
    }, 1000);
  }
  function fmtTime(s) { s = Math.max(0, s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  function enterG3() { if (typeof viewState !== "undefined") viewState.selectedGrade = "grade3"; go("home"); }

  function vHome() {
    var all = allSkills(); var p = all.filter(function (s) { return passed(st(s.id)); }).length;
    var lvl = (document.getElementById("stat-level") || {}).textContent || "برونزي";
    return '<div class="space-y-6">' +
      '<p class="text-xs text-navy/70"><button type="button" onclick="navigateTo(\'home\')" class="underline">الرئيسية</button> / الثالث الابتدائي</p>' +
      '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-6">' +
        '<div class="flex flex-wrap gap-2"><span class="rounded-full bg-[#14284B] px-3 py-1 text-xs text-[#E5C47B]">الصف الثالث الابتدائي • تدريب ثم اختبار لكل مهارة</span><span class="rounded-full bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#14284B]">' + g3Badge() + '</span></div>' +
        '<h2 class="mt-3 font-display text-4xl text-[#14284B]">تدريبات نافس</h2>' +
        '<p class="mt-1 font-display text-3xl text-[#C5A059]">جاهزون للمنافسة</p>' +
        '<p class="mt-2 text-sm text-[#14284B]">المهارات مبنية على وثيقة نواتج التعلم للاختبارات الوطنية – تدريبات استرشادية غير رسمية</p>' +
        '<div class="mt-4 grid gap-3 sm:grid-cols-3">' +
          '<div class="rounded-xl bg-white/70 p-3"><p class="text-xs">مستواك الحالي</p><p class="font-bold">' + esc(lvl) + '</p></div>' +
          '<div class="rounded-xl bg-white/70 p-3"><p class="text-xs">المهارات المجتازة</p><p class="font-bold" id="g3-passed-count">' + p + ' من ' + all.length + '</p></div>' +
          '<button type="button" onclick="g3Go(\'progress\')" class="rounded-xl bg-[#C5A059] p-3 font-bold text-[#14284B]">عرض لوحة التقدّم</button>' +
        '</div></section>' +
      (typeof g6Features === "function" ? g6Features() : "") +
      certBox() +
      '<div class="grid gap-4 md:grid-cols-2" id="g3-subjects">' + G3_SUBJECTS.map(function (sub) {
        var x = stats(sub);
        return '<button type="button" data-g3-subject="' + sub.id + '" onclick="g3OpenSubject(\'' + sub.id + '\')" class="rounded-2xl border border-[#C5A059] bg-white p-5 text-right">' +
          '<div class="text-3xl">' + sub.icon + '</div><h3 class="mt-2 font-display text-2xl text-[#14284B]">' + sub.title + '</h3>' +
          '<p class="text-sm">' + x.total + ' مهارة • ' + esc(sub.description) + '</p>' +
          '<p class="mt-2 text-xs font-bold">المجتاز ' + x.passed + ' من ' + x.total + '</p>' + bar(pct(x.passed, x.total)) + '</button>';
      }).join("") + '</div>' +
      '<p class="text-xs text-[#14284B]/70">اختبار نافس للصف الثالث الابتدائي يشمل القراءة والرياضيات.</p>' +
    '</div>';
  }
  function certBox(onlyId) {
    var lines = G3_SUBJECTS.filter(function (s) { return !onlyId || s.id === onlyId; }).map(function (sub) {
      var skills = skillsOf(sub);
      var full = nafesScope(skills, "FULL", st);
      var hasSplit = nafesHasSplit(skills);
      var btns = "";
      if (hasSplit) {
        ["T1","T2"].forEach(function(t) {
          var sc = nafesScope(skills, t, st);
          var term = NAFES_TERMS[t];
          if (sc.eligible) btns += '<button type="button" onclick="g3Issue(\'' + sub.id + '\',\'' + t + '\')" class="mt-1 mr-1 rounded-lg bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#14284B]">✓ ' + term.btn + ' – ' + sc.passed + '/' + sc.total + '</button>';
          else btns += '<button type="button" onclick="g3Missing(\'' + sub.id + '\',\'' + t + '\')" class="mt-1 mr-1 rounded-lg border border-[#C5A059] bg-white px-3 py-1 text-xs">🔒 ' + term.btn + ' – ' + sc.passed + '/' + sc.total + '</button>';
        });
      }
      var fullBtn = full.eligible ? '<button type="button" onclick="g3Issue(\'' + sub.id + '\')" class="g3-issue mt-2 rounded-lg bg-[#C5A059] px-3 py-2 text-sm font-bold text-[#14284B]">اصدر شهادة ' + sub.title + '</button>' : '<button type="button" onclick="g3Missing(\'' + sub.id + '\')" class="mt-2 text-xs font-bold text-[#14284B]">متطلبات الشهادة</button>';
      return '<div class="rounded-xl bg-white/70 p-3" data-g3-cert="' + sub.id + '"><p class="text-sm font-bold">' + sub.icon + ' ' + sub.title + ': التدريب ' + full.train + ' من ' + full.total + ' • الاختبار المجتاز ' + full.passed + ' من ' + full.total + ' ' + (full.eligible ? "✓" : "") + '</p>' + bar(pct(full.passed, full.total)) + btns + fullBtn + '</div>';
    }).join("");
    return '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-5">' +
      '<h3 class="font-display text-2xl text-[#14284B]">🎓 شروط الحصول على شهادة إتمام التدريب</h3>' +
      '<ol class="mt-3 space-y-1 text-sm"><li>1. إكمال تدريب كل مهارات المادة.</li><li>2. اجتياز اختبار كل مهارة بـ ٨٠٪ فأكثر (٤ من ٥).</li><li>3. الشهادة لكل مادة على حدة (القراءة، الرياضيات).</li><li>4. كتابة اسم الطالب والمدرسة بدقة قبل الإصدار.</li><li>5. الشهادة نتيجة تدريب ذاتي غير رسمية.</li></ol>' +
      '<div class="mt-3 space-y-2">' + lines + '</div></section>';
  }
  function missing(id, t) {
    t = t || "FULL";
    var sub = subById(id);
    var scope = nafesScope(skillsOf(sub), t, st);
    var m = scope.list.filter(function (s) { return !st(s.id).trainDone || !passed(st(s.id)); });
    alert(m.map(function (s) { return s.no + ". " + s.title + ": " + (!st(s.id).trainDone ? "التدريب غير مكتمل" : "أفضل نتيجة " + (st(s.id).testBest || 0) + " من 5"); }).join("\n") || "مكتملة");
  }


  function g3TermOk(s, t) {
    if (t === "all") return true;
    if (t === "ف1") return s.term === "ف1" || s.term === "الفصلان";
    if (t === "ف2") return s.term === "ف2" || s.term === "الفصلان";
    return s.term === t;
  }
  function vSubject() {
    var sub = subById(g3.subject); var all = skillsOf(sub);
    var list = all.filter(function (s) { return (g3.domain === "all" || s.domain === g3.domain) && g3TermOk(s, g3.term) && (!g3.onlyOpen || !passed(st(s.id))); });
    var domains = Array.from(new Set(all.map(function (s) { return s.domain; })));
    var terms = Array.from(new Set(all.map(function (s) { return s.term; })));
    var btn = function (on, label, js, gold) { return '<button type="button" onclick="' + js + '" class="rounded-lg border px-3 py-1 text-xs ' + (on ? (gold ? "bg-[#C5A059] text-[#14284B]" : "bg-[#14284B] text-[#E5C47B]") : "bg-white") + '">' + label + '</button>'; };
    return '<div class="space-y-4">' +
      '<p class="text-xs text-navy/70">الرئيسية / الثالث / ' + sub.title + '</p>' +
      '<button type="button" onclick="g3Go(\'home\')" class="rounded-lg border border-[#C5A059] px-3 py-2 text-sm">→ المواد</button>' +
      certBox(sub.id) +
      '<div class="flex flex-wrap gap-2">' + btn(g3.domain === "all", "كل المجالات", "g3.domain='all';g3Render()") +
        domains.map(function (d, i) { return btn(g3.domain === d, d, "g3.domain=g3DomainAt(" + i + ");g3Render()"); }).join("") +
        (all.every(function(s){return s.term==="الفصلان";}) ? "" : btn(g3.term === "all", "كل الفصول", "g3.term='all';g3Render()", true) + ["ف1","ف2","الفصلان","تراكمي"].filter(function(t){return all.some(function(s){return s.term===t;});}).map(function (t) { return btn(g3.term === t, t, "g3.term='" + t + "';g3Render()", true); }).join("")) +
        btn(g3.onlyOpen, "غير المجتاز", "g3.onlyOpen=!g3.onlyOpen;g3Render()") + '</div>' +
      (list.length ? domains.filter(function (d) { return (g3.domain === "all" || g3.domain === d) && list.some(function(s){return s.domain===d;}); }).map(function (d) {
        return '<details open class="rounded-xl border border-[#C5A059] bg-white"><summary class="cursor-pointer p-3 font-bold">' + d + '</summary><div class="space-y-2 p-3">' +
          list.filter(function (s) { return s.domain === d; }).map(row).join("") + '</div></details>';
      }).join("") : '<div class="rounded-xl border-2 border-dashed border-[#C5A059] bg-white p-6 text-center text-[#14284B]">لا توجد مهارات لهذا الفصل</div>') + '</div>';
  }
  function domainAt(i) { var sub = subById(g3.subject); return Array.from(new Set(skillsOf(sub).map(function (s) { return s.domain; })))[i]; }
  function row(s) {
    var x = st(s.id);
    return '<button type="button" data-g3-skill="' + s.id + '" onclick="g3OpenSkill(\'' + s.id + '\')" class="flex w-full items-center justify-between rounded-lg border border-[#C5A059]/50 p-3 text-right">' +
      '<span><b>' + s.no + '. ' + s.title + '</b><br><span class="text-xs">' + s.term + ' • تدريب ' + (x.trainDone ? 'مكتمل' : 'غير مكتمل') + ' • اختبار ' + (x.testBest || 0) + ' من 5' + (passed(x) ? ' ✓' : '') + (s.id === 'g3v2_r01' && !(window.DurraActivation && DurraActivation.isActive()) ? ' • تجربة مجانية محدودة' : '') + '</span></span>' +
      '<span>' + (!(window.DurraActivation && DurraActivation.canAccess(s.id)) ? '🔒' : (x.trainDone ? (passed(x) ? '🏅' : '') : '')) + '</span></button>';
  }
  function openSubject(id) { go("subject", { subject: id, domain: "all", term: "all", onlyOpen: false }); }
  function openSkill(id) {
    if (!g3Access(id)) {
      if (window.DurraActivation && DurraActivation.showGate) DurraActivation.showGate("هذه المهارة ضمن بنك التدريب الكامل. فعّل الاشتراك للمتابعة.");
      return;
    }
    var s = allSkills().find(function (k) { return k.id === id; });
    go("skill", { skill: s, subject: s.subjectId });
  }
  function vSkill() {
    var s = g3.skill; var x = st(s.id); var sub = subById(g3.subject);
    return '<div class="space-y-4">' +
      '<p class="text-xs text-navy/70">الرئيسية / الثالث / ' + sub.title + ' / ' + s.domain + '</p>' +
      '<button type="button" onclick="g3Go(\'subject\')" class="rounded-lg border border-[#C5A059] px-3 py-2 text-sm">→ المهارات</button>' +
      '<h2 class="font-display text-3xl text-[#14284B]">' + s.no + '. ' + s.title + '</h2>' +
      '<p class="text-sm">أفضل نتيجة تدريب: ' + (x.trainBest || 0) + ' من 10 • أفضل نتيجة اختبار: ' + (x.testBest || 0) + ' من 5</p>' +
      '<div class="grid gap-4 md:grid-cols-2">' +
        '<article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم التدريب – 10 أسئلة</h3><p class="text-sm">تصحيح فوري وشرح بعد كل إجابة.</p><button type="button" id="g3-start-train" onclick="g3Begin(\'train\')" class="mt-3 rounded-lg bg-[#14284B] px-4 py-2 font-bold text-[#E5C47B]">ابدأ التدريب</button></article>' +
        '<article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم الاختبار – 5 أسئلة</h3><p class="text-sm">' + (!(window.DurraActivation && DurraActivation.isActive()) ? '🔒 الاختبار الكامل متاح للمشتركين بعد التجربة المحدودة.' : (x.trainDone ? 'مؤقت 6 دقائق، والدرجة والشروح بعد التسليم.' : '🔒 أكمل التدريب أولاً لفتح الاختبار')) + '</p><button type="button" id="g3-start-test" ' + ((window.DurraActivation && DurraActivation.isActive() && x.trainDone) ? '' : 'disabled') + ' onclick="g3Begin(\'test\')" class="mt-3 rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B] disabled:opacity-50">ابدأ الاختبار</button></article>' +
      '</div></div>';
  }
  function begin(mode) {
    var s = g3.skill;
    if (mode === "test" && !st(s.id).trainDone) return;
    g3.mode = mode; g3.index = 0; g3.locked = false; g3.timeLeft = 360;
    g3.answers = (mode === "train" ? s.training : s.test).map(function () { return null; });
    g3.firstTrain = !st(s.id).trainDone;
    go("quiz");
  }
  function list() { return g3.mode === "train" ? g3.skill.training : g3.skill.test; }
  var LETTERS = ["أ", "ب", "ج", "د"];
  function pick(i) {
    if (g3.locked) return;
    var q = list()[g3.index];
    if (g3.mode === "train") {
      if (g3.answers[g3.index] != null) return;
      g3.answers[g3.index] = i;
      if (i === q.correct && g3.firstTrain) { userState.points = (userState.points || 0) + 10; if (typeof persistState === "function") persistState(); if (typeof renderLiveStatsBar === "function") renderLiveStatsBar(true); }
    } else g3.answers[g3.index] = i;
    render();
  }
  function vQuiz() {
    var L = list(); var q = L[g3.index]; var ch = g3.answers[g3.index];
    var answered = g3.answers.filter(function (a) { return a != null; }).length;
    return '<div class="space-y-4" id="g3-quiz">' +
      '<div class="flex items-center justify-between"><span class="rounded-full px-3 py-1 text-xs ' + (g3.mode === 'train' ? 'bg-[#14284B] text-[#E5C47B]' : 'bg-amber-200 text-amber-950') + '">' + (g3.mode === 'train' ? 'تدريب' : 'اختبار') + ' • ' + esc(g3.skill.title) + '</span>' +
      (g3.mode === 'test' ? '<b id="g3-time" dir="ltr">' + fmtTime(g3.timeLeft) + '</b>' : '<span class="text-xs">أجبت ' + answered + ' من ' + L.length + '</span>') + '</div>' +
      '<p class="text-sm font-bold">السؤال ' + (g3.index + 1) + ' من ' + L.length + '</p>' +
      (q.passage ? '<div class="rounded-xl border border-[#C5A059]/50 bg-[#FAF6EE] p-4 text-base leading-8">' + q.passage.split("\n").map(esc).join("<br>") + '</div>' : '') +
      '<h3 class="font-display text-2xl text-[#14284B]">' + esc(q.question) + '</h3>' +
      '<div class="space-y-2">' + q.options.map(function (op, i) {
        var cls = 'border-[#C5A059] bg-white';
        if (g3.mode === 'train' && ch != null) cls = i === q.correct ? 'border-green-700 bg-green-50' : (i === ch ? 'border-red-700 bg-red-50' : 'border-[#C5A059] bg-white');
        else if (ch === i) cls = 'border-[#14284B] bg-[#14284B] text-[#E5C47B]';
        return '<button type="button" data-g3-opt="' + i + '" onclick="g3Pick(' + i + ')" class="w-full rounded-xl border p-4 text-right ' + cls + '"><b>' + LETTERS[i] + ')</b> ' + esc(op) + '</button>';
      }).join("") + '</div>' +
      (g3.mode === 'train' && ch != null ? '<div class="rounded-xl border p-3" id="g3-feedback"><b>' + (ch === q.correct ? '✓ صحيح' : '✗ خطأ – الإجابة الصحيحة: ' + LETTERS[q.correct] + ') ' + esc(q.options[q.correct])) + '</b><p>شرح الحل: ' + esc(q.explanation) + '</p></div>' : '') +
      '<div class="flex flex-wrap gap-2">' + L.map(function (_, i) { return '<button type="button" onclick="g3.index=' + i + ';g3Render()" class="h-9 w-9 rounded-lg border ' + (i === g3.index ? 'bg-[#C5A059]' : (g3.answers[i] != null ? 'bg-[#F3EAD5]' : '')) + '">' + (i + 1) + '</button>'; }).join("") + '</div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" onclick="g3.index=Math.max(0,g3.index-1);g3Render()" class="rounded-lg border px-3 py-2">السابق</button><button type="button" id="g3-next" onclick="g3.index=Math.min(' + (L.length - 1) + ',g3.index+1);g3Render()" class="rounded-lg border px-3 py-2">التالي</button>' +
      (g3.mode === 'test' ? '<button type="button" id="g3-submit" onclick="if(confirm(\'تسليم الاختبار؟\'))g3Submit(false)" class="rounded-lg bg-[#C5A059] px-3 py-2 font-bold">تسليم الاختبار</button>' : '<button type="button" id="g3-finish" onclick="g3FinishTrain()" class="rounded-lg bg-[#14284B] px-3 py-2 font-bold text-[#E5C47B]">إنهاء التدريب</button>') +
      '<button type="button" onclick="g3Go(\'skill\')" class="rounded-lg border px-3 py-2 text-sm">خروج</button></div></div>';
  }
  function finishTrain() {
    if (g3.answers.some(function (a) { return a == null; })) { alert("أجب عن أسئلة التدريب العشرة."); return; }
    var s = g3.skill; var c = s.training.filter(function (q, i) { return g3.answers[i] === q.correct; }).length; var p = st(s.id);
    save(s.id, { trainDone: true, trainBest: Math.max(p.trainBest || 0, c), attempts: (p.attempts || 0) + 1, lastAt: new Date().toISOString() });
    g3.last = { mode: "train", correct: c, total: 10 };
    go("result");
  }
  function submit(auto) {
    stopTimer(); g3.locked = true;
    var s = g3.skill; var c = s.test.filter(function (q, i) { return g3.answers[i] === q.correct; }).length; var p = st(s.id);
    var gain = Math.max(0, c - (p.testBest || 0)) * 20; userState.points = (userState.points || 0) + gain;
    var per = Math.round(c / 5 * 100);
    save(s.id, { testBest: Math.max(p.testBest || 0, c), testAttempts: (p.testAttempts || 0) + 1, percent: Math.max(p.percent || 0, per), bestScore: Math.max(p.bestScore || 0, c), attempts: (p.attempts || 0) + 1, stars: Math.max(p.stars || 0, per >= 90 ? 3 : per >= 70 ? 2 : per >= 40 ? 1 : 0), lastAt: new Date().toISOString() });
    g3.last = { mode: "test", correct: c, total: 5, auto: auto };
    go("result");
  }
  function vResult() {
    var r = g3.last; var p = Math.round(r.correct / r.total * 100);
    var msg = p >= 90 ? "ممتاز" : p >= 70 ? "جيد جداً" : p >= 50 ? "جيد" : "راجع التدريب";
    var pass = r.mode === "test" && r.correct >= 4; var s = g3.skill; var L = r.mode === "train" ? s.training : s.test;
    var sub = subById(g3.subject); var elig = eligible(sub);
    return '<div class="space-y-4" id="g3-result">' +
      '<h2 class="font-display text-3xl">' + r.correct + ' من ' + r.total + '</h2><p>' + p + '% • ' + msg + (r.auto ? ' • انتهى الوقت وسُلّم الاختبار تلقائياً' : '') + '</p>' +
      (r.mode === "test" ? '<p class="font-bold" id="g3-pass">' + (pass ? "🏅 اجتزت المهارة" : "لم يُجتز الاختبار بعد (المطلوب 4 من 5)") + '</p>' : '<p class="font-bold">✓ اكتمل التدريب وفُتح قسم الاختبار</p>') +
      (elig ? '<div class="rounded-xl border-2 border-[#C5A059] bg-[#F3EAD5] p-3 font-bold">🎓 أكملت شروط شهادة ' + sub.title + '! <button type="button" onclick="g3Issue(\'' + sub.id + '\')" class="g3-issue mr-2 rounded-lg bg-[#C5A059] px-3 py-1 text-sm text-[#14284B]">اصدر شهادة ' + sub.title + '</button></div>' : '') +
      '<h3 class="font-bold">مراجعة الإجابات</h3>' +
      '<div class="space-y-2">' + L.map(function (q, i) {
        var a = g3.answers[i]; var ok = a === q.correct;
        return '<div class="rounded-xl border p-3 text-sm ' + (ok ? 'border-green-700/40' : 'border-red-700/40 bg-red-50/40') + '"><p class="font-bold">' + (i + 1) + '. ' + esc(q.question) + ' ' + (ok ? '✓' : '✗') + '</p><p>إجابتك المختارة: ' + (a == null ? "—" : LETTERS[a] + ') ' + esc(q.options[a])) + '</p><p>الإجابة الصحيحة: ' + LETTERS[q.correct] + ') ' + esc(q.options[q.correct]) + '</p><p>سبب الحل والشرح: ' + esc(q.explanation) + '</p></div>';
      }).join("") + '</div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" onclick="g3Begin(\'' + r.mode + '\')" class="rounded-lg border px-3 py-2">إعادة</button>' +
      (r.mode === "train" ? '<button type="button" id="g3-go-test" onclick="g3Begin(\'test\')" class="rounded-lg bg-[#C5A059] px-3 py-2 font-bold text-[#14284B]">انتقل إلى الاختبار</button>' : '') +
      '<button type="button" onclick="g3Next()" class="rounded-lg border px-3 py-2">المهارة التالية</button><button type="button" onclick="g3Go(\'subject\')" class="rounded-lg bg-[#14284B] px-3 py-2 text-[#E5C47B]">العودة للمهارات</button></div></div>';
  }
  function next() { var k = skillsOf(subById(g3.subject)); var i = k.findIndex(function (s) { return s.id === g3.skill.id; }); openSkill((k[i + 1] || k[0]).id); }
  function vProgress() {
    var weak = allSkills().filter(function (s) { return !passed(st(s.id)); });
    var recent = allSkills().filter(function (s) { return st(s.id).lastAt; }).sort(function (a, b) { return st(b.id).lastAt.localeCompare(st(a.id).lastAt); }).slice(0, 8);
    return '<div class="space-y-4"><button type="button" onclick="g3Go(\'home\')" class="rounded-lg border px-3 py-2">→ الرئيسية</button>' +
      '<h2 class="font-display text-3xl">لوحة التقدّم – الثالث الابتدائي</h2><p>النقاط: ' + (userState.points || 0) + '</p>' +
      G3_SUBJECTS.map(function (sub) { var x = stats(sub); return '<div class="rounded-xl border p-3"><b>' + sub.icon + ' ' + sub.title + '</b> – المجتاز ' + x.passed + ' من ' + x.total + bar(pct(x.passed, x.total)) + '</div>'; }).join("") +
      '<h3 class="font-bold">آخر المحاولات</h3>' + (recent.map(function (s) { var x = st(s.id); return '<p class="text-sm">• ' + s.title + ': تدريب ' + (x.trainBest || 0) + '/10 • اختبار ' + (x.testBest || 0) + '/5</p>'; }).join("") || '<p class="text-sm">لا محاولات بعد.</p>') +
      '<h3 class="font-bold">غير المجتازة</h3>' + weak.map(function (s) { return '<div class="flex items-center justify-between rounded-lg border p-2"><span>' + s.title + '</span><button type="button" onclick="g3OpenSkill(\'' + s.id + '\')" class="rounded bg-[#C5A059] px-2 py-1 text-xs">تدرّب</button></div>'; }).join("") +
      '<button type="button" onclick="if(confirm(\'إعادة ضبط تقدم الثالث الابتدائي؟ الشهادات تبقى.\')){g3ResetAll()}" class="rounded-lg border border-red-700 px-3 py-2 text-red-800">إعادة الضبط</button></div>';
  }
  function resetAll() { allSkills().forEach(function (s) { delete userState.skills[s.id]; }); if (typeof persistState === "function") persistState(); render(); }

  /* الشهادات */
  function certsLoad() { try { return JSON.parse(localStorage.getItem(G3_CERT_KEY) || "[]"); } catch (e) { return []; } }
  function certsSave(l) { localStorage.setItem(G3_CERT_KEY, JSON.stringify(l)); }
  function issue(id, t) { t = t || "FULL"; var sub = subById(id); var scope = nafesScope(skillsOf(sub), t, st); if (!scope.eligible) { missing(id, t); return; } go("certform", { pendingCert: id, pendingTerm: t }); }
  function vCertForm() {
    var sub = subById(g3.pendingCert);
    var f = function (lab, id, req, ph) { return '<label class="block text-sm font-bold">' + lab + (req ? ' *' : ' (اختياري)') + '<input id="' + id + '" maxlength="60" class="mt-1 w-full rounded-lg border border-[#C5A059] p-3 font-normal" placeholder="' + ph + '"></label>'; };
    var termLabel = (g3.pendingTerm && NAFES_TERMS[g3.pendingTerm]) ? " – " + NAFES_TERMS[g3.pendingTerm].label : ""; return '<div class="mx-auto max-w-xl space-y-4 rounded-2xl border-2 border-[#C5A059] bg-[#FFFDF9] p-6"><h2 class="font-display text-3xl text-[#14284B]">🎓 بيانات شهادة ' + sub.title + termLabel + '</h2>' +
      f("اسم الطالب/ـة", "g3-c-name", true, "الاسم كما يُكتب في الشهادة") + f("اسم المدرسة", "g3-c-school", true, "اكتب اسم مدرستك") + f("اسم المعلم/ـة", "g3-c-teacher", false, "") +
      '<p class="text-sm">الصف: <b>' + G3_GRADE + '</b> • المادة: <b>' + sub.title + '</b></p><p id="g3-c-err" class="text-sm text-red-800"></p>' +
      '<div class="flex gap-2"><button type="button" id="g3-c-make" onclick="g3MakeCert()" class="rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]">إصدار الشهادة</button><button type="button" onclick="g3Go(\'home\')" class="rounded-lg border px-4 py-2">إلغاء</button></div></div>';
  }
  function makeCert() {
    var t = g3.pendingTerm || "FULL";
    var sub = subById(g3.pendingCert); if (!sub) return;
    var scope = nafesScope(skillsOf(sub), t, st); if (!scope.eligible) return;
    var v = function (id) { return (document.getElementById(id).value || "").trim(); };
    var name = v("g3-c-name"), school = v("g3-c-school"), teacher = v("g3-c-teacher");
    if (!name || !school) { document.getElementById("g3-c-err").textContent = "اكتب اسم الطالب واسم المدرسة."; return; }
    var avg = Math.round(scope.list.reduce(function (n, s) { return n + Math.round((st(s.id).testBest || 0) / 5 * 100); }, 0) / scope.list.length);
    var level = avg >= 95 ? "متميز" : avg >= 90 ? "متقدم" : "متمكن";
    var letter = sub.id === "reading3v2" ? "R" : "M";
    var code = nafesCode("DURRA-NF3", letter, t);
    var cert = { code: code, name: name, school: school, grade: G3_GRADE, gradeKey: "g3", subject: sub.title, teacher: teacher, level: level, avg: avg, date: new Date().toISOString(), count: scope.list.length, term: t };
    var l = certsLoad(); l.unshift(cert); certsSave(l);
    showCert(cert);
  }
  function showCert(cert) {
    stopTimer();
    var box = document.getElementById("app-container");
    box.innerHTML = '<div class="space-y-4" id="g3-cert-view"><div id="cert-fit" style="overflow:hidden;position:relative"><div id="cert-inner" style="transform-origin:top right">' + nafesCertHTML(cert) + '</div></div>' +
      '<p class="text-center">مبروك! لمزيد من الملفات والتدريبات زر متجرنا</p>' +
      '<div class="flex flex-wrap justify-center gap-2"><a class="inline-flex rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]" href="' + G3_STORE + '" target="_blank" rel="noopener noreferrer">متجر دُرّة السجلات ↗</a>' +
      '<button type="button" onclick="g3Pdf()" class="rounded-lg bg-[#14284B] px-4 py-2 font-bold text-[#E5C47B]">تحميل PDF</button><button type="button" onclick="window.print()" class="rounded-lg border px-4 py-2">طباعة</button>' +
      '<button type="button" onclick="g6Go(\'certs\')" class="rounded-lg border px-4 py-2">شهاداتي</button><button type="button" onclick="g3Go(\'home\')" class="rounded-lg border px-4 py-2">الثالث الابتدائي</button></div></div>';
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
  Object.assign(window, { enterG3: enterG3, g3Go: go, g3Render: render, g3OpenSubject: openSubject, g3OpenSkill: openSkill, g3Begin: begin, g3Pick: pick, g3FinishTrain: finishTrain, g3Submit: submit, g3Next: next, g3Issue: issue, g3Missing: missing, g3MakeCert: makeCert, g3ShowCert: showCert, g3Pdf: pdf, g3ResetAll: resetAll, g3DomainAt: domainAt, g3StopTimer: stopTimer, G3_SUBJECTS: G3_SUBJECTS });

  /* الربط مع الصفحة دون المساس بالسادس والثالث المتوسط */
  if (typeof selectGradeCard === "function") {
    var _sel = selectGradeCard;
    selectGradeCard = function (gradeId) { if (gradeId === "grade3") { enterG3(); return; } stopTimer(); return _sel.apply(this, arguments); };
  }
  if (typeof navigateTo === "function") {
    var _nav = navigateTo;
    navigateTo = function () { stopTimer(); return _nav.apply(this, arguments); };
  }
  if (typeof buildHomeScreen === "function") {
    var _home = buildHomeScreen;
    buildHomeScreen = function () {
      var html = _home.apply(this, arguments);
      if (typeof viewState === "undefined" || viewState.selectedGrade !== "grade3") return html;
      html = html.replace(/navigateTo\('skills', \{ grade: 'grade3', subject: 'reading3' \}\)/g, "g3OpenSubject('reading3v2')")
                 .replace(/navigateTo\('skills', \{ grade: 'grade3', subject: 'math3' \}\)/g, "g3OpenSubject('math3v2')");
      var strip = '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-4 flex flex-wrap items-center justify-between gap-3" id="g3-entry"><div><p class="font-display text-2xl text-[#14284B]">🎓 الثالث الابتدائي: تدريب ثم اختبار وشهادة لكل مادة</p><p class="text-sm text-[#14284B]">القراءة والرياضيات – 26 مهارة، 10 أسئلة تدريب و5 أسئلة اختبار لكل مهارة</p></div><button type="button" onclick="enterG3()" class="rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]">ادخل التدريبات ←</button></section>';
      var mark = "<!-- مواد الصف المختار -->";
      return html.indexOf(mark) >= 0 ? html.replace(mark, strip + mark) : html;
    };
  }
  if (typeof g6Go === "function") {
    var _g6go = g6Go;
    g6Go = function () { stopTimer(); return _g6go.apply(this, arguments); };
  }
  if (typeof g6ShowCert === "function") {
    var _g6show = g6ShowCert;
    g6ShowCert = function (cert) { if (cert && cert.gradeKey === "g3") return showCert(cert); return _g6show.apply(this, arguments); };
  }
  if (typeof g6Certs === "function") {
    g6Certs = function () {
      var l = certsLoad();
      var back = (typeof viewState !== "undefined" && viewState.selectedGrade === "grade3") ? "g3Go('home')" : "g6Go('home')";
      window.__certList = l;
      return '<div class="space-y-3" id="certs-screen"><button type="button" onclick="' + back + '" class="rounded-lg border px-3 py-2">→ الرئيسية</button><h2 class="font-display text-3xl">شهاداتي</h2>' +
        '<a class="inline-flex rounded-lg bg-[#C5A059] px-3 py-2 font-bold text-[#14284B]" href="' + G3_STORE + '" target="_blank" rel="noopener noreferrer">متجر دُرّة السجلات ↗</a>' +
        (l.map(function (c, i) {
          var gr = c.grade || "السادس الابتدائي";
          var termLabel = (typeof NAFES_TERMS !== "undefined" && NAFES_TERMS[c.term || "FULL"]) ? NAFES_TERMS[c.term || "FULL"].label : ""; return '<article class="rounded-xl border border-[#C5A059] bg-white p-3" data-cert-grade="' + (c.gradeKey || "g6") + '"><p class="text-xs"><span class="rounded-full bg-[#14284B] px-2 py-0.5 text-[#E5C47B]">' + esc(gr) + '</span> <span class="rounded-full bg-[#C5A059] px-2 py-0.5 text-[#14284B]">' + esc(c.subject) + '</span>' + (termLabel ? ' <span class="rounded-full border border-[#C5A059] px-2 py-0.5">' + esc(termLabel) + '</span>' : '') + ' ' + (c.level ? '• ' + esc(c.level) : '') + '</p><p class="mt-1 font-bold">' + esc(c.name) + ' • ' + esc(c.school) + '</p><p class="text-xs" dir="ltr">' + esc(c.code) + ' • ' + esc(String(c.date || "").slice(0, 10)) + '</p><button type="button" onclick="g6ShowCert(window.__certList[' + i + '])" class="mt-2 rounded bg-[#C5A059] px-3 py-1 text-sm">تحميل PDF / طباعة</button></article>';
        }).join("") || "<p>لا شهادات بعد.</p>") + '</div>';
    };
  }
})();

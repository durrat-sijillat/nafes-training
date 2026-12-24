/* Grade 6 v2 — training then test, certificates, progress. Grade 3 and 9 untouched. */
const ACCESS_MODE = "subscription";
const STORE_URL = "https://durrat-sijillat.com";
const CERT_KEY = "durrah_nafs_certs_v1";
const G6_SUBJECTS = [G6V2_READING, G6V2_MATH, G6V2_SCIENCE];

function canAccess(id) {
  if (window.DurraActivation) return DurraActivation.canAccess(id);
  return ACCESS_MODE === "free";
}
function durraBadge() {
  return (window.DurraActivation && DurraActivation.badgeText) ? DurraActivation.badgeText() : "تجربة مجانية محدودة";
}

const g6 = {
  screen: "home",
  subject: null,
  domain: "all",
  term: "all",
  onlyOpen: false,
  skill: null,
  mode: "train",
  index: 0,
  answers: [],
  locked: false,
  timeLeft: 360,
  timer: null,
  last: null,
};

function g6Skills(subject) {
  return subject.domains.flatMap((d) => d.skills.map((s) => ({ ...s, domain: d.name })));
}
function g6All() {
  return G6_SUBJECTS.flatMap(g6Skills);
}
function g6State(id) {
  return userState.skills[id] || { trainDone: false, trainBest: 0, testBest: 0, testAttempts: 0, percent: 0, bestScore: 0, stars: 0, attempts: 0 };
}
function g6Passed(st) { return (st.testBest || 0) >= 4; }
function g6SubjectStats(subject) {
  const skills = g6Skills(subject);
  const train = skills.filter((s) => g6State(s.id).trainDone).length;
  const passed = skills.filter((s) => g6Passed(g6State(s.id))).length;
  return { total: skills.length, train, passed };
}
function g6SaveSkill(id, patch) {
  const prev = g6State(id);
  userState.skills[id] = { ...prev, ...patch };
  persistState();
  if (typeof renderLiveStatsBar === "function") renderLiveStatsBar(true);
}

function enterG6() {
  viewState.selectedGrade = "grade6";
  g6.screen = "home";
  renderG6();
}
function renderG6() {
  const box = document.getElementById("app-container");
  if (!box) return;
  if (g6.screen === "home") box.innerHTML = g6Home();
  else if (g6.screen === "subject") box.innerHTML = g6Subject();
  else if (g6.screen === "skill") box.innerHTML = g6Skill();
  else if (g6.screen === "quiz") { box.innerHTML = g6Quiz(); g6StartTimer(); }
  else if (g6.screen === "result") box.innerHTML = g6Result();
  else if (g6.screen === "progress") box.innerHTML = g6Progress();
  else if (g6.screen === "certs") box.innerHTML = g6Certs();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function g6Go(screen, extra) {
  g6StopTimer();
  Object.assign(g6, extra || {});
  g6.screen = screen;
  renderG6();
}

function g6Home() {
  const passed = g6All().filter((s) => g6Passed(g6State(s.id))).length;
  return `
    <div class="space-y-6">
      <p class="text-xs text-navy/70">الرئيسية / السادس</p>
      <section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-6">
        <div class="flex flex-wrap gap-2">
          <span class="rounded-full bg-[#14284B] px-3 py-1 text-xs text-[#E5C47B]">الصف السادس الابتدائي • تدريب ثم اختبار لكل مهارة</span>
          <span class="rounded-full bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#14284B]">${durraBadge()}</span>
        </div>
        <h2 class="mt-3 font-display text-4xl text-[#14284B]">تدريبات نافس</h2>
        <p class="mt-1 font-display text-3xl text-[#C5A059]">جاهزون للمنافسة</p>
        <p class="mt-2 text-sm text-[#14284B]">المهارات مبنية على تصنيف هيئة تقويم التعليم والتدريب لنواتج التعلم – تدريبات استرشادية غير رسمية</p>
        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl bg-white/70 p-3"><p class="text-xs">مستواك الحالي</p><p class="font-bold">${document.getElementById("stat-level")?.textContent || "برونزي"}</p></div>
          <div class="rounded-xl bg-white/70 p-3"><p class="text-xs">المهارات المجتازة</p><p class="font-bold">${passed} من 68</p></div>
          <button type="button" onclick="g6Go('progress')" class="rounded-xl bg-[#C5A059] p-3 font-bold text-[#14284B]">عرض لوحة التقدّم</button>
        </div>
      </section>
      ${g6Features()}
      ${g6CertBox()}
      <div class="grid gap-4 md:grid-cols-3">
        ${G6_SUBJECTS.map((sub) => {
          const st = g6SubjectStats(sub);
          return `<button type="button" onclick="g6Go('subject',{subject:'${sub.id}',domain:'all',term:'all',onlyOpen:false})" class="rounded-2xl border border-[#C5A059] bg-white p-5 text-right">
            <div class="text-3xl">${sub.icon}</div>
            <h3 class="mt-2 font-display text-2xl text-[#14284B]">${sub.title}</h3>
            <p class="text-sm">${st.total} مهارة</p>
            <p class="mt-2 text-xs font-bold">المجتاز ${st.passed} من ${st.total}</p>
            <div class="mt-2 h-2 rounded-full bg-[#F3EAD5]"><div class="h-full rounded-full bg-[#C5A059]" style="width:${Math.round(st.passed / st.total * 100)}%"></div></div>
          </button>`;
        }).join("")}
      </div>
    </div>`;
}
function g6Features() {
  const cards = [
    ["🎯", "شمول مهارات نافس ومؤشراتها", "مبنية على تصنيف هيئة تقويم التعليم والتدريب"],
    ["📝", "قسم تدريب", "١٠ أسئلة مختلفة لكل مهارة مع الشرح"],
    ["⏱️", "قسم اختبار", "٥ أسئلة يفتح بعد إكمال التدريب"],
    ["🎓", "شهادة لكل مادة", "حسب مستوى الطالب، باسم أي مدرسة، بصيغة PDF"],
    ["📚", "مهارات الفصلين", "الفصل الدراسي الأول والثاني"],
    ["💾", "حفظ التقدم", "تلقائي على جهازك دون تسجيل"],
    ["📊", "لوحة تقدم ونقاط ضعف", "تعرف ما تحتاج مراجعته"],
    ["🔐", "تجربة مجانية محدودة", "درس واحد من ١٠ أسئلة للمعاينة، ثم الاشتراك لفتح البنك كاملًا"],
  ];
  return `<section><h3 class="font-display text-3xl text-[#14284B]">مميزات المنصة</h3>
    <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">${cards.map(([i,t,d]) => `<article class="rounded-xl border border-[#C5A059]/60 bg-[#FFFDF9] p-4"><div class="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059] bg-[#14284B] text-lg">${i}</div><h4 class="font-bold text-[#14284B]">${t}</h4><p class="text-xs text-[#14284B]/75">${d}</p></article>`).join("")}</div></section>`;
}
function g6CertBox(onlyId) {
  const lines = G6_SUBJECTS.filter((s) => !onlyId || s.id === onlyId).map((sub) => {
    const skills = g6Skills(sub);
    const full = nafesScope(skills, "FULL", g6State);
    const hasSplit = nafesHasSplit(skills);
    let btns = "";
    if (hasSplit) {
      ["T1","T2"].forEach(function(t) {
        const sc = nafesScope(skills, t, g6State);
        const term = NAFES_TERMS[t];
        if (sc.eligible) btns += '<button type="button" onclick="g6Issue(\'' + sub.id + '\',\'' + t + '\')" class="mt-1 mr-1 rounded-lg bg-[#C5A059] px-3 py-1 text-xs font-bold text-[#14284B]">✓ ' + term.btn + ' – ' + sc.passed + '/' + sc.total + '</button>';
        else btns += '<button type="button" onclick="g6Missing(\'' + sub.id + '\',\'' + t + '\')" class="mt-1 mr-1 rounded-lg border border-[#C5A059] bg-white px-3 py-1 text-xs">🔒 ' + term.btn + ' – ' + sc.passed + '/' + sc.total + '</button>';
      });
    }
    const fullBtn = full.eligible ? '<button type="button" onclick="g6Issue(\'' + sub.id + '\')" class="mt-2 rounded-lg bg-[#C5A059] px-3 py-2 text-sm font-bold text-[#14284B]">اصدر شهادة ' + sub.title + '</button>' : '<button type="button" onclick="g6Missing(\'' + sub.id + '\')" class="mt-2 text-xs font-bold text-[#14284B]">متطلبات الشهادة</button>';
    return '<div class="rounded-xl bg-white/70 p-3"><p class="text-sm font-bold">' + sub.icon + ' ' + sub.title + ': التدريب ' + full.train + ' من ' + full.total + ' • الاختبار المجتاز ' + full.passed + ' من ' + full.total + (full.eligible ? " ✓" : "") + '</p><div class="mt-1 h-2 rounded-full bg-[#F3EAD5]"><div class="h-full rounded-full bg-[#C5A059]" style="width:' + Math.round(full.passed / full.total * 100) + '%"></div></div>' + btns + fullBtn + '</div>';
  }).join("");
  return '<section class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-5"><h3 class="font-display text-2xl text-[#14284B]">🎓 شروط الحصول على شهادة إتمام التدريب</h3><ol class="mt-3 space-y-1 text-sm"><li>1. إكمال تدريب كل مهارات المادة.</li><li>2. اجتياز اختبار كل مهارة بـ ٨٠٪ فأكثر (٤ من ٥).</li><li>3. الشهادة لكل مادة، وتتوفر شهادة لكل فصل في المواد المقسّمة على الفصلين.</li><li>4. كتابة اسم الطالب والمدرسة بدقة قبل الإصدار.</li><li>5. الشهادة نتيجة تدريب ذاتي غير رسمية.</li></ol><div class="mt-3 space-y-2">' + lines + '</div></section>';
}
function g6Missing(subjectId, t) {
  t = t || "FULL";
  const sub = G6_SUBJECTS.find((s) => s.id === subjectId);
  const scope = nafesScope(g6Skills(sub), t, g6State);
  const missing = scope.list.filter((s) => !g6State(s.id).trainDone || !g6Passed(g6State(s.id)));
  alert(missing.map((s) => s.no + ". " + s.title + ": " + (!g6State(s.id).trainDone ? "التدريب غير مكتمل" : "أفضل نتيجة " + (g6State(s.id).testBest || 0) + " من 5")).join("\n") || "مكتملة");
}


function g6TermOk(s, t) {
  if (t === "all") return true;
  if (t === "ف1") return s.term === "ف1" || s.term === "الفصلان";
  if (t === "ف2") return s.term === "ف2" || s.term === "الفصلان";
  return s.term === t;
}
function g6Subject() {
  const sub = G6_SUBJECTS.find((s) => s.id === g6.subject);
  const skills = g6Skills(sub).filter((s) => (g6.domain === "all" || s.domain === g6.domain) && g6TermOk(s, g6.term) && (!g6.onlyOpen || !g6Passed(g6State(s.id))));
  const domains = [...new Set(g6Skills(sub).map((s) => s.domain))];
  return `<div class="space-y-4">
    <p class="text-xs text-navy/70">الرئيسية / السادس / ${sub.title}</p>
    <button type="button" onclick="g6Go('home')" class="rounded-lg border border-[#C5A059] px-3 py-2 text-sm">→ المواد</button>
    ${g6CertBox(sub.id)}
    <div class="flex flex-wrap gap-2">
      <button type="button" onclick="g6.domain='all';renderG6()" class="rounded-lg border px-3 py-1 text-xs ${g6.domain==='all'?'bg-[#14284B] text-[#E5C47B]':'bg-white'}">كل المجالات</button>
      ${domains.map((d) => `<button type="button" onclick="g6.domain='${d}';renderG6()" class="rounded-lg border px-3 py-1 text-xs ${g6.domain===d?'bg-[#14284B] text-[#E5C47B]':'bg-white'}">${d}</button>`).join("")}
      ${["all","ف1","ف2","الفصلان","تراكمي"].filter((t)=>t==="all"||g6Skills(sub).some((s)=>g6TermOk(s,t))).map((t) => `<button type="button" onclick="g6.term='${t}';renderG6()" class="rounded-lg border px-3 py-1 text-xs ${g6.term===t?'bg-[#C5A059] text-[#14284B]':'bg-white'}">${t==='all'?'كل الفصول':t}</button>`).join("")}
      <button type="button" onclick="g6.onlyOpen=!g6.onlyOpen;renderG6()" class="rounded-lg border px-3 py-1 text-xs ${g6.onlyOpen?'bg-[#14284B] text-[#E5C47B]':'bg-white'}">غير المجتاز</button>
    </div>
    ${skills.length ? domains.filter((d)=>(g6.domain==='all'||g6.domain===d)&&skills.some(s=>s.domain===d)).map((d) => `<details open class="rounded-xl border border-[#C5A059] bg-white"><summary class="cursor-pointer p-3 font-bold">${d}</summary><div class="space-y-2 p-3">${skills.filter(s=>s.domain===d).map(g6SkillRow).join("")}</div></details>`).join("") : '<div class="rounded-xl border-2 border-dashed border-[#C5A059] bg-white p-6 text-center text-[#14284B]">لا توجد مهارات لهذا الفصل</div>'}
  </div>`;
}
function g6SkillRow(skill) {
  const st = g6State(skill.id);
  return `<button type="button" onclick="g6OpenSkill('${skill.id}')" class="flex w-full items-center justify-between rounded-lg border border-[#C5A059]/50 p-3 text-right">
    <span><b>${skill.no}. ${skill.title}</b><br><span class="text-xs">${skill.term} • تدريب ${st.trainDone?'مكتمل':'غير مكتمل'} • اختبار ${st.testBest||0} من 5</span></span>
    <span>${(window.DurraActivation && !DurraActivation.isActive()) ? '🔒' : (st.trainDone?'':'')}</span>
  </button>`;
}
function g6OpenSkill(id) {
  if (!canAccess(id)) {
    if (window.DurraActivation && DurraActivation.showGate) DurraActivation.showGate("تدريبات الصف السادس ضمن الاشتراك. جرّب الدرس المجاني المحدود أو فعّل الكود.");
    return;
  }
  const skill = g6All().find((s) => s.id === id);
  g6Go("skill", { skill, subject: skill.id.startsWith("g6v2_r") ? "reading6" : skill.id.startsWith("g6v2_m") ? "math6" : "science6" });
}
function g6Skill() {
  const skill = g6.skill;
  const st = g6State(skill.id);
  const sub = G6_SUBJECTS.find((s) => s.id === g6.subject);
  return `<div class="space-y-4">
    <p class="text-xs text-navy/70">الرئيسية / السادس / ${sub.title} / ${skill.domain}</p>
    <h2 class="font-display text-3xl text-[#14284B]">${skill.no}. ${skill.title}</h2>
    <div class="grid gap-4 md:grid-cols-2">
      <article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم التدريب – 10 أسئلة</h3><p class="text-sm">تصحيح فوري وشرح بعد كل إجابة.</p><button type="button" onclick="g6Begin('train')" class="mt-3 rounded-lg bg-[#14284B] px-4 py-2 font-bold text-[#E5C47B]">ابدأ التدريب</button></article>
      <article class="rounded-2xl border border-[#C5A059] bg-white p-5"><h3 class="font-display text-2xl">قسم الاختبار – 5 أسئلة</h3><p class="text-sm">${st.trainDone?'مؤقت 6 دقائق، والدرجة بعد التسليم.':'أكمل التدريب أولاً لفتح الاختبار'}</p><button type="button" ${st.trainDone?'':'disabled'} onclick="g6Begin('test')" class="mt-3 rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B] disabled:opacity-50">ابدأ الاختبار</button></article>
    </div>
  </div>`;
}
function g6Begin(mode) {
  const skill = g6.skill;
  const st = g6State(skill.id);
  if (mode === "test" && !st.trainDone) return;
  g6.mode = mode;
  g6.index = 0;
  g6.answers = (mode === "train" ? skill.training : skill.test).map(() => null);
  g6.locked = false;
  g6.timeLeft = 360;
  g6Go("quiz");
}
function g6StopTimer() { if (g6.timer) { clearInterval(g6.timer); g6.timer = null; } }
function g6StartTimer() {
  g6StopTimer();
  if (g6.mode !== "test" || g6.locked) return;
  g6.timer = setInterval(() => {
    g6.timeLeft -= 1;
    const el = document.getElementById("g6-time");
    if (el) el.textContent = g6.timeLeft + " ث";
    if (g6.timeLeft <= 0) { g6StopTimer(); g6Submit(true); }
  }, 1000);
}
function g6Pick(i) {
  if (g6.locked) return;
  const skill = g6.skill;
  const list = g6.mode === "train" ? skill.training : skill.test;
  const q = list[g6.index];
  if (g6.mode === "train") {
    if (g6.answers[g6.index] != null) return;
    g6.answers[g6.index] = i;
    if (i === q.correct) userState.points += 10;
    persistState();
    renderLiveStatsBar(true);
    renderG6();
  } else {
    g6.answers[g6.index] = i;
    renderG6();
  }
}
function g6Quiz() {
  const skill = g6.skill;
  const list = g6.mode === "train" ? skill.training : skill.test;
  const q = list[g6.index];
  const chosen = g6.answers[g6.index];
  return `<div class="space-y-4">
    <div class="flex items-center justify-between"><span class="rounded-full px-3 py-1 text-xs ${g6.mode==='train'?'bg-[#14284B] text-[#E5C47B]':'bg-amber-200 text-amber-950'}">${g6.mode==='train'?'تدريب':'اختبار'}</span>${g6.mode==='test'?`<b id="g6-time">${g6.timeLeft} ث</b>`:''}</div>
    ${q.passage ? `<div class="rounded-xl border border-[#C5A059]/50 bg-[#FAF6EE] p-4 text-sm leading-8">${q.passage.replaceAll("\n","<br>")}</div>` : ""}
    <h3 class="font-display text-2xl text-[#14284B]">${q.question}</h3>
    <div class="space-y-2">${q.options.map((op,i)=>`<button type="button" onclick="g6Pick(${i})" class="w-full rounded-xl border p-4 text-right ${chosen===i?'border-[#14284B] bg-[#14284B] text-[#E5C47B]':'border-[#C5A059] bg-white'}">${op}</button>`).join("")}</div>
    ${g6.mode==='train' && chosen!=null ? `<div class="rounded-xl border p-3">${chosen===q.correct?'✓ صحيح':'✗ خطأ'}<p>شرح الحل: ${q.explanation}</p></div>` : ""}
    <div class="flex flex-wrap gap-2">${list.map((_,i)=>`<button type="button" onclick="g6.index=${i};renderG6()" class="h-9 w-9 rounded-lg border ${i===g6.index?'bg-[#C5A059]':''}">${i+1}</button>`).join("")}</div>
    <div class="flex gap-2"><button type="button" onclick="g6.index=Math.max(0,g6.index-1);renderG6()" class="rounded-lg border px-3 py-2">السابق</button><button type="button" onclick="g6.index=Math.min(${list.length-1},g6.index+1);renderG6()" class="rounded-lg border px-3 py-2">التالي</button>${g6.mode==='test'?`<button type="button" onclick="if(confirm('تسليم الاختبار؟'))g6Submit(false)" class="rounded-lg bg-[#C5A059] px-3 py-2 font-bold">تسليم الاختبار</button>`:`<button type="button" onclick="g6FinishTrain()" class="rounded-lg bg-[#14284B] px-3 py-2 font-bold text-[#E5C47B]">إنهاء التدريب</button>`}</div>
  </div>`;
}
function g6FinishTrain() {
  if (g6.answers.some((a) => a == null)) { alert("أجب عن أسئلة التدريب العشرة."); return; }
  const skill = g6.skill;
  const correct = skill.training.filter((q,i)=>g6.answers[i]===q.correct).length;
  g6SaveSkill(skill.id, { trainDone: true, trainBest: Math.max(g6State(skill.id).trainBest||0, correct), attempts: (g6State(skill.id).attempts||0)+1 });
  g6.last = { mode:"train", correct, total:10 };
  g6Go("result");
}
function g6Submit(auto) {
  g6StopTimer();
  g6.locked = true;
  const skill = g6.skill;
  const correct = skill.test.filter((q,i)=>g6.answers[i]===q.correct).length;
  const prev = g6State(skill.id);
  const firsts = skill.test.filter((q,i)=>g6.answers[i]===q.correct).length;
  userState.points += firsts * 20;
  const percent = Math.round(correct/5*100);
  g6SaveSkill(skill.id, { testBest: Math.max(prev.testBest||0, correct), testAttempts: (prev.testAttempts||0)+1, percent: Math.max(prev.percent||0, percent), bestScore: Math.max(prev.bestScore||0, correct), attempts: (prev.attempts||0)+1, stars: Math.max(prev.stars||0, percent>=90?3:percent>=70?2:percent>=40?1:0) });
  g6.last = { mode:"test", correct, total:5, auto };
  g6Go("result");
}
function g6Result() {
  const r = g6.last;
  const pct = Math.round(r.correct/r.total*100);
  const msg = pct>=90?"ممتاز":pct>=70?"جيد جداً":pct>=50?"جيد":"راجع التدريب";
  const pass = r.mode==="test" && r.correct>=4;
  const skill = g6.skill;
  const list = r.mode==="train"?skill.training:skill.test;
  return `<div class="space-y-4">
    <h2 class="font-display text-3xl">${r.correct} من ${r.total}</h2>
    <p>${pct}% • ${msg}</p>
    ${r.mode==="test"?`<p class="font-bold">${pass?"اجتزت المهارة":"لم يُجتز الاختبار بعد"}</p>`:""}
    <div class="space-y-2">${list.map((q,i)=>`<div class="rounded-xl border p-3 text-sm"><p>${q.question}</p><p>إجابتك المختارة: ${g6.answers[i]==null?"—":q.options[g6.answers[i]]}</p><p>الإجابة الصحيحة: ${q.options[q.correct]}</p><p>سبب الحل والشرح: ${q.explanation}</p></div>`).join("")}</div>
    <div class="flex flex-wrap gap-2"><button type="button" onclick="g6Begin('${r.mode}')" class="rounded-lg border px-3 py-2">إعادة</button><button type="button" onclick="g6Next()" class="rounded-lg border px-3 py-2">المهارة التالية</button><button type="button" onclick="g6Go('subject')" class="rounded-lg bg-[#14284B] px-3 py-2 text-[#E5C47B]">العودة للمهارات</button></div>
  </div>`;
}
function g6Next() {
  const skills = g6Skills(G6_SUBJECTS.find((s)=>s.id===g6.subject));
  const i = skills.findIndex((s)=>s.id===g6.skill.id);
  const next = skills[i+1] || skills[0];
  g6OpenSkill(next.id);
}
function g6Progress() {
  const weak = g6All().filter((s)=>!g6Passed(g6State(s.id)));
  return `<div class="space-y-4">
    <button type="button" onclick="g6Go('home')" class="rounded-lg border px-3 py-2">→ الرئيسية</button>
    <h2 class="font-display text-3xl">لوحة التقدّم</h2>
    ${G6_SUBJECTS.map((sub)=>{const st=g6SubjectStats(sub);return `<div class="rounded-xl border p-3"><b>${sub.title}</b><div class="mt-1 h-2 rounded-full bg-[#F3EAD5]"><div class="h-full bg-[#C5A059]" style="width:${Math.round(st.passed/st.total*100)}%"></div></div></div>`}).join("")}
    <h3 class="font-bold">غير المجتازة</h3>
    ${weak.slice(0,30).map((s)=>`<div class="flex items-center justify-between rounded-lg border p-2"><span>${s.title}</span><button type="button" onclick="g6OpenSkill('${s.id}')" class="rounded bg-[#C5A059] px-2 py-1 text-xs">تدرّب</button></div>`).join("")}
    <button type="button" onclick="if(confirm('إعادة ضبط تقدم السادس؟ الشهادات تبقى.')){g6All().forEach(s=>delete userState.skills[s.id]);persistState();renderG6();}" class="rounded-lg border border-red-700 px-3 py-2 text-red-800">إعادة الضبط</button>
  </div>`;
}
function g6CertsLoad(){ try { return JSON.parse(localStorage.getItem(CERT_KEY)||"[]"); } catch { return []; } }
function g6CertsSave(list){ localStorage.setItem(CERT_KEY, JSON.stringify(list)); }
function g6Issue(subjectId, t) {
  t = t || "FULL";
  const sub = G6_SUBJECTS.find((s)=>s.id===subjectId);
  const scope = nafesScope(g6Skills(sub), t, g6State);
  if (!scope.eligible) return;
  const name = prompt("اسم الطالب"); if (!name) return;
  const school = prompt("اسم المدرسة"); if (!school) return;
  const teacher = prompt("اسم المعلم (اختياري)") || "";
  const avg = Math.round(scope.list.reduce((n,s)=>n+Math.round((g6State(s.id).testBest||0)/5*100),0)/scope.list.length);
  const level = avg>=95?"متميز":avg>=90?"متقدم":"متمكن";
  const letter = sub.id==="reading6"?"R":sub.id==="math6"?"M":"S";
  const code = nafesCode("DURRA-NF6", letter, t);
  const cert = { code, name, school, grade:"السادس الابتدائي", subject: sub.title, teacher, level, avg, date: new Date().toISOString(), count: scope.list.length, term: t };
  const list = g6CertsLoad(); list.unshift(cert); g6CertsSave(list);
  g6ShowCert(cert);
}
function g6ShowCert(cert) {
  const box = document.getElementById("app-container");
  box.innerHTML = '<div class="space-y-4"><div id="cert-fit" style="overflow:hidden;position:relative"><div id="cert-inner" style="transform-origin:top right">' + nafesCertHTML(cert) + '</div></div><p>مبروك! لمزيد من الملفات والتدريبات زر متجرنا</p><a class="inline-flex rounded-lg bg-[#C5A059] px-4 py-2 font-bold text-[#14284B]" href="' + STORE_URL + '" target="_blank" rel="noopener noreferrer">متجر دُرّة السجلات ↗</a><div class="flex gap-2"><button type="button" onclick="g6Pdf()">تحميل PDF</button><button type="button" onclick="window.print()">طباعة</button><button type="button" onclick="g6Go(\'certs\')">شهاداتي</button><button type="button" onclick="g6Go(\'home\')">رجوع</button></div></div>';
  window.__cert = cert;
  function fitCert() { var fit = document.getElementById("cert-fit"), inner = document.getElementById("cert-inner"); if (!fit || !inner) return; var k = Math.min(1, fit.parentElement.offsetWidth / 1120); inner.style.transform = "scale(" + k + ")"; fit.style.height = (792 * k) + "px"; }
  fitCert(); window.addEventListener("resize", fitCert);
}
async function g6Pdf() {
  await document.fonts.ready;
  var inner = document.getElementById("cert-inner");
  var saved = inner ? inner.style.transform : "";
  if (inner) inner.style.transform = "none";
  await new Promise(function(r) { requestAnimationFrame(function() { requestAnimationFrame(r); }); });
  try {
    var node = document.getElementById("cert-sheet");
    var canvas = await nafesH2C(node, { scale: 3, useCORS: true, backgroundColor: "#FAF6EE" });
    var img = canvas.toDataURL("image/jpeg", 0.97);
    var pdf = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    pdf.addImage(img, "JPEG", 0, 0, 297, 210);
    var cert = window.__cert;
    pdf.save("شهادة-" + cert.subject + "-" + cert.name + "-" + cert.code + ".pdf");
  } finally {
    if (inner) inner.style.transform = saved;
  }
}
function g6Certs() {
  const list = g6CertsLoad();
  return '<div class="space-y-3"><button type="button" onclick="g6Go(\'home\')" class="rounded-lg border px-3 py-2">→ الرئيسية</button><h2 class="font-display text-3xl">شهاداتي</h2><a class="inline-flex rounded-lg bg-[#C5A059] px-3 py-2 font-bold text-[#14284B]" href="' + STORE_URL + '" target="_blank" rel="noopener noreferrer">متجر دُرّة السجلات ↗</a>' + (list.map(function(c) { var term = NAFES_TERMS[c.term] || NAFES_TERMS.FULL; return '<article class="rounded-xl border p-3"><p dir="ltr">' + c.code + '</p><p>' + c.name + ' • ' + c.subject + ' • ' + c.school + '</p><span class="inline-block rounded bg-[#C5A059] px-2 py-0.5 text-xs text-[#14284B]">' + term.label + '</span><p>' + c.date.slice(0,10) + '</p><button type="button" onclick=\'g6ShowCert(' + JSON.stringify(c).replace(/'/g,"&#39;") + ')\' class="mt-2 rounded bg-[#C5A059] px-3 py-1 text-sm">تحميل PDF / طباعة</button></article>'; }).join("") || "<p>لا شهادات بعد.</p>") + '</div>';
}

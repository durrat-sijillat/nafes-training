/* دُرّة السجلات – بوابة اشتراك وتفعيل تدريبات نافس
 *
 * التجربة المجانية المحدودة: المهارة الأولى في قراءة الصف الثالث (g3v2_r01)
 * وتدريب الأسئلة العشرة فقط. بنك التدريبات الكامل وبقية الصفوف والمواد
 * والاختبارات والشهادات تُفتح بعد إدخال كود تفعيل صالح.
 *
 * إدارة الأكواد لصاحب المتجر:
 * 1) بعد إتمام الطلب في سلة، أرسل للعميل كوداً غير مستخدم من القائمة أدناه
 *    عبر واتساب 966566498424 أو البريد durrat.stores@gmail.com
 * 2) صيغة الأكواد: DUR-SM شهري 30 يوماً، DUR-ST فصلي 120 يوماً، DUR-SY سنوي 365 يوماً،
 *    DUR-TT / DUR-TY للمعلم، DUR-SCT / DUR-SCY للمدرسة.
 * 3) لإصدار دفعة جديدة أضف الأكواد إلى VALID_CODES ثم انشر التحديث على GitHub Pages.
 * 4) لاحقاً يمكن استبدال التحقق المحلي بنداء Supabase داخل activate() دون تغيير الواجهة.
 * الأكواد الحالية تعمل فوراً على GitHub Pages لأن التحقق يتم في المتصفح مع حفظ التفعيل في localStorage.
 */
(function () {
  var VALID_CODES = {
    "DUR-SM-DTGU":30,"DUR-SM-9S4H":30,"DUR-SM-6HRW":30,"DUR-SM-U4BF":30,"DUR-SM-WT8N":30,"DUR-SM-XDUP":30,"DUR-SM-WYWD":30,"DUR-SM-5HB2":30,"DUR-SM-ADAT":30,"DUR-SM-G5SD":30,"DUR-SM-PZEX":30,"DUR-SM-NC4Q":30,"DUR-SM-858B":30,"DUR-SM-U8JA":30,"DUR-SM-YKPU":30,"DUR-SM-AAH8":30,"DUR-SM-MBGV":30,"DUR-SM-ENCA":30,"DUR-SM-7K9T":30,"DUR-SM-UZCS":30,"DUR-SM-FQBH":30,"DUR-SM-T73Q":30,"DUR-SM-436D":30,"DUR-SM-KPQ9":30,"DUR-SM-8WBU":30,"DUR-SM-5MJZ":30,"DUR-SM-EHXK":30,"DUR-SM-MCQ3":30,"DUR-SM-TUBY":30,"DUR-SM-96G2":30,"DUR-SM-TFWA":30,"DUR-SM-NF6C":30,"DUR-SM-8G6A":30,"DUR-SM-5UF2":30,"DUR-SM-V84S":30,"DUR-SM-3VRX":30,"DUR-SM-M7Y5":30,"DUR-SM-P8ZW":30,"DUR-SM-YNR8":30,"DUR-SM-H53P":30,"DUR-SM-5U47":30,"DUR-SM-BYPD":30,"DUR-SM-NRRZ":30,"DUR-SM-NYWE":30,"DUR-SM-H97K":30,"DUR-SM-PFUG":30,"DUR-SM-CN2T":30,"DUR-SM-453Q":30,"DUR-SM-MY78":30,"DUR-SM-WM9B":30,
    "DUR-ST-FY6Y":120,"DUR-ST-GCFG":120,"DUR-ST-G4FA":120,"DUR-ST-NPTS":120,"DUR-ST-KTRH":120,"DUR-ST-3RX7":120,"DUR-ST-WENK":120,"DUR-ST-J6YQ":120,"DUR-ST-9M9B":120,"DUR-ST-YG46":120,"DUR-ST-8ENJ":120,"DUR-ST-PS9U":120,"DUR-ST-YASQ":120,"DUR-ST-A2PN":120,"DUR-ST-EKVC":120,"DUR-ST-ANZ6":120,"DUR-ST-YGUF":120,"DUR-ST-8WXY":120,"DUR-ST-FEMM":120,"DUR-ST-3WVW":120,"DUR-ST-XHQ2":120,"DUR-ST-2FKN":120,"DUR-ST-JBDN":120,"DUR-ST-8CGR":120,"DUR-ST-PBJ6":120,"DUR-ST-9U64":120,"DUR-ST-W82Z":120,"DUR-ST-68EM":120,"DUR-ST-GPBS":120,"DUR-ST-TCSW":120,"DUR-ST-DPKA":120,"DUR-ST-NAZE":120,"DUR-ST-NVGT":120,"DUR-ST-SJJX":120,"DUR-ST-FFD8":120,"DUR-ST-6EYJ":120,"DUR-ST-V7G9":120,"DUR-ST-ADBU":120,"DUR-ST-MWTA":120,"DUR-ST-VYSJ":120,"DUR-ST-XQ8B":120,"DUR-ST-ATU9":120,"DUR-ST-BFCG":120,"DUR-ST-GMN9":120,"DUR-ST-H9C6":120,"DUR-ST-AJZ2":120,"DUR-ST-2EF6":120,"DUR-ST-A8M3":120,"DUR-ST-97U6":120,"DUR-ST-6FR5":120,
    "DUR-SY-K5CE":365,"DUR-SY-B4EM":365,"DUR-SY-9YG5":365,"DUR-SY-AT9T":365,"DUR-SY-KEPW":365,"DUR-SY-F5HB":365,"DUR-SY-TCV2":365,"DUR-SY-MCV8":365,"DUR-SY-HJJK":365,"DUR-SY-Q8VD":365,"DUR-SY-TFX3":365,"DUR-SY-C69R":365,"DUR-SY-AZH3":365,"DUR-SY-SC8U":365,"DUR-SY-CNB8":365,"DUR-SY-R962":365,"DUR-SY-3X3X":365,"DUR-SY-JWR6":365,"DUR-SY-E5DZ":365,"DUR-SY-AHU2":365,"DUR-SY-W8V3":365,"DUR-SY-GHBW":365,"DUR-SY-KP2C":365,"DUR-SY-AFSC":365,"DUR-SY-XZ2D":365,"DUR-SY-VRK8":365,"DUR-SY-TU6J":365,"DUR-SY-6CZF":365,"DUR-SY-3G8X":365,"DUR-SY-W66R":365,"DUR-SY-Z36V":365,"DUR-SY-45GG":365,"DUR-SY-EBQT":365,"DUR-SY-F9ZK":365,"DUR-SY-3D8E":365,"DUR-SY-F9JA":365,"DUR-SY-QE6C":365,"DUR-SY-P6ZC":365,"DUR-SY-K63S":365,"DUR-SY-YRV8":365,"DUR-SY-B9K5":365,"DUR-SY-ZQV3":365,"DUR-SY-YKH6":365,"DUR-SY-T9JR":365,"DUR-SY-N8NF":365,"DUR-SY-8SED":365,"DUR-SY-MVEV":365,"DUR-SY-4UEZ":365,"DUR-SY-VSEV":365,"DUR-SY-RS22":365,
    "DUR-TT-EUQB":120,"DUR-TT-N7YN":120,"DUR-TT-KP7T":120,"DUR-TT-YRH4":120,"DUR-TT-6N7Y":120,"DUR-TT-MNHQ":120,"DUR-TT-M8YV":120,"DUR-TT-XYXV":120,"DUR-TT-FD8Q":120,"DUR-TT-RTF7":120,"DUR-TT-8THP":120,"DUR-TT-VD6A":120,"DUR-TT-RHTY":120,"DUR-TT-QCG6":120,"DUR-TT-MZ3J":120,"DUR-TT-2XJ7":120,"DUR-TT-YXXM":120,"DUR-TT-G6SD":120,"DUR-TT-97WD":120,"DUR-TT-CEX3":120,"DUR-TT-HMBZ":120,"DUR-TT-2YWS":120,"DUR-TT-KGHT":120,"DUR-TT-KPU6":120,"DUR-TT-APSH":120,"DUR-TT-KZ7D":120,"DUR-TT-CGC5":120,"DUR-TT-NPRY":120,"DUR-TT-TMUY":120,"DUR-TT-EXBG":120,"DUR-TT-PKVP":120,"DUR-TT-DSJZ":120,"DUR-TT-T8P5":120,"DUR-TT-AS67":120,"DUR-TT-AD2C":120,"DUR-TT-JQ3B":120,"DUR-TT-GWEC":120,"DUR-TT-HW5X":120,"DUR-TT-R2NX":120,"DUR-TT-Z5PG":120,"DUR-TT-D4SZ":120,"DUR-TT-6QE4":120,"DUR-TT-R2SM":120,"DUR-TT-84WU":120,"DUR-TT-CYM3":120,"DUR-TT-GGTP":120,"DUR-TT-6H2E":120,"DUR-TT-7PQY":120,"DUR-TT-H7X6":120,"DUR-TT-9NP5":120,
    "DUR-TY-DXUP":365,"DUR-TY-TNB3":365,"DUR-TY-YPHM":365,"DUR-TY-J9XN":365,"DUR-TY-S6TS":365,"DUR-TY-BFZ5":365,"DUR-TY-KDBD":365,"DUR-TY-4U8C":365,"DUR-TY-36K4":365,"DUR-TY-YWWN":365,"DUR-TY-9UWS":365,"DUR-TY-5Z62":365,"DUR-TY-FBDH":365,"DUR-TY-B7RY":365,"DUR-TY-M4RP":365,"DUR-TY-6AY6":365,"DUR-TY-PRWF":365,"DUR-TY-PGUT":365,"DUR-TY-CK6B":365,"DUR-TY-F429":365,"DUR-TY-C8NH":365,"DUR-TY-6TKT":365,"DUR-TY-AFBW":365,"DUR-TY-76GE":365,"DUR-TY-H56P":365,"DUR-TY-U769":365,"DUR-TY-EQVC":365,"DUR-TY-JSQF":365,"DUR-TY-Z9NZ":365,"DUR-TY-W64P":365,"DUR-TY-TTPM":365,"DUR-TY-9AME":365,"DUR-TY-6R87":365,"DUR-TY-KW34":365,"DUR-TY-238S":365,"DUR-TY-35B4":365,"DUR-TY-K8C3":365,"DUR-TY-RYYP":365,"DUR-TY-9MRE":365,"DUR-TY-2EVW":365,"DUR-TY-AAHJ":365,"DUR-TY-EH4R":365,"DUR-TY-VD2F":365,"DUR-TY-9WNX":365,"DUR-TY-N6C8":365,"DUR-TY-M9PS":365,"DUR-TY-9JWB":365,"DUR-TY-5TZR":365,"DUR-TY-FP22":365,"DUR-TY-AP34":365,
    "DUR-SCT-6NHP":120,"DUR-SCT-DJQF":120,"DUR-SCT-PZ8T":120,"DUR-SCT-SWGP":120,"DUR-SCT-MF7K":120,"DUR-SCT-VAVV":120,"DUR-SCT-H33R":120,"DUR-SCT-SURY":120,"DUR-SCT-WKP4":120,"DUR-SCT-VEZ2":120,"DUR-SCT-YHFC":120,"DUR-SCT-JGQM":120,"DUR-SCT-FFX9":120,"DUR-SCT-NM7T":120,"DUR-SCT-83BE":120,"DUR-SCT-2WWB":120,"DUR-SCT-22BM":120,"DUR-SCT-UAV6":120,"DUR-SCT-JGDU":120,"DUR-SCT-CS9T":120,"DUR-SCT-Z9NY":120,"DUR-SCT-FZ8Q":120,"DUR-SCT-DK6C":120,"DUR-SCT-YDG3":120,"DUR-SCT-JEEM":120,"DUR-SCT-U54U":120,"DUR-SCT-MBFP":120,"DUR-SCT-KWAF":120,"DUR-SCT-PPWR":120,"DUR-SCT-2BUG":120,"DUR-SCT-7P3F":120,"DUR-SCT-36VJ":120,"DUR-SCT-6QPZ":120,"DUR-SCT-FNHP":120,"DUR-SCT-H8JS":120,"DUR-SCT-NH9C":120,"DUR-SCT-M3Z8":120,"DUR-SCT-89QZ":120,"DUR-SCT-G7NE":120,"DUR-SCT-VQZK":120,"DUR-SCT-TRJT":120,"DUR-SCT-DK9G":120,"DUR-SCT-F5HQ":120,"DUR-SCT-Q3Y4":120,"DUR-SCT-BE5P":120,"DUR-SCT-G2G2":120,"DUR-SCT-XNEW":120,"DUR-SCT-MCXD":120,"DUR-SCT-FHP5":120,"DUR-SCT-ZKNC":120,
    "DUR-SCY-Z674":365,"DUR-SCY-WWSY":365,"DUR-SCY-MY7C":365,"DUR-SCY-UN73":365,"DUR-SCY-MYCQ":365,"DUR-SCY-KAM7":365,"DUR-SCY-4GSP":365,"DUR-SCY-QH7P":365,"DUR-SCY-FPCU":365,"DUR-SCY-46PH":365,"DUR-SCY-42P9":365,"DUR-SCY-7H5N":365,"DUR-SCY-5XTZ":365,"DUR-SCY-XFZE":365,"DUR-SCY-WHCR":365,"DUR-SCY-GEQ9":365,"DUR-SCY-RA82":365,"DUR-SCY-TPTU":365,"DUR-SCY-WEAK":365,"DUR-SCY-ND5M":365,"DUR-SCY-TDQ7":365,"DUR-SCY-QESC":365,"DUR-SCY-6W22":365,"DUR-SCY-RSUG":365,"DUR-SCY-A7SQ":365,"DUR-SCY-CQXM":365,"DUR-SCY-T7CE":365,"DUR-SCY-7KXH":365,"DUR-SCY-2ZEU":365,"DUR-SCY-68F5":365,"DUR-SCY-FJJU":365,"DUR-SCY-XZZW":365,"DUR-SCY-YD4Q":365,"DUR-SCY-YJ6D":365,"DUR-SCY-JUA5":365,"DUR-SCY-SRJB":365,"DUR-SCY-D6QB":365,"DUR-SCY-X22T":365,"DUR-SCY-2B7D":365,"DUR-SCY-AFAY":365,"DUR-SCY-RWSV":365,"DUR-SCY-U3BX":365,"DUR-SCY-VKQU":365,"DUR-SCY-ZXS4":365,"DUR-SCY-JFND":365,"DUR-SCY-NGTB":365,"DUR-SCY-CZYA":365,"DUR-SCY-YMMW":365,"DUR-SCY-WGBB":365,"DUR-SCY-SAHF":365,
    "LULU-1448":365
  };

  var TIERS = {"DUR-SM":"طالب شهري","DUR-ST":"طالب فصلي","DUR-SY":"طالب سنوي","DUR-TT":"معلم فصلي","DUR-TY":"معلم سنوي","DUR-SCT":"مدرسة فصلي","DUR-SCY":"مدرسة سنوي","LULU":"مدرسة خاص"};
  var LULU_SCHOOL = {school:"ابتدائية اللؤلؤ الأولى", principal:"فهد عبدالله علي آل سلطان"};
  var TRIAL_SKILL_ID = "g3v2_r01";
  var STORE = {
    monthly: "https://durrat-sijillat.com/p268195677",
    yearly: "https://durrat-sijillat.com/p1856647092",
    whatsapp: "https://wa.me/966566498424",
    email: "durrat.stores@gmail.com"
  };

  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function normalize(c) { return (c || "").toUpperCase().replace(/\s+/g, ""); }
  function tierOf(c) { var p = c.split("-"); return p.length >= 2 ? p[0] + "-" + p[1] : p[0]; }
  function tierName(c) { return TIERS[tierOf(c)] || "مفعّل"; }
  function isSchool(c) { return c.indexOf("DUR-SCT-") === 0 || c.indexOf("DUR-SCY-") === 0 || c === "LULU-1448"; }
  function isActive() {
    var a = jget("durra_activation", null);
    if (!a || !a.code || !a.expiresAt) return false;
    return new Date(a.expiresAt) > new Date();
  }
  function isTrialSkill(id) { return !isActive() && id === TRIAL_SKILL_ID; }

  window.DurraActivation = {
    trialSkillId: TRIAL_SKILL_ID,
    store: STORE,
    isActive: isActive,
    isTrialSkill: isTrialSkill,
    getInfo: function () { return jget("durra_activation", null); },
    getSchool: function () { return jget("durra_school", null); },
    activate: function (code) {
      code = normalize(code);
      if (!VALID_CODES[code]) return { ok: false, msg: "الكود غير صحيح، تأكد منه أو تواصل معنا عبر واتساب أو البريد" };
      var days = VALID_CODES[code];
      var now = new Date();
      var exp = new Date(now.getTime() + days * 86400000);
      jset("durra_activation", { code: code, tier: tierName(code), activatedAt: now.toISOString(), expiresAt: exp.toISOString() });
      if (code === "LULU-1448") jset("durra_school", LULU_SCHOOL);
      return { ok: true, school: isSchool(code) && code !== "LULU-1448", tier: tierName(code), expires: exp };
    },
    deactivate: function () { localStorage.removeItem("durra_activation"); localStorage.removeItem("durra_school"); },
    setSchool: function (s, p) { jset("durra_school", { school: s, principal: p }); },
    isSchoolCode: isSchool,
    tierName: tierName
  };

  function storeLinksHtml() {
    return '<div class="mt-4 space-y-2 text-sm">' +
      '<p class="font-bold text-[#C5A059]">اشترك ثم أدخل كود التفعيل:</p>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
        '<a href="' + STORE.monthly + '" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-[#C5A059] px-3 py-2 text-center font-extrabold text-[#14284B]">الاشتراك الشهري</a>' +
        '<a href="' + STORE.yearly + '" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-[#C5A059] px-3 py-2 text-center font-extrabold text-[#14284B]">الاشتراك السنوي</a>' +
      '</div>' +
      '<div class="flex flex-wrap gap-2 pt-1">' +
        '<a href="' + STORE.whatsapp + '" target="_blank" rel="noopener noreferrer" class="rounded-lg border border-[#C5A059] px-3 py-2 font-bold text-[#E5C47B]">واتساب التفعيل والدعم</a>' +
        '<a href="mailto:' + STORE.email + '" class="rounded-lg border border-[#C5A059] px-3 py-2 font-bold text-[#E5C47B]">' + STORE.email + '</a>' +
      '</div>' +
    '</div>';
  }

  function showModal(cb, reason) {
    var m = document.getElementById("durraActModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "durraActModal";
      m.className = "fixed inset-0 z-[70] flex items-center justify-center bg-[#0C1A33]/70 p-3 sm:p-4 overflow-y-auto";
      m.innerHTML = '<div class="bg-[#14284B] border-2 border-[#C5A059] rounded-2xl p-4 sm:p-6 w-full max-w-md text-white max-h-[92vh] overflow-y-auto overflow-x-hidden" dir="rtl">' +
        '<p class="inline-flex rounded-full bg-[#C5A059] px-3 py-1 text-xs font-extrabold text-[#14284B]">تجربة مجانية محدودة</p>' +
        '<h3 class="mt-3 text-xl font-bold text-[#E5C47B]">فعّل اشتراكك لفتح بنك التدريبات</h3>' +
        '<p id="durraActReason" class="mt-2 text-sm text-white/85 leading-relaxed">التجربة تشمل مهارة قراءة واحدة من الصف الثالث وعشرة أسئلة فقط. الصفوف والمواد والاختبارات والشهادات متاحة بعد التفعيل.</p>' +
        '<label class="mt-4 block text-sm font-bold text-[#E5C47B]" for="durraActInput">كود التفعيل</label>' +
        '<input id="durraActInput" type="text" placeholder="DUR-XX-XXXX" class="mt-1 w-full p-3 rounded-lg text-black text-center uppercase" style="direction:ltr" maxlength="20" autocomplete="off">' +
        '<p id="durraActErr" class="text-red-300 text-sm mt-2 hidden"></p>' +
        '<div class="flex gap-2 mt-4">' +
          '<button type="button" id="durraActBtn" class="flex-1 bg-[#C5A059] text-[#14284B] font-extrabold py-2.5 rounded-lg">تفعيل الاشتراك</button>' +
          '<button type="button" id="durraActClose" class="px-4 py-2.5 border border-[#C5A059] rounded-lg">إغلاق</button>' +
        '</div>' +
        storeLinksHtml() +
      '</div>';
      document.body.appendChild(m);
      m.addEventListener("click", function (e) { if (e.target === m) m.classList.add("hidden"); });
      m.querySelector("#durraActClose").onclick = function () { m.classList.add("hidden"); };
      m.querySelector("#durraActBtn").onclick = function () {
        var code = m.querySelector("#durraActInput").value;
        var res = window.DurraActivation.activate(code);
        if (!res.ok) {
          m.querySelector("#durraActErr").textContent = res.msg;
          m.querySelector("#durraActErr").classList.remove("hidden");
          return;
        }
        m.classList.add("hidden");
        if (res.school) showSchoolModal(cb);
        else { alert("تم تفعيل الاشتراك بنجاح"); if (cb) cb(); else location.reload(); }
      };
      m.querySelector("#durraActInput").addEventListener("keydown", function (e) {
        if (e.key === "Enter") m.querySelector("#durraActBtn").click();
      });
    }
    var reasonEl = m.querySelector("#durraActReason");
    if (reasonEl && reason) reasonEl.textContent = reason;
    m.classList.remove("hidden");
    m.querySelector("#durraActInput").value = "";
    m.querySelector("#durraActErr").classList.add("hidden");
    setTimeout(function () { m.querySelector("#durraActInput").focus(); }, 30);
  }

  function showSchoolModal(cb) {
    var m = document.getElementById("durraSchModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "durraSchModal";
      m.className = "fixed inset-0 z-[70] flex items-center justify-center bg-[#0C1A33]/70 p-4";
      m.innerHTML = '<div class="bg-[#14284B] border-2 border-[#C5A059] rounded-2xl p-6 max-w-md w-full text-white" dir="rtl">' +
        '<h3 class="text-xl font-bold text-[#E5C47B] mb-4">بيانات المدرسة</h3>' +
        '<input id="durraSchName" type="text" placeholder="اسم المدرسة" class="w-full p-3 rounded-lg text-black mb-2">' +
        '<input id="durraSchPrin" type="text" placeholder="اسم مدير المدرسة" class="w-full p-3 rounded-lg text-black mb-2">' +
        '<p id="durraSchErr" class="text-red-300 text-sm hidden">الحقلان إلزاميان</p>' +
        '<button type="button" id="durraSchSave" class="w-full bg-[#C5A059] text-[#14284B] font-bold py-2 rounded-lg mt-2">حفظ</button>' +
      '</div>';
      document.body.appendChild(m);
      m.querySelector("#durraSchSave").onclick = function () {
        var s = m.querySelector("#durraSchName").value.trim();
        var p = m.querySelector("#durraSchPrin").value.trim();
        if (!s || !p) { m.querySelector("#durraSchErr").classList.remove("hidden"); return; }
        window.DurraActivation.setSchool(s, p);
        m.classList.add("hidden");
        if (cb) cb(); else location.reload();
      };
    }
    m.classList.remove("hidden");
  }

  window.DurraActivation.showModal = showModal;
  window.DurraActivation.startTrial = function () {
    if (typeof enterG3 === "function") enterG3();
    setTimeout(function () {
      if (typeof g3OpenSubject === "function") g3OpenSubject("reading3v2");
      setTimeout(function () {
        if (typeof g3OpenSkill === "function") g3OpenSkill(TRIAL_SKILL_ID);
      }, 40);
    }, 40);
  };

  (function () {
    var params = new URLSearchParams(location.search);
    var code = params.get("code");
    var school = params.get("school");
    var principal = params.get("principal");
    if (code && VALID_CODES[normalize(code)]) {
      window.DurraActivation.activate(code);
      if (school && principal) window.DurraActivation.setSchool(decodeURIComponent(school), decodeURIComponent(principal));
      history.replaceState({}, "", location.pathname);
    }
  })();

  function requireAccess(reason) {
    if (isActive()) return true;
    showModal(function () { location.reload(); }, reason);
    return false;
  }

  function subscriptionPanel() {
    if (isActive()) {
      var info = window.DurraActivation.getInfo() || {};
      var exp = info.expiresAt ? new Date(info.expiresAt).toLocaleDateString("ar-SA") : "";
      return '<section id="nafes-sub-panel" class="rounded-2xl border-2 border-[#C5A059] bg-[#14284B] text-white p-5 sm:p-6">' +
        '<p class="text-xs font-bold text-[#E5C47B]">الاشتراك مفعّل</p>' +
        '<h2 class="mt-1 font-display text-2xl sm:text-3xl text-[#E5C47B]">بنك تدريبات نافس مفتوح بالكامل</h2>' +
        '<p class="mt-2 text-sm text-white/85">الباقة: ' + (info.tier || "مفعّل") + (exp ? " • ينتهي في " + exp : "") + '</p>' +
      '</section>';
    }
    return '<section id="nafes-sub-panel" class="rounded-2xl border-2 border-[#C5A059] bg-[#F3EAD5] p-5 sm:p-6 space-y-4">' +
      '<div class="flex flex-wrap gap-2">' +
        '<span class="rounded-full bg-[#14284B] px-3 py-1 text-xs font-bold text-[#E5C47B]">منصة اشتراك</span>' +
        '<span class="rounded-full bg-[#C5A059] px-3 py-1 text-xs font-extrabold text-[#14284B]">تجربة مجانية محدودة</span>' +
      '</div>' +
      '<h2 class="font-display text-2xl sm:text-3xl text-[#14284B]">تدريبات نافس باشتراك دُرّة السجلات</h2>' +
      '<p class="text-sm sm:text-base text-[#14284B]/85 leading-relaxed">جرّب مهارة قراءة واحدة من الصف الثالث بعشرة أسئلة، ثم فعّل الاشتراك لفتح جميع الصفوف والمواد والاختبارات والشهادات.</p>' +
      '<div class="flex flex-wrap gap-2">' +
        '<button type="button" onclick="DurraActivation.startTrial()" class="rounded-lg bg-[#14284B] px-4 py-2.5 font-extrabold text-[#E5C47B]">ابدأ التجربة المجانية المحدودة</button>' +
        '<button type="button" onclick="DurraActivation.showModal(function(){location.reload()})" class="rounded-lg border border-[#C5A059] bg-white px-4 py-2.5 font-extrabold text-[#14284B]">إدخال كود التفعيل</button>' +
        '<a href="' + STORE.monthly + '" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-[#C5A059] px-4 py-2.5 font-extrabold text-[#14284B]">الاشتراك الشهري</a>' +
        '<a href="' + STORE.yearly + '" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-[#C5A059] px-4 py-2.5 font-extrabold text-[#14284B]">الاشتراك السنوي</a>' +
      '</div>' +
      '<p class="text-xs text-[#14284B]/75">للدعم والتفعيل: <a class="font-bold underline" href="' + STORE.whatsapp + '" target="_blank" rel="noopener noreferrer">واتساب</a> • <a class="font-bold underline" href="mailto:' + STORE.email + '">' + STORE.email + '</a></p>' +
    '</section>';
  }

  function addBanner() {
    if (document.getElementById("durraBanner")) return;
    var header = document.querySelector("header");
    var banner = document.createElement("div");
    banner.id = "durraBanner";
    banner.style.cssText = "padding:10px 12px;text-align:center;font-size:13px;border-bottom:2px solid #C5A059;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;";
    if (isActive()) {
      var info = window.DurraActivation.getInfo();
      var exp = new Date(info.expiresAt).toLocaleDateString("ar-SA");
      banner.style.background = "#166534";
      banner.style.color = "#fff";
      banner.innerHTML = '✓ الاشتراك مفعّل (' + info.tier + ') — ينتهي: ' + exp +
        ' <button type="button" onclick="DurraActivation.showModal(function(){location.reload()})" style="margin-right:12px;background:#C5A059;color:#14284B;border:none;padding:4px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">تغيير الكود</button>';
    } else {
      banner.style.background = "#14284B";
      banner.style.color = "#fff";
      banner.innerHTML = 'تجربة مجانية محدودة — فعّل الاشتراك لفتح بنك التدريبات الكامل ' +
        '<button type="button" onclick="DurraActivation.startTrial()" style="margin-right:8px;background:transparent;color:#E5C47B;border:1px solid #C5A059;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">ابدأ التجربة</button>' +
        '<button type="button" onclick="DurraActivation.showModal(function(){location.reload()})" style="margin-right:8px;background:#C5A059;color:#14284B;border:none;padding:6px 16px;border-radius:6px;font-weight:bold;cursor:pointer;">إدخال كود التفعيل</button>';
    }
    if (header && header.nextSibling) header.parentNode.insertBefore(banner, header.nextSibling);
    else document.body.insertBefore(banner, document.body.firstChild);
  }

  function wrap(name, guard) {
    var orig = window[name];
    if (typeof orig !== "function" || orig.__durraWrapped) return;
    var wrapped = function () {
      if (!guard.apply(this, arguments)) return;
      return orig.apply(this, arguments);
    };
    wrapped.__durraWrapped = true;
    window[name] = wrapped;
  }

  function initActivation() {
    var DA = window.DurraActivation;
    if (!DA) return;
    addBanner();
    var heroSub = document.getElementById("nafes-hero-sub");
    if (heroSub && isActive()) {
      heroSub.textContent = "اشتراكك مفعّل – جميع الصفوف والمواد والاختبارات والشهادات متاحة";
    }

    window.canAccess = function (id) {
      if (isActive()) return true;
      return id === TRIAL_SKILL_ID;
    };

    wrap("g3OpenSkill", function (id) {
      if (isActive() || id === TRIAL_SKILL_ID) return true;
      return requireAccess("هذه المهارة ضمن بنك التدريبات الكامل. فعّل الاشتراك للمتابعة.");
    });
    wrap("g6OpenSkill", function () {
      return requireAccess("تدريبات الصف السادس ضمن الاشتراك. يمكنك أولاً تجربة مهارة القراءة المحدودة من الصف الثالث.");
    });
    wrap("g9OpenSkill", function () {
      return requireAccess("تدريبات الصف الثالث المتوسط ضمن الاشتراك. يمكنك أولاً تجربة مهارة القراءة المحدودة من الصف الثالث.");
    });
    wrap("g3Next", function () {
      if (isActive()) return true;
      return requireAccess("المهارة التالية ضمن بنك التدريبات الكامل. فعّل الاشتراك للمتابعة.");
    });
    wrap("g6Next", function () {
      return requireAccess("تدريبات الصف السادس ضمن الاشتراك.");
    });
    wrap("g9Next", function () {
      return requireAccess("تدريبات الصف الثالث المتوسط ضمن الاشتراك.");
    });
    wrap("g3Begin", function (mode) {
      if (isActive()) return true;
      var skill = window.g3 && window.g3.skill;
      if (skill && skill.id === TRIAL_SKILL_ID && mode === "train") return true;
      return requireAccess(mode === "test"
        ? "الاختبارات الكاملة ضمن الاشتراك. التجربة المجانية المحدودة تشمل تدريب المهارة الأولى فقط."
        : "هذه المهارة ضمن بنك التدريبات الكامل. فعّل الاشتراك للمتابعة.");
    });
    wrap("g6Begin", function () {
      return requireAccess("تدريبات الصف السادس والاختبارات ضمن الاشتراك.");
    });
    wrap("g9Begin", function () {
      return requireAccess("تدريبات الصف الثالث المتوسط والاختبارات ضمن الاشتراك.");
    });
    ["g3Issue", "g6Issue", "g9Issue", "g3Pdf", "g6Pdf", "g9Pdf", "g3MakeCert", "g9MakeCert"].forEach(function (fn) {
      wrap(fn, function () {
        return requireAccess("إصدار الشهادات متاح للمشتركين بعد تفعيل كود الاشتراك.");
      });
    });
    wrap("beginSkillQuiz", function () {
      return requireAccess("هذا التدريب ضمن بنك الأسئلة الكامل. فعّل الاشتراك أو ابدأ التجربة المجانية المحدودة.");
    });
    wrap("practiceFromIndex", function () {
      return requireAccess("التدريب من الفهرس ضمن الاشتراك. التجربة المجانية المحدودة متاحة من زر التجربة في الصفحة الرئيسية.");
    });

    if (typeof buildHomeScreen === "function" && !buildHomeScreen.__durraWrapped) {
      var _home = buildHomeScreen;
      var wrappedHome = function () {
        return subscriptionPanel() + _home.apply(this, arguments);
      };
      wrappedHome.__durraWrapped = true;
      window.buildHomeScreen = wrappedHome;
    }

    if (typeof renderScreen === "function") {
      renderScreen();
    } else {
      var box = document.getElementById("app-container");
      if (box && !document.getElementById("nafes-sub-panel")) {
        box.insertAdjacentHTML("afterbegin", subscriptionPanel());
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initActivation);
  else initActivation();
})();

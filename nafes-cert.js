/* قالب شهادة دُرّة السجلات الفاخر – مشترك */
var NAFES_TERMS = { T1: { label: "الفصل الدراسي الأول", short: "ف1", btn: "شهادة الفصل الأول" }, T2: { label: "الفصل الدراسي الثاني", short: "ف2", btn: "شهادة الفصل الثاني" }, FULL: { label: "الفصلان الأول والثاني", short: "كامل", btn: "الشهادة الكاملة" } };
function nafesEsc(s) {
  var amp = String.fromCharCode(38) + "amp;";
  var lt = String.fromCharCode(38) + "lt;";
  var gt = String.fromCharCode(38) + "gt;";
  var quot = String.fromCharCode(38) + "quot;";
  var apos = String.fromCharCode(38) + "#39;";
  return String(s == null ? "" : s).replace(/&/g, amp).replace(/</g, lt).replace(/>/g, gt).replace(/"/g, quot).replace(/'/g, apos);
}
function nafesSvgImg(svg, w, h, style) { return "<img width='" + w + "' height='" + h + "' style='position:absolute;" + style + "' src=\"data:image/svg+xml;utf8," + encodeURIComponent(svg).replace(/'/g, "%27") + "\">"; }
function nafesCertHTML(cert) {
  var t = NAFES_TERMS[cert.term] || NAFES_TERMS.FULL;
  var d = new Date(cert.date);
  if (isNaN(d.getTime())) d = new Date();
  var greg = nafesDateStr(d, "gregory", "م");
  var hijri = nafesDateStr(d, "islamic-umalqura", "هـ");
  var G = "#C5A059", N = "#14284B", GB = "#E5C47B", GD = "#A98238";
  var tile = "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><g fill='none' stroke='" + G + "' stroke-opacity='.28' stroke-width='1'><path d='M32 4l9 14 15-3-3 15 11 9-11 9 3 15-15-3-9 14-9-14-15 3 3-15-11-9 11-9-3-15 15 3z'/><circle cx='32' cy='32' r='6'/></g></svg>";
  var pattern = "background-color:#FAF6EE;background-image:url(\"data:image/svg+xml;utf8," + encodeURIComponent(tile).replace(/'/g, "%27") + "\");background-size:64px 64px;";
  function corner(pos, tr) { return nafesSvgImg("<svg xmlns='http://www.w3.org/2000/svg' width='110' height='110' viewBox='0 0 110 110'><g transform='" + (tr || "") + "' fill='none' stroke='" + G + "'><path d='M3 3H92M3 3V92' stroke-width='3'/><path d='M14 14H64M14 14V64' stroke-width='1.2'/><path d='M34 34l16-16 16 16-16 16z' fill='" + G + "' fill-opacity='.22' stroke-width='1.6'/><circle cx='34' cy='34' r='4' fill='" + G + "'/><path d='M92 3a8 8 0 1 1-8 8M3 92a8 8 0 1 0 8-8' stroke-width='1.4'/></g></svg>", 110, 110, pos); }
  var bumps = ""; for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2, r = i % 2 ? 66 : 74; bumps += (i ? "L" : "M") + (80 + r * Math.cos(a)).toFixed(1) + " " + (80 + r * Math.sin(a)).toFixed(1); }
  var seal = nafesSvgImg("<svg xmlns='http://www.w3.org/2000/svg' width='150' height='188' viewBox='0 0 160 200'><defs><linearGradient id='gg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#F1D98F'/><stop offset='.5' stop-color='" + G + "'/><stop offset='1' stop-color='#8E6A25'/></linearGradient></defs><path d='M52 120l-18 74 28-16 14 20 8-70z' fill='" + N + "' stroke='" + G + "' stroke-width='2'/><path d='M108 120l18 74-28-16-14 20-8-70z' fill='#1D3A6B' stroke='" + G + "' stroke-width='2'/><path d='" + bumps + "Z' fill='url(#gg)' stroke='#8E6A25' stroke-width='1.5'/><circle cx='80' cy='80' r='56' fill='" + N + "' stroke='" + GB + "' stroke-width='3'/><circle cx='80' cy='80' r='48' fill='none' stroke='" + G + "' stroke-width='1.2' stroke-dasharray='2 4'/></svg>", 150, 188, "left:0;top:0");
  function L(s) { return "<div style='font-size:12px;color:" + GD + ";font-weight:700'>" + s + "</div>"; }
  var pill = "background:" + N + ";color:" + GB + ";border:2px solid " + G + ";border-radius:999px;font-weight:800;";
  var grade = String(cert.grade || "").replace(/^الصف\s*/, "");
  return "<div id='cert-sheet' dir='rtl' style='position:relative;width:1120px;height:792px;overflow:hidden;box-sizing:border-box;" + pattern + "color:" + N + ";font-family:Tajawal,Arial,sans-serif;text-align:center'>" +
    "<div style='position:absolute;inset:16px;border:4px solid " + G + "'></div><div style='position:absolute;inset:28px;border:1.5px solid " + G + "'></div><div style='position:absolute;inset:36px;border:1px solid " + N + ";opacity:.55'></div>" +
    corner("top:10px;right:10px") + corner("top:10px;left:10px", "translate(110 0) scale(-1 1)") + corner("bottom:10px;right:10px", "translate(0 110) scale(1 -1)") + corner("bottom:10px;left:10px", "translate(110 110) scale(-1 -1)") +
    "<div style='position:absolute;top:40px;left:0;right:0'>" +
      "<div style='width:104px;height:104px;margin:0 auto;border-radius:50%;background:#fff;border:3px solid " + G + ";box-shadow:0 0 0 5px #FAF6EE,0 0 0 6.5px " + G + ";overflow:hidden'><img src='" + new URL('durra-logo-512.png', new URL('./', location.href)).href + "' crossorigin='anonymous' style='width:104px;height:104px;display:block'></div>" +
      "<div style='font-family:Amiri,serif;font-size:25px;font-weight:700;margin-top:3px;line-height:1.1'>دُرّة السجلات</div>" +
      "<div style='font-size:14px;color:" + GD + ";font-weight:700;margin-top:1px'>◆ فخامة التوثيق الرقمي ◆</div>" +
      "<div style='font-family:Amiri,serif;font-size:56px;font-weight:700;line-height:1.15;margin-top:1px'>شهادة إتمام تدريب</div>" +
      "<div style='display:inline-block;margin-top:9px;" + pill + "padding:5px 32px;font-size:21px;box-shadow:0 0 0 3px #FAF6EE,0 0 0 4.5px " + G + "'>" + t.label + "</div>" +
      "<div style='font-size:14px;opacity:.8;margin-top:9px;line-height:1.5'>تدريبات استرشادية مبنية على مجالات نافس</div>" +
      "<div style='font-size:20px;margin-top:9px;line-height:1.6'>تشهد منصة دُرّة السجلات بأن الطالب/ـة</div>" +
      "<div style='font-family:Amiri,serif;font-size:62px;font-weight:700;color:" + GD + ";line-height:1.25;text-shadow:0 1px 0 #fff'>" + nafesEsc(cert.name) + "</div>" +
      "<div style='width:340px;height:2px;margin:0 auto;background:linear-gradient(90deg,transparent," + G + ",transparent)'></div>" +
      "<div style='font-size:20px;margin-top:4px'>من مدرسة: <b>" + nafesEsc(cert.school) + "</b> – الصف " + nafesEsc(grade) + (cert.teacher ? " <span style='opacity:.55'>|</span> المعلم/ـة: <b>" + nafesEsc(cert.teacher) + "</b>" : "") + "</div>" +
      "<div style='font-size:20px;line-height:1.5;margin:3px auto 0;width:900px'>قد أتمّ التدريب والاختبار في جميع مهارات مادة <b>" + nafesEsc(cert.subject) + "</b><br>(" + cert.count + " " + nafesSkillWord(cert.count) + "، " + t.label + ") بنسبة 80٪ فأكثر في كل مهارة</div>" +
    "</div>" +
    "<div style='position:absolute;right:100px;bottom:112px;text-align:right;font-size:15px;line-height:1.7'>" + L("تاريخ الإصدار") + greg + "<br>" + hijri + "</div>" +
    "<div style='position:absolute;left:100px;bottom:112px;text-align:center'>" + L("المستوى") + "<div style='" + pill + "padding:5px 22px;font-size:19px'>" + nafesEsc(cert.level) + "</div><div style='font-size:14px;margin-top:4px'>المتوسط: " + cert.avg + "٪</div></div>" +
    "<div style='position:absolute;left:485px;bottom:34px;width:150px;height:188px'>" + seal + "<div style='position:absolute;left:0;top:42px;width:150px;color:" + GB + ";font-family:Amiri,serif;font-weight:700'><div style='font-size:42px;line-height:1.1'>" + t.short + "</div><div style='font-size:11px;font-family:Tajawal,Arial,sans-serif;color:#fff'>إتمام التدريب</div></div></div>" +
    "<div style='position:absolute;right:112px;bottom:52px;width:330px;text-align:right;font-size:11px;opacity:.85;line-height:1.6'>© دُرّة السجلات – جميع الحقوق محفوظة<br>فخامة التوثيق الرقمي</div>" +
    "<div style='position:absolute;left:124px;bottom:56px;width:330px;text-align:left;font-size:11px;opacity:.85;line-height:1.6'><span dir='ltr' style='display:block;font-family:monospace;font-size:13px;letter-spacing:.4px'>" + nafesEsc(cert.code) + "</span>نتيجة تدريب ذاتي على منصة دُرّة السجلات – غير رسمية</div>" +
  "</div>";
}
function nafesTermSkills(skills, t) { return t === "FULL" ? skills : skills.filter(function(s) { return s.term === (t === "T1" ? "ف1" : "ف2") || s.term === "الفصلان"; }); }
function nafesHasSplit(skills) { return skills.some(function(s) { return s.term === "ف1" || s.term === "ف2"; }); }
function nafesScope(skills, t, stFn) { var list = nafesTermSkills(skills, t); var train = list.filter(function(s) { return stFn(s.id).trainDone; }).length; var passed = list.filter(function(s) { return (stFn(s.id).testBest || 0) >= 4; }).length; return { list: list, total: list.length, train: train, passed: passed, eligible: list.length > 0 && train === list.length && passed === list.length }; }
function nafesCode(prefix, letter, t) { return prefix + "-" + letter + "-" + t + "-" + new Date().toISOString().slice(0,10).replace(/-/g,"") + "-" + [].slice.call(crypto.getRandomValues(new Uint8Array(6))).map(function(n) { return "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]; }).join(""); }

function nafesH2C(el, opts) {
  return new Promise(function(resolve, reject) {
    var fixSt = document.createElement("style");
    fixSt.textContent = "img{display:inline !important;vertical-align:baseline !important}";
    document.head.appendChild(fixSt);
    html2canvas(el, opts).then(function(canvas) {
      fixSt.remove();
      resolve(canvas);
    }).catch(function(err) {
      fixSt.remove();
      reject(err);
    });
  });
}
function nafesSkillWord(n) {
  if (n === 1) return "مهارة";
  if (n === 2) return "مهارتان";
  if (n >= 3 && n <= 10) return "مهارات";
  return "مهارة";
}

/* ===== توحيد الطباعة والتصدير (A4 أفقي) – جميع الصفوف والمواد والشهادات ===== */
function nafesDateStr(d, cal, suffix) {
  try {
    var parts = new Intl.DateTimeFormat("ar-SA-u-ca-" + cal + "-nu-arab", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }).formatToParts(d);
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    if (o.day && o.month && o.year) return o.day + " " + o.month + " " + o.year + " " + suffix;
  } catch (e) {}
  return "";
}
function nafesAbsLogo(html) { var u = new URL('durra-logo-512.png', new URL('./', location.href)).href; return html.split("src='/durra-logo-512.png'").join("src='" + u + "'").split("src='./durra-logo-512.png'").join("src='" + u + "'"); }
async function nafesRenderCanvas() {
  var sheet = document.getElementById("cert-sheet");
  if (!sheet) throw new Error("no cert");
  var inner = document.getElementById("cert-inner");
  var saved = inner ? inner.style.transform : "";
  if (inner) inner.style.transform = "none";
  try {
    try { await Promise.all([document.fonts.load("700 56px Amiri", "شهادة"), document.fonts.load("700 62px Amiri", "محمد"), document.fonts.load("700 20px Tajawal", "شهادة"), document.fonts.load("400 20px Tajawal", "شهادة")]); } catch (e) {}
    await document.fonts.ready;
    var imgs = [].slice.call(sheet.querySelectorAll("img"));
    await Promise.all(imgs.map(function (im) { return im.complete ? 0 : new Promise(function (r) { im.onload = im.onerror = r; }); }));
    await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
    return await nafesH2C(sheet, { scale: 3, useCORS: true, backgroundColor: "#FAF6EE", width: 1120, height: 792, windowWidth: Math.max(document.documentElement.clientWidth, 1280) });
  } finally {
    if (inner) inner.style.transform = saved;
  }
}
function nafesFileBase() {
  var c = window.__cert || {};
  return ("شهادة-" + (c.subject || "") + "-" + (c.name || "") + "-" + (c.code || "")).replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ");
}
function nafesDownload(url, name) {
  var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { a.remove(); }, 1500);
}
async function nafesExportPdf() {
  if (typeof html2canvas === "undefined" || !window.jspdf) { alert("تعذّر إنشاء PDF. تأكد من الاتصال بالإنترنت ثم أعد المحاولة."); return; }
  var canvas = await nafesRenderCanvas();
  var pdf = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  var pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
  if (pw < ph) { var t = pw; pw = ph; ph = t; }
  /* حافظ على نسبة الأبعاد دائماً: احتواء الصورة داخل الصفحة وتوسيطها */
  var k = Math.min(pw / canvas.width, ph / canvas.height);
  var w = canvas.width * k, h = canvas.height * k;
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.97), "JPEG", (pw - w) / 2, (ph - h) / 2, w, h);
  pdf.save(nafesFileBase() + ".pdf");
}
async function nafesExportPng() {
  var canvas = await nafesRenderCanvas();
  nafesDownload(canvas.toDataURL("image/png"), nafesFileBase() + ".png");
}
async function nafesPrintCert() {
  var sheet = document.getElementById("cert-sheet");
  if (!sheet) return;
  try { await document.fonts.ready; } catch (e) {}
  window.nafesPrintMark();
  try { window.__nafesNativePrint(); } finally { setTimeout(window.nafesPrintUnmark, 1000); }
}
(function () {
  function unify() {
    window.g6Pdf = nafesExportPdf; window.g3Pdf = nafesExportPdf; window.g9Pdf = nafesExportPdf;
    window.nafesExportPdf = nafesExportPdf; window.nafesExportPng = nafesExportPng; window.nafesPrintCert = nafesPrintCert;
    var nativePrint = window.print.bind(window); window.__nafesNativePrint = nativePrint;
    window.print = function () { if (document.getElementById("cert-sheet")) return nafesPrintCert(); return nativePrint(); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", unify); else unify();
  window.addEventListener("load", unify);
})();
(function () {
  var st = document.createElement("style");
  st.id = "nafes-print-css";
  st.textContent = "@media print{@page{size:A4 landscape;margin:0}" +
    "body.nafes-printing{margin:0!important;padding:0!important;width:297mm!important;height:210mm!important;overflow:hidden!important;background:#FAF6EE!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    "body.nafes-printing>*:not(.nafes-keep){display:none!important}" +
    "body.nafes-printing .nafes-keep .nafes-hide{display:none!important}" +
    "body.nafes-printing .nafes-keep{position:static!important;transform:none!important;margin:0!important;padding:0!important;overflow:visible!important;max-width:none!important;max-height:none!important;width:auto!important;height:auto!important;box-shadow:none!important;border:0!important;background:none!important;animation:none!important}" +
    "body.nafes-printing #cert-sheet{position:fixed!important;left:0!important;top:0!important;width:1120px!important;height:792px!important;overflow:hidden!important;transform-origin:top left!important;transform:scale(1.00224,1.00215)!important}}";
  function add() { if (!document.getElementById("nafes-print-css")) (document.head || document.documentElement).appendChild(st); }
  if (document.head) add(); else document.addEventListener("DOMContentLoaded", add);
  function mark() {
    var s = document.getElementById("cert-sheet"); if (!s) return;
    document.body.classList.add("nafes-printing");
    var n = s.parentElement; while (n && n !== document.body) { n.classList.add("nafes-keep"); var p = n.parentElement; if (p) [].slice.call(p.children).forEach(function (c) { if (c !== n) c.classList.add("nafes-hide"); }); n = p; }
    [].slice.call(document.body.children).forEach(function (c) { if (!c.classList.contains("nafes-keep")) c.classList.add("nafes-hide"); });
  }
  function unmark() { document.body.classList.remove("nafes-printing"); [].slice.call(document.querySelectorAll(".nafes-keep,.nafes-hide")).forEach(function (e) { e.classList.remove("nafes-keep"); e.classList.remove("nafes-hide"); }); }
  window.addEventListener("beforeprint", mark);
  window.addEventListener("afterprint", unmark);
  window.nafesPrintMark = mark; window.nafesPrintUnmark = unmark;
})();

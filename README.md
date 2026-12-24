# تدريبات نافس – دُرّة السجلات

منصة تدريب باشتراك لمهارات نافس للصف الثالث والسادس الابتدائي والثالث المتوسط.

تعمل مباشرة على GitHub Pages بدون خادم. التفعيل يُحفظ في `localStorage` على جهاز المشترك.

## التجربة والاشتراك

- **تجربة مجانية محدودة:** درس واحد من ١٠ أسئلة (المهارة الأولى في قراءة الصف الثالث الابتدائي).
- بنك التدريب الكامل، كل الصفوف والمواد، الاختبارات، والشهادات تُفتح بعد إدخال كود تفعيل صالح.
- الاشتراك الشهري: https://durrat-sijillat.com/p268195677
- الاشتراك السنوي: https://durrat-sijillat.com/p1856647092
- واتساب الدعم والتفعيل: https://wa.me/966566498424
- البريد الرسمي: durrat.stores@gmail.com

## كيف يُصدر صاحب المتجر أكواد التفعيل

الأكواد الحالية موجودة في `activation.js` داخل الكائن `VALID_CODES`. القيمة هي مدة الاشتراك بالأيام.

صيغة الكود:

| البادئة | الباقة | المدة |
|---|---|---|
| `DUR-SM-XXXX` | طالب شهري | 30 يومًا |
| `DUR-ST-XXXX` | طالب فصلي | 120 يومًا |
| `DUR-SY-XXXX` | طالب سنوي | 365 يومًا |
| `DUR-TT-XXXX` | معلم فصلي | 120 يومًا |
| `DUR-TY-XXXX` | معلم سنوي | 365 يومًا |
| `DUR-SCT-XXXX` | مدرسة فصلي | 120 يومًا |
| `DUR-SCY-XXXX` | مدرسة سنوي | 365 يومًا |

لإصدار كود جديد:

1. ولّد لاحقة عشوائية من 4 أحرف/أرقام إنجليزية، مثل `K7MP`.
2. أضف السطر إلى `VALID_CODES` في `activation.js`، مثال: `"DUR-SM-K7MP": 30`.
3. انشر التحديث على GitHub Pages.
4. أرسل الكود للمشترك بعد إتمام الطلب في سلة. يمكن أيضًا فتح المنصة برابط مثل:
   `https://durrat-sijillat.github.io/nafes-training/?code=DUR-SM-K7MP`

يمكن توليد دفعات بسيطة بهذا الأمر:

```bash
python3 - <<'PY'
import secrets, string
alphabet = string.ascii_uppercase + string.digits
prefix, days, count = "DUR-SM", 30, 10
for _ in range(count):
    print(f'"{prefix}-{"".join(secrets.choice(alphabet) for _ in range(4))}": {days},')
PY
```

لا تضع أكوادًا تجريبية عامة في الصفحة.

## ربط Supabase لاحقًا

المنصة تعمل الآن بدون Supabase. عند الرغبة في التحقق من الأكواد على الخادم بدل القائمة المحلية:

1. أنشئ جدولًا مثل `activation_codes(code text primary key, days int, tier text, used_at timestamptz, expires_at timestamptz)`.
2. استبدل البحث في `VALID_CODES` داخل `DurraActivation.activate` بطلب إلى واجهة Supabase (Edge Function) تتحقق من الكود وتعيد المدة.
3. أبقِ حفظ النتيجة في `localStorage` حتى تستمر المنصة بالعمل على GitHub Pages بعد التفعيل.
4. لا تحذف القائمة المحلية قبل التأكد أن الربط يعمل، حتى لا تتوقف الأكواد الصادرة حاليًا.

## التشغيل المحلي

افتح `index.html` عبر أي خادم ملفات ثابت، مثل:

```bash
python3 -m http.server 8080
```

ثم زر `http://localhost:8080`.

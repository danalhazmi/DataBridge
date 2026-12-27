# DataBridge | دليل التشغيل

[رابط نسخة الويب التفاعلية العامة بعد تفعيل GitHub Pages](https://danalhazmi.github.io/DataBridge/)

## التجربة الكاملة على Windows
1. فك الضغط عن الملف ثم افتح مجلد DataBridge في VS Code: File > Open Folder.
2. افتح Terminal > New Terminal. تأكد أن Python 3.11+ مثبت.
3. شغّل الأوامر التالية واحدًا واحدًا:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

4. افتح http://127.0.0.1:8000 واضغط Open workspace. لا تحتاجين تسجيل دخول.
5. نفّذي Run pipeline. سيخزن محرك Python نتائج التنفيذ في data/databridge.sqlite3.
6. لإيقاف الخادم اضغطي Ctrl+C. يمكن كذلك النقر مرتين على start-windows.bat لتنفيذ الخطوات تلقائيًا.

ملفات الواجهة مبنية مسبقًا داخل dist. إذا أردت تعديل React/TypeScript استخدمي Node.js 22+ ثم npm ci و npm run build. أعيدي تحميل الصفحة بـ Ctrl+F5.

## نسخة استعراض تعمل بدون FastAPI
```powershell
cd dist
python -m http.server 8080
```
افتحي http://127.0.0.1:8080. هذه النسخة تنفذ المعالجة داخل المتصفح، وتسمح بالاستيراد والتصدير، ولا تحتاج إلى تسجيل دخول. النتائج في الذاكرة أثناء الجلسة فقط.

## النشر على GitHub Pages
- أنشئي مستودعًا جديدًا باسم DataBridge في GitHub.
- ارفعي كامل المشروع دون .venv أو node_modules أو data أو أي أسرار.
- من Settings > Pages اختاري Deploy from a branch كمصدر للنشر.
- اختاري فرع `gh-pages` ومجلد `/ (root)` ثم Save.
- يتوفر أيضًا مسار GitHub Actions اختياري إذا غيّرتِ مصدر النشر لاحقًا.
- بعد نجاح النشر يظهر رابط Pages الفعلي. استخدميه في README وLinkedIn والبورتفوليو.
- رابط localhost لا يعمل عند الآخرين.
- نسخة Pages تستخدم معالجة JavaScript في المتصفح، لا خادم Python. النسخة المحلية تشمل FastAPI وSQL.

## تجربة مقترحة
- افتحي Overview ولاحظي 1,264 طلبًا وهميًا مع 1,216 مقبولًا و48 مرفوضًا في عينة الإعداد الافتراضي.
- افتحي Data sources واستعرضي الملفات. جرّبي Import dataset برفع CSV أو JSON مسطح.
- حددي Source role. اذهبي إلى Schema mapping لربط الأعمدة.
- ادخلي Pipeline studio، حرّكي العقد، اضغطي Validate وغيّري القواعد ثم Run pipeline.
- افتحي Data quality واقرئي أسباب الرفض؛ Data explorer يتيح تصدير البيانات.
- افتحي 3D architecture، حددي وحدة، كبّري وصغّري ودوّري المشهد.
- استعرضي Execution history.
- Restore sample sources ثم Run pipeline يعيدان بيانات العينة.

## النطاق
مخصص كمنتج بورتفوليو تجريبي وليس منصة مؤسسية إنتاجية. لا يوجد ربط فعلي بأنظمة عملاء أو ERP أو CRM خارجية؛ المصادر ملفات ممثلة لها. لا يوجد مستخدمون أو بيانات مشتركة على نسخة العرض العامة. لا ترفعي بيانات سرية إلى النسخة المحلية دون إجراءات الأمان المناسبة.

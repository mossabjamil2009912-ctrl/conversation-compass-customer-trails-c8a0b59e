# ACTES import

- [x] Confirm permission and inspect the source repository safely.
- [x] Connect Lovable Cloud and preserve destination-generated configuration.
- [x] Import application screens, routes, media, tests, and required packages.
- [x] Restore the application schema through Lovable Cloud migrations.
- [x] Filter all 29 supplied CSV tables and restore core pricing, settings, team, bot text, station, and representative telemetry data.
- [x] Configure internal session secrets and protected-area passwords securely.
- [x] Verify dashboard sign-in, the 4500 kWh commercial quote path, quote creation, PDF preview, station rendering, and public endpoint protection.
- [x] Run the repository checks: 148 test files and 916 tests pass; latest build check passes.
- [x] Restore the uploaded export in seven approved insert-only batches: 26 tables, 5,311 source rows reconciled, old catalogs excluded; counts and quote total match, existing data preserved, eight import tests and browser checks pass.
- [x] Restore 2,320 owner-supplied conversation messages for 80 customers in six approved insert-only batches; zero orphaned links, complete content checksum matched, eight import tests and browser conversation check passed.
- [ ] Migrate login accounts and private storage when the owner supplies those separate exports.
- [ ] Verify live monitoring, SMS, n8n/WhatsApp, Firebase, and backup connections after the owner chooses and securely supplies credentials.
- [ ] Publish before any live bot or short-link cutover; do not change the existing live bot during import.

# ملفات العميل والبوت

- [x] اعتماد الصورة الجديدة وموعد الإرسال بعد خمس دقائق كاملة.
- [x] إضافة سجل خاص لطلبات المستندات وحاوية PDF خاصة.
- [x] توحيد أزرار العميل والبوت وتجهيز كل ملف من عرض السعر نفسه.
- [x] دمج الكتالوجات المطابقة فقط وإضافة اختبارات المطابقة والتوقيت ومنع التكرار.
- [x] تجهيز ملف البوت وتحديث النسخة الحية بموافقة المالك.
- [x] فحص مسار العميل والملفات واختبارات المشروع؛ الملف المحدث محفوظ في المشروع.
- [ ] تجربة تسليم واتساب الفعلية بعد النشر والاستيراد وعلى رقم يحدده المالك.

# تحديث البوت الحي بعد النشر

- [x] دمج صورة الترحيب وفرع المستندات في سير العمل الحالي مع الحفاظ على حساب واتساب والعقد الأخرى.
- [x] التحقق من النسخة النشطة المحفوظة، وتوفر الصورة المنشورة، وحماية استقبال الطلبات؛ نجحت اختبارات المستندات والبوت الـ31.
- [ ] تأكيد وصول PDF فعلياً بعد خمس دقائق عبر تجربة من رقم المالك؛ لم تُرسل رسالة اختبار تلقائية لأي عميل.

# الفتح الفوري والمطابقة المرنة

- [x] فتح عرض السعر والكتالوجات مباشرة في العميل والمساعد؛ فحص المتصفح ناجح.
- [x] إعداد التوقيت صفر لعرض السعر والكتالوجات و300 ثانية للدراسات والمخطط؛ الاختبارات ناجحة.
- [x] تحسين المطابقة بقراءة موديلات المصدر وجلب دايا 125 و12 كيلو ثلاثي الطور من موقع الشركة؛ الأصناف الـ30 طابقت.
- [x] فحص العميل والمساعد؛ البناء سليم و952 اختباراً ناجحاً.
- [x] تحديث البوت الحي بفرع متوافق يعتمد توقيت الخادم مع الحفاظ على الاعتمادات؛ النسخة نشطة.
- [ ] نشر التطبيق لتفعيل التوقيت والمطابقة الجديدة على الموقع المنشور، ثم تأكيد وصول واتساب من رقم المالك.

# فهم المساعد وطلبات المتابعة

- [x] مطابقة الأسماء والأخطاء الإملائية وفصل طلبات الكتالوج عن جلسة التسعير.
- [x] توجيه المخطط والأداء والجدوى إلى مستندات مستقلة مع توقيت واتساب المعتمد.
- [x] إزالة مسار الدراسة القديم من المساعد وإظهار أخطاء خاصة بالملف مع إعادة المحاولة.
- [x] اختبار الحالات المصورة في المتصفح واختبارات المنطق.

- [x] إعادة ربط n8n في مساحة العمل الجديدة والتحقق من أن ACTES WhatsApp Bot v35 نشط دون تعديله.
- [ ] نشر تحسينات المساعد والتحقق من وصول واتساب من رقم المالك.

# قائمة ملفات واتساب المتكررة

- [x] استثناء اختيارات المستندات فقط من قفل رسالة القائمة مع إبقاء منع تكرار الرسالة الواردة.
- [x] إعادة عرض خيارات الملفات بعد نجاح تسليم PDF وتحديث البوت الحي دون تغيير الاعتمادات.
- [x] اختبار الاختيارات المتتابعة والقفل القديم والتحقق من حفظ النسخة النشطة؛ 18 اختباراً ناجحاً وفحص الكود الحي ناجح.
- [ ] تأكيد وصول الكتالوج بعد عرض السعر من تجربة المالك على واتساب.

# صورة واتساب وقائمة البنود
- [x] اعتماد الصورة نفسها في رسائل الأزرار والصورة المصاحبة لقوائم المسار المشترك.
- [x] تحويل البنود إلى قائمة مع تحديد وإلغاء متتابع وحفظ الاختيارات حتى متابعة.
- [x] تحديث البوت الحي مع الحفاظ على الاعتمادات والتوقيت وفحص الكود المحفوظ.
- [ ] تأكيد ظهور الصورة والقائمة على واتساب من تجربة المالك؛ لم تُرسل رسالة إلى العملاء أثناء الفحص.

# توليفات البنود ورسائل الملفات
- [x] تحويل البنود الاختيارية إلى توليفات بنقرة واحدة مع إبقاء أهلية الأصناف.
- [x] تحسين تأكيدات الملفات وإرشادات الإدخال والرجوع دون تغيير التوقيت.
- [x] إرسال زر متابعة الشراء بعد كل ملف ناجح مع إبقاء قائمة الملفات.
- [x] تحديث البوت الحي والتحقق من التوليفات والشراء والاختبارات.
- [x] أكد المالك الإرسال التلقائي؛ اعتمدت رسائل خلال دقائق دون ادعاء مراجعة بشرية.

- [x] إعادة ربط n8n بعد نقل مساحة العمل والتحقق من بقاء بوت أكتس المحدث نشطاً.

# دليل الربط بعد الاستيراد
- [x] تجهيز مرجع أسماء الأسرار الصحيح ودليل توقيت بطاقات الربط وحدود النقل.
- [x] اختبار فحص الخانات دون كشف قيمها والتحقق من سلامة المشروع؛ أربع حالات ناجحة.

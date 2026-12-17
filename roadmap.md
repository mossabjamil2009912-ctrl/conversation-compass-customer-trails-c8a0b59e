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
- [ ] توحيد أزرار العميل والبوت وتجهيز كل ملف من عرض السعر نفسه.
- [ ] دمج الكتالوجات المطابقة فقط وإضافة اختبارات المطابقة والتوقيت ومنع التكرار.
- [ ] تجهيز ملف البوت المحدث دون تغيير النسخة الحية.
- [ ] فحص مسار العميل والملفات واختبارات المشروع وتسليم ملف البوت.
- [ ] تجربة تسليم واتساب الفعلية بعد النشر والاستيراد وعلى رقم يحدده المالك.

# تحديث البوت الحي بعد النشر

- [x] دمج صورة الترحيب وفرع المستندات في سير العمل الحالي مع الحفاظ على حساب واتساب والعقد الأخرى.
- [x] التحقق من النسخة النشطة المحفوظة، وتوفر الصورة المنشورة، وحماية استقبال الطلبات؛ نجحت اختبارات المستندات والبوت الـ31.
- [ ] تأكيد وصول PDF فعلياً بعد خمس دقائق عبر تجربة من رقم المالك؛ لم تُرسل رسالة اختبار تلقائية لأي عميل.

# الفتح الفوري والمطابقة المرنة

- [ ] فتح عرض السعر والكتالوجات مباشرة في العميل والمساعد.
- [ ] إرسال هذين الملفين فوراً على واتساب، مع إبقاء الدراسات والمخطط بعد خمس دقائق.
- [ ] تحسين مطابقة عائلات الموديلات والأسماء وجلب الناقص من موقع الشركة، بما فيه دايا 125 كيلو.
- [ ] اختبار المسارات والتوقيت ومنع إرسال كتالوج منتج مختلف.
- [ ] تحديث البوت الحي بعد نشر التوقيت الجديد والتحقق من وصول واتساب على رقم المالك.

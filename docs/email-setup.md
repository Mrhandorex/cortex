# بريد MINDORA الخاص (SMTP)

البريد المدمج في Supabase مخصص للتجربة فقط: يرسل عدداً قليلاً جداً من الرسائل في الساعة، ويصل غالباً إلى الرسائل غير المرغوب فيها. البريد الخاص يحل المشكلتين.

## 1. اختر مزوّد البريد

| | مع نطاق خاص (مثل mindora.app) | بدون نطاق |
|---|---|---|
| المزوّد المقترح | **Resend** | **Brevo** |
| المجاني | حوالي 3000 رسالة في الشهر | حوالي 300 رسالة في اليوم |
| المرسِل | `no-reply@نطاقك` | بريدك الشخصي بعد تأكيده |
| الوصول إلى صندوق الوارد | ممتاز | متوسط (قد يذهب إلى Spam) |

> النطاق `vercel.app` لا يمكن استعماله كمرسِل. للحصول على أفضل نتيجة اشترِ نطاقاً (حوالي 10 دولارات في السنة) واربطه بـ Vercel وبـ Resend معاً.

## 2أ. Resend (مع نطاق)

1. أنشئ حساباً في resend.com.
2. **Domains ← Add Domain**: أضف نطاقك، ثم انسخ سجلات DNS التي يعرضها (SPF وDKIM) إلى لوحة النطاق، وانتظر حتى تصبح **Verified**.
3. **API Keys ← Create API Key** بصلاحية **Sending access**، وانسخ المفتاح.
4. القيم التي ستضعها في Supabase:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: مفتاح API
   - Sender email: `no-reply@نطاقك`

## 2ب. Brevo (بدون نطاق)

1. أنشئ حساباً في brevo.com.
2. **Senders, Domains & Dedicated IPs ← Senders ← Add a sender**: أضف بريدك وأكّده من الرسالة التي تصلك.
3. **SMTP & API ← SMTP**: انسخ **SMTP login**، ثم **Generate a new SMTP key** وانسخ المفتاح.
4. القيم التي ستضعها في Supabase:
   - Host: `smtp-relay.brevo.com`
   - Port: `587`
   - Username: الـ SMTP login
   - Password: مفتاح SMTP
   - Sender email: البريد الذي أكّدته

## 3. اربطه بـ Supabase

1. Supabase ← **Authentication ← Emails ← SMTP Settings** ← فعّل **Enable custom SMTP**.
2. ضع القيم السابقة، و **Sender name**: `MINDORA`، ثم **Save**.
3. **Authentication ← Rate Limits**: ارفع **Rate limit for sending emails** (مثلاً 30 في الساعة).
4. **Authentication ← URL Configuration**:
   - Site URL: `https://mindora-alpha-six.vercel.app`
   - Redirect URLs: أضف `https://mindora-alpha-six.vercel.app/**`

## 4. شكل الرسائل

في **Authentication ← Emails ← Templates**:

- **Magic Link**: العنوان `رابط الدخول إلى MINDORA · Your MINDORA sign-in link`، والمحتوى من الملف `supabase/email/magic-link.html`.
- **Confirm signup**: العنوان `مرحباً بك في MINDORA · Welcome to MINDORA`، والمحتوى من الملف `supabase/email/confirm-signup.html`.

انسخ محتوى كل ملف كما هو، ولا تغيّر `{{ .ConfirmationURL }}`.

## 5. جرّب

سجّل الخروج من الموقع، ثم اطلب رابط الدخول ببريدك من صفحة الملف الشخصي. يجب أن تصل رسالة MINDORA الجديدة خلال دقيقة. إن لم تصل، افحص Spam، ثم **Authentication ← Logs** في Supabase.

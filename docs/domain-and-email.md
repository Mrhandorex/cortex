# نطاق CORTEX وبريده

دليل خطوة بخطوة بعد شراء النطاق من Namecheap. في الأمثلة: `cortex.xxx` يعني نطاقك الحقيقي (مثل `cortexgame.com`).

النتيجة في النهاية:
- الموقع على `https://cortex.xxx`
- رسائل الدخول تصل من `no-reply@cortex.xxx`
- بريد التواصل `contact@cortex.xxx` يُحوَّل إلى بريدك الشخصي

> في Namecheap كل السجلات تُضاف من: **Domain List ← Manage (بجانب النطاق) ← Advanced DNS ← Add New Record**.
> قبل البدء احذف السجلات الافتراضية في **Host Records** (مثل `parkingpage.namecheap.com` و URL Redirect).

---

## 1. ربط النطاق بالموقع (Vercel)

1. Vercel ← مشروع الموقع ← **Settings ← Domains ← Add**: اكتب `cortex.xxx`، ووافق على إضافة `www.cortex.xxx` أيضاً.
2. يعرض Vercel السجلات المطلوبة. أضفها في Namecheap كما هي، وتكون عادة:

   | Type | Host | Value |
   |---|---|---|
   | A Record | `@` | العنوان الذي يعرضه Vercel (غالباً `76.76.21.21`) |
   | CNAME Record | `www` | القيمة التي يعرضها Vercel (مثل `cname.vercel-dns.com`) |

3. انتظر حتى يظهر **Valid Configuration** في Vercel (من دقائق إلى بضع ساعات). شهادة HTTPS تُضاف تلقائياً.

## 2. بريد التواصل `contact@cortex.xxx` (مجاني)

1. Namecheap ← Manage ← **Domain** ← **Redirect Email** ← **Add Forwarder**.
2. Alias: `contact`، و Forward to: بريدك الشخصي.
3. أرسل لي العنوان `contact@cortex.xxx` لأضعه في صفحتي الخصوصية والشروط.

## 3. بريد الإرسال (Resend)

1. أنشئ حساباً في resend.com ← **Domains ← Add Domain** ← `cortex.xxx`.
2. يعرض Resend سجلات DNS (لـ DKIM وSPF، وغالباً على `send` و `resend._domainkey`). أضفها كلها في Namecheap كما هي.
   - في Namecheap اكتب في **Host** الجزء قبل نطاقك فقط (مثلاً `send` وليس `send.cortex.xxx`).
   - سجل **MX** يُضاف من قسم **Mail Settings ← Custom MX** في نفس الصفحة، مع الإبقاء على إعدادات التحويل من الخطوة 2.
3. اضغط **Verify** وانتظر حتى يصبح النطاق **Verified**.
4. **API Keys ← Create API Key** بصلاحية **Sending access**، وانسخ المفتاح.

## 4. ربط البريد بـ Supabase

1. **Authentication ← Emails ← SMTP Settings** ← فعّل **Enable custom SMTP**:
   - Sender email: `no-reply@cortex.xxx`
   - Sender name: `CORTEX`
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: مفتاح API من Resend
2. **Authentication ← Rate Limits**: ارفع **Rate limit for sending emails** (مثلاً 30 في الساعة).
3. **Authentication ← URL Configuration**:
   - Site URL: `https://cortex.xxx`
   - Redirect URLs: أضف `https://cortex.xxx/**` و `https://www.cortex.xxx/**`، وأبقِ رابط Vercel القديم حتى ينتهي الانتقال.
4. **Authentication ← Emails ← Templates**:
   - **Magic Link**: العنوان `رابط الدخول إلى CORTEX · Your CORTEX sign-in link`، والمحتوى من `supabase/email/magic-link.html`.
   - **Confirm signup**: العنوان `مرحباً بك في CORTEX · Welcome to CORTEX`، والمحتوى من `supabase/email/confirm-signup.html`.
   - انسخ كل قالب من رابطه الخام، ولا تغيّر `{{ .ConfirmationURL }}` ولا `{{ .SiteURL }}`.

## 5. جرّب

افتح `https://cortex.xxx`، واطلب رابط الدخول ببريدك من صفحة الملف الشخصي. يجب أن تصل رسالة CORTEX من `no-reply@cortex.xxx` خلال دقيقة. إن لم تصل: افحص Spam، ثم **Authentication ← Logs** في Supabase، و **Emails** في Resend.

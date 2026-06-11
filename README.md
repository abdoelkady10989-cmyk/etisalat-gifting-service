# e& Etisalat – Data Gifting Service

خدمة TypeScript كاملة للتكامل مع **e& Data Gifting API**.
تتيح إرسال باقات بيانات من حسابات اتصالات إلى أي رقم على الشبكة.

---

## هيكل المشروع

```
etisalat-gifting-service/
├── src/
│   ├── index.ts                     نقطة الدخول الموحّدة
│   ├── types/index.ts               جميع الأنواع والـ interfaces
│   ├── lib/
│   │   ├── tokenManager.ts          إدارة التوكن + كاش + تجديد تلقائي
│   │   ├── products.ts              كتالوج الباقات الـ 6
│   │   └── errors.ts                رسائل الخطأ عربي/إنجليزي
│   ├── services/
│   │   └── giftingService.ts        sendGift() الدالة الرئيسية
│   └── utils/
│       └── helpers.ts               correlator، validation، helpers
├── pages/
│   ├── index.tsx                    صفحة فارغة (مطلوبة لـ Next.js)
│   └── api/
│       ├── gift.ts                  POST /api/gift
│       ├── products.ts              GET  /api/products
│       └── validate.ts             POST /api/validate
├── scripts/
│   └── test.mjs                     سكربت الاختبار الكامل
├── docs/
│   └── API_EXAMPLES.md              أمثلة على كل الطلبات والردود
├── .env.example                     نموذج متغيرات البيئة
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
└── vercel.json
```

---

## الإعداد والتشغيل

### المتطلبات
- Node.js 18 أو أحدث
- حساب مفعّل على [apis.etisalat.ae](https://apis.etisalat.ae)
- تطبيق مُنشأ وحالته "موافقة"

### 1. نسخ ملف البيئة

```bash
cp .env.example .env.local
```

### 2. تعبئة البيانات في `.env.local`

```env
ETISALAT_CLIENT_ID=ضع_هنا_مفتاح_الاستهلاك
ETISALAT_CLIENT_SECRET=ضع_هنا_سر_الاستهلاك
ETISALAT_REQUESTED_SYSTEM=PremierSmart
```

### 3. تثبيت المكتبات

```bash
npm install
```

### 4. اختبار الاتصال

```bash
# اختبار التوكن فقط
node scripts/test.mjs

# اختبار كامل مع إرسال باقة حقيقية
GIFT_MSISDN=0501234567 node scripts/test.mjs

# باقة معينة
GIFT_MSISDN=0501234567 GIFT_PRODUCT=RPDATAGIFTING5GBMONTH node scripts/test.mjs
```

### 5. تشغيل الخادم محلياً

```bash
npm run dev
# يعمل على http://localhost:3000
```

---

## متغيرات البيئة

| المتغير | الوصف | من أين؟ |
|---------|-------|---------|
| `ETISALAT_CLIENT_ID` | مفتاح الاستهلاك (Consumer Key) | صفحة تطبيقك على apis.etisalat.ae |
| `ETISALAT_CLIENT_SECRET` | سر الاستهلاك (Consumer Secret) | صفحة تطبيقك على apis.etisalat.ae |
| `ETISALAT_REQUESTED_SYSTEM` | اسم نظامك المسجّل في اتصالات | اسم التطبيق عند التسجيل |

**تحذير:** `ETISALAT_CLIENT_SECRET` للـ Backend فقط – لا يُرسَل أبداً للـ Frontend.

---

## الاستخدام في كودك

```typescript
import { sendGift } from "./src";

const credentials = {
  clientId:        process.env.ETISALAT_CLIENT_ID!,
  clientSecret:    process.env.ETISALAT_CLIENT_SECRET!,
  requestedSystem: process.env.ETISALAT_REQUESTED_SYSTEM!,
};

const result = await sendGift(credentials, {
  msisdn:      "0501234567",
  productCode: "RPDATAGIFTING5GBMONTH",
});

if (result.success) {
  console.log("✅", result.messageAr);
  console.log("Correlation ID:", result.correlationId);
} else {
  console.error("❌", result.messageAr);
  console.error("Code:", result.code, "| HTTP:", result.status);
}
```

---

## API Routes

### POST /api/gift – إرسال باقة

```bash
curl -X POST http://localhost:3000/api/gift \
  -H "Content-Type: application/json" \
  -d '{"msisdn":"0501234567","productCode":"RPDATAGIFTING5GBMONTH"}'
```

رد ناجح:
```json
{
  "success": true,
  "status": 200,
  "code": "SUCCESS",
  "messageAr": "تم إهداء الباقة بنجاح ✅",
  "messageEn": "Data gift sent successfully ✅",
  "correlationId": "1718450123456-a3f9c1b2",
  "timestamp": "2026-06-08T07:50:00.000Z"
}
```

### GET /api/products – قائمة الباقات

```bash
curl http://localhost:3000/api/products
```

### POST /api/validate – اختبار بيانات الاعتماد

```bash
curl -X POST http://localhost:3000/api/validate \
  -H "Content-Type: application/json" \
  -d '{"clientId":"xxx","clientSecret":"yyy"}'
```

---

## الباقات المتاحة

| الكود | الحجم | المدة |
|-------|-------|-------|
| `RPDATAGIFTING1GBWEEK`   | 1 GB  | أسبوع |
| `RPDATAGIFTING2GBWEEK`   | 2 GB  | أسبوع |
| `RPDATAGIFTING1GBMONTH`  | 1 GB  | شهر   |
| `RPDATAGIFTING3GBMONTH`  | 3 GB  | شهر   |
| `RPDATAGIFTING5GBMONTH`  | 5 GB  | شهر   |
| `RPDATAGIFTING10GBMONTH` | 10 GB | شهر   |

---

## معالجة الأخطاء

| HTTP | Code | المعنى | الحل |
|------|------|--------|------|
| 400 | INVALID_MSISDN | رقم الجوال خاطئ | الصيغة: `05xxxxxxxx` |
| 400 | INVALID_PRODUCT_CODE | كود الباقة خاطئ | استخدم الأكواد المعتمدة |
| 401 | InvalidAccessToken | توكن منتهي | تجديد تلقائي |
| 401 | InvalidApiKey | بيانات اعتماد خاطئة | تحقق من CLIENT_ID و SECRET |
| 422 | Unprocessable Entity | الرقم غير مشترك في e& | تحقق من الرقم |
| 500 | INTERNAL | خطأ في خادم اتصالات | أعد المحاولة |
| 503 | UNAVAILABLE | الخدمة متوقفة | أعد المحاولة لاحقاً |
| 504 | TIMEOUT | انتهت المهلة | أعد المحاولة |

---

## النشر على GitHub

```bash
git init
git add .
git commit -m "Initial commit: Etisalat Data Gifting Service"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## النشر على Vercel

### الطريقة الأولى: من واجهة Vercel (أسهل)

1. ارفع المشروع على GitHub أولاً
2. افتح [vercel.com](https://vercel.com) → New Project
3. اختر الـ repository
4. أضف متغيرات البيئة:
   - `ETISALAT_CLIENT_ID`
   - `ETISALAT_CLIENT_SECRET`
   - `ETISALAT_REQUESTED_SYSTEM`
5. اضغط Deploy

### الطريقة الثانية: من Terminal

```bash
npm install -g vercel
vercel

# أضف المتغيرات
vercel env add ETISALAT_CLIENT_ID
vercel env add ETISALAT_CLIENT_SECRET
vercel env add ETISALAT_REQUESTED_SYSTEM

# انشر للـ Production
vercel --prod
```

---

## ملاحظات مهمة

- لا ترفع `.env.local` على GitHub – مُدرج في `.gitignore`
- التوكن يُخزَّن في ذاكرة الخادم – في Vercel Serverless كل function call مستقل
- `x-correlator` يُولَّد تلقائياً لكل طلب ويُرجَع في النتيجة للتتبع

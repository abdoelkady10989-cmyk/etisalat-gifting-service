# أمثلة حقيقية على استدعاء Etisalat Data Gifting API

## المتغيرات المستخدمة في الأمثلة

```
BASE_URL  = https://apis.etisalat.ae:9443
CLIENT_ID     = مفتاح الاستهلاك من صفحة تطبيقك
CLIENT_SECRET = سر الاستهلاك من صفحة تطبيقك
SYSTEM_NAME   = اسم تطبيقك كما سجّلته (مثال: PremierSmart)
```

---

## 1. الحصول على Access Token

### الطلب

```http
POST https://apis.etisalat.ae:9443/etisalat/confidential/oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&scope=apioauth&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET
```

### مثال بـ cURL

```bash
curl -X POST "https://apis.etisalat.ae:9443/etisalat/confidential/oauth2/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&scope=apioauth&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET"
```

### مثال بـ JavaScript (fetch)

```javascript
const response = await fetch(
  "https://apis.etisalat.ae:9443/etisalat/confidential/oauth2/token",
  {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type:    "client_credentials",
      scope:         "apioauth",
      client_id:     process.env.ETISALAT_CLIENT_ID,
      client_secret: process.env.ETISALAT_CLIENT_SECRET,
    }),
  }
);

const token = await response.json();
console.log(token.access_token); // Bearer token
```

### الرد الناجح (200)

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type":   "Bearer",
  "expires_in":   3600,
  "consented_on": "1718450123",
  "created_At":   "2026-06-08T07:50:00Z",
  "expired_At":   "2026-06-08T08:50:00Z"
}
```

### رد خطأ – بيانات اعتماد خاطئة (401)

```json
{
  "fault": {
    "faultstring": "Invalid ApiKey",
    "detail": {
      "errorcode": "oauth.v2.InvalidApiKey"
    }
  }
}
```

---

## 2. إرسال باقة بيانات (Data Gift)

### الطلب

```http
POST https://apis.etisalat.ae:9443/data-gifting/v1/senddata
Content-Type: application/json
Authorization: Bearer YOUR_ACCESS_TOKEN
x-correlator: 1718450123456-a3f9c1b2
x-requestedsystem: PremierSmart

{
  "msisdn":      "0501234567",
  "productCode": "RPDATAGIFTING5GBMONTH"
}
```

### مثال بـ cURL

```bash
curl -X POST "https://apis.etisalat.ae:9443/data-gifting/v1/senddata" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "x-correlator: 1718450123456-a3f9c1b2" \
  -H "x-requestedsystem: PremierSmart" \
  -d '{"msisdn":"0501234567","productCode":"RPDATAGIFTING5GBMONTH"}'
```

### مثال بـ JavaScript – استدعاء كامل مع توكن

```javascript
// الطريقة الصحيحة: استخدم sendGift من الخدمة
import { sendGift } from "./src";

const credentials = {
  clientId:        process.env.ETISALAT_CLIENT_ID,
  clientSecret:    process.env.ETISALAT_CLIENT_SECRET,
  requestedSystem: process.env.ETISALAT_REQUESTED_SYSTEM,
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

### مثال استدعاء HTTP مباشر (بعد الحصول على التوكن يدوياً)

```javascript
const correlationId = `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;

const response = await fetch(
  "https://apis.etisalat.ae:9443/data-gifting/v1/senddata",
  {
    method: "POST",
    headers: {
      "Content-Type":       "application/json",
      "Authorization":      `Bearer ${accessToken}`,
      "x-correlator":       correlationId,
      "x-requestedsystem":  "PremierSmart",
    },
    body: JSON.stringify({
      msisdn:      "0501234567",
      productCode: "RPDATAGIFTING5GBMONTH",
    }),
  }
);
```

---

## 3. ردود النجاح والأخطاء

### ✅ نجاح (200)

```json
{
  "status": 200,
  "code":   "SUCCESS"
}
```

---

### ❌ 400 – رقم جوال خاطئ

```json
{
  "status":  400,
  "code":    "INVALID_ARGUMENT",
  "message": "Invalid or missing 'msisdn' field"
}
```
**السبب:** الرقم لا يبدأ بـ 05 أو طوله غير صحيح.
**الحل:** تأكد أن الصيغة `05xxxxxxxx` (10 أرقام).

---

### ❌ 400 – كود باقة خاطئ

```json
{
  "status":  400,
  "code":    "INVALID_ARGUMENT",
  "message": "Invalid 'productCode' value"
}
```
**السبب:** productCode غير موجود في القائمة المعتمدة.
**الحل:** استخدم أحد هذه الأكواد فقط:

| الكود | الحجم | المدة |
|-------|-------|-------|
| RPDATAGIFTING1GBWEEK   | 1 GB  | أسبوع |
| RPDATAGIFTING2GBWEEK   | 2 GB  | أسبوع |
| RPDATAGIFTING1GBMONTH  | 1 GB  | شهر   |
| RPDATAGIFTING3GBMONTH  | 3 GB  | شهر   |
| RPDATAGIFTING5GBMONTH  | 5 GB  | شهر   |
| RPDATAGIFTING10GBMONTH | 10 GB | شهر   |

---

### ❌ 400 – x-correlator مفقود

```json
{
  "status":  400,
  "code":    "INVALID_ARGUMENT",
  "message": "Missing 'x-correlator' field in Header"
}
```
**الحل:** أضف header باسم `x-correlator` بقيمة فريدة لكل طلب (حتى 50 حرف).

---

### ❌ 400 – x-requestedsystem مفقود

```json
{
  "status":  400,
  "code":    "INVALID_ARGUMENT",
  "message": "Missing 'x-requestedsystem' field in Header"
}
```
**الحل:** أضف header باسم `x-requestedsystem` بنفس اسم نظامك في كل الطلبات.

---

### ❌ 401 – توكن منتهي أو غير صالح

```json
{
  "fault": {
    "faultstring": "Invalid access token",
    "detail": { "errorcode": "oauth.v2.InvalidAccessToken" }
  }
}
```
**الحل:** احصل على توكن جديد. الخدمة تفعل ذلك تلقائياً.

---

### ❌ 422 – الرقم غير مرتبط بحساب اتصالات

```json
{
  "status":  422,
  "code":    "Unprocessable Entity",
  "message": "valid AccountNumber or MSISDN"
}
```
**السبب:** الرقم ليس مشتركاً في شبكة e& أو الخدمة غير مفعّلة لهذا الرقم.
**الحل:** تأكد أن الرقم من شبكة Etisalat UAE وأن خدمة الإهداء مفعّلة.

---

### ❌ 500 – خطأ في خادم اتصالات

```json
{
  "status":  500,
  "code":    "INTERNAL",
  "message": "internal server error"
}
```
**الحل:** أعد المحاولة بعد دقيقة. إذا استمر، تواصل مع دعم اتصالات.

---

### ❌ 503 – الخدمة غير متاحة

```json
{
  "status":  503,
  "code":    "UNAVAILABLE",
  "message": "The backend service is temporarily down. Please try again later."
}
```
**الحل:** أعد المحاولة بعد بضع دقائق.

---

### ❌ 504 – انتهت مهلة الاتصال

```json
{
  "status":  504,
  "code":    "TIMEOUT",
  "message": "Invoke-RTF Activity timed out"
}
```
**الحل:** أعد المحاولة. إذا تكرر، تحقق من حالة شبكة اتصالات.

---

## 4. استدعاء API عبر HTTP Route الخاص بالمشروع

### POST /api/gift

```bash
curl -X POST "http://localhost:3000/api/gift" \
  -H "Content-Type: application/json" \
  -d '{"msisdn":"0501234567","productCode":"RPDATAGIFTING5GBMONTH"}'
```

**الرد الناجح:**
```json
{
  "success":       true,
  "status":        200,
  "code":          "SUCCESS",
  "messageAr":     "تم إهداء الباقة بنجاح ✅",
  "messageEn":     "Data gift sent successfully ✅",
  "correlationId": "1718450123456-a3f9c1b2",
  "timestamp":     "2026-06-08T07:50:23.000Z"
}
```

### GET /api/products – جلب الباقات

```bash
curl "http://localhost:3000/api/products"
```

### POST /api/validate – اختبار بيانات الاعتماد

```bash
curl -X POST "http://localhost:3000/api/validate" \
  -H "Content-Type: application/json" \
  -d '{"clientId":"YOUR_ID","clientSecret":"YOUR_SECRET"}'
```

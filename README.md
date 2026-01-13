# أكاديمية محمد التعليمية - Mohamed Educational Academy

<div align="center">

![Platform](https://img.shields.io/badge/Platform-Web-blue)
![Framework](https://img.shields.io/badge/Framework-React%2019-61DAFB)
![Backend](https://img.shields.io/badge/Backend-tRPC-2596BE)
![Database](https://img.shields.io/badge/Database-MySQL-4479A1)
![Design](https://img.shields.io/badge/Design-Swiss%20Typography-DC143C)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

منصة تعليمية إلكترونية شاملة مصممة بأسلوب **International Typographic Style**

[المميزات](#-المميزات) • [التقنيات](#️-التقنيات-المستخدمة) • [البدء السريع](#-البدء-السريع) • [البنية](#-بنية-المشروع) • [التوثيق](#-التوثيق)

</div>

---

## 📋 نظرة عامة

**أكاديمية محمد التعليمية** هي منصة تعليمية متكاملة توفر تجربة تعليمية احترافية مع:

- 🎓 **نظام مقررات شامل** مع تصنيفات متعددة
- 📚 **دروس تفاعلية** مع محتوى نصي، صور، وفيديوهات
- ✅ **اختبارات ذكية** مع تصحيح تلقائي
- 🏆 **شهادات إلكترونية** معتمدة
- 🤖 **مساعد ذكي** مدعوم بالذكاء الاصطناعي
- 📊 **لوحات تحكم** متقدمة للطلاب والمعلمين
- 🔔 **نظام إشعارات** متكامل
- ☁️ **تخزين سحابي** آمن على S3

---

## ✨ المميزات

### للطلاب

- **تصفح المقررات**: نظام بحث وفلترة متقدم
- **التسجيل في المقررات**: عملية سلسة وسريعة
- **متابعة التقدم**: شريط تقدم لكل مقرر ودرس
- **اختبارات تفاعلية**: أسئلة متعددة الخيارات مع مؤقت
- **شهادات فورية**: الحصول على شهادة عند النجاح
- **مساعد ذكي**: إجابات فورية على الأسئلة
- **إشعارات**: البقاء على اطلاع بالجديد

### للمعلمين والإدارة

- **إدارة المقررات**: إنشاء وتعديل المقررات
- **إدارة الدروس**: رفع محتوى نصي، فيديوهات، وملفات
- **إنشاء اختبارات**: أسئلة متنوعة مع تصحيح تلقائي
- **إصدار شهادات**: تلقائي عند إتمام المقرر
- **إحصائيات**: متابعة أداء الطلاب
- **إشعارات**: التواصل مع الطلاب

### التصميم

تم تطبيق مبادئ **International Typographic Style** (Swiss Design):

- ✅ خلفية بيضاء نقية مع لمسات حمراء جريئة
- ✅ خطوط سان سيريف واضحة (Inter)
- ✅ نظام شبكي منظم وديناميكي
- ✅ تسلسل بصري واضح
- ✅ مساحات بيضاء سخية
- ✅ دقة رياضية في التخطيط

---

## 🛠️ التقنيات المستخدمة

### Frontend

- **React 19** - مكتبة واجهة المستخدم
- **TypeScript** - لغة البرمجة
- **Tailwind CSS 4** - إطار عمل CSS
- **shadcn/ui** - مكونات UI جاهزة
- **Wouter** - التوجيه (Routing)
- **TanStack Query** - إدارة حالة الخادم
- **Streamdown** - عرض Markdown

### Backend

- **Node.js 22** - بيئة التشغيل
- **Express 4** - إطار عمل الخادم
- **tRPC 11** - نظام RPC آمن ومُنَمَّط
- **Drizzle ORM** - ORM لقاعدة البيانات
- **MySQL/TiDB** - قاعدة البيانات
- **Zod** - التحقق من البيانات

### الخدمات

- **Manus OAuth** - نظام المصادقة
- **AWS S3** - التخزين السحابي
- **Manus LLM** - المساعد الذكي
- **Vitest** - اختبارات الوحدة

### الأدوات

- **pnpm** - مدير الحزم
- **Vite** - أداة البناء
- **ESBuild** - المُجَمِّع
- **tsx** - تشغيل TypeScript

---

## 🚀 البدء السريع

### المتطلبات

- Node.js 22+
- pnpm 10+
- MySQL/TiDB database

### التثبيت

```bash
# استنساخ المشروع
git clone <repository-url>
cd mohamed-edu-app

# تثبيت الحزم
pnpm install

# إعداد قاعدة البيانات
pnpm db:push

# إضافة بيانات نموذجية (اختياري)
pnpm tsx seed-data.mjs
```

### التشغيل

```bash
# وضع التطوير
pnpm dev

# بناء للإنتاج
pnpm build

# تشغيل الإنتاج
pnpm start
```

### الاختبارات

```bash
# تشغيل جميع الاختبارات
pnpm test

# فحص الأنواع
pnpm check

# تنسيق الكود
pnpm format
```

---

## 📁 بنية المشروع

```
mohamed-edu-app/
├── client/                 # تطبيق React
│   ├── public/            # ملفات ثابتة
│   ├── src/
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── components/    # مكونات UI
│   │   ├── lib/           # مكتبات مساعدة
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom hooks
│   │   ├── App.tsx        # المسارات الرئيسية
│   │   ├── main.tsx       # نقطة الدخول
│   │   └── index.css      # الأنماط العامة
│   └── index.html         # HTML الرئيسي
├── server/                # خادم Express + tRPC
│   ├── _core/             # نظام الإطار
│   ├── db.ts              # دوال قاعدة البيانات
│   ├── routers.ts         # tRPC procedures
│   └── *.test.ts          # ملفات الاختبار
├── drizzle/               # Schema وmigrationsقاعدة البيانات
│   └── schema.ts          # تعريف الجداول
├── storage/               # مساعدات S3
├── shared/                # أنواع وثوابت مشتركة
├── seed-data.mjs          # بيانات نموذجية
├── todo.md                # قائمة المهام
├── USER_GUIDE.md          # دليل المستخدم
└── README.md              # هذا الملف
```

---

## 🔧 الإعدادات

### متغيرات البيئة

يتم حقن المتغيرات التالية تلقائياً من منصة Manus:

```env
# قاعدة البيانات
DATABASE_URL=mysql://...

# المصادقة
JWT_SECRET=...
OAUTH_SERVER_URL=...
VITE_OAUTH_PORTAL_URL=...
VITE_APP_ID=...

# المالك
OWNER_OPEN_ID=...
OWNER_NAME=...

# خدمات Manus
BUILT_IN_FORGE_API_URL=...
BUILT_IN_FORGE_API_KEY=...
VITE_FRONTEND_FORGE_API_KEY=...
VITE_FRONTEND_FORGE_API_URL=...

# التحليلات
VITE_ANALYTICS_ENDPOINT=...
VITE_ANALYTICS_WEBSITE_ID=...

# التطبيق
VITE_APP_TITLE=أكاديمية محمد التعليمية
VITE_APP_LOGO=...
```

---

## 📚 التوثيق

### دليل المستخدم

راجع [USER_GUIDE.md](./USER_GUIDE.md) لدليل شامل للمستخدمين (طلاب ومعلمين).

### دليل المطور

#### إضافة مقرر جديد

```typescript
// في server/routers.ts
const course = await db.insert(courses).values({
  title: "عنوان المقرر",
  slug: "course-slug",
  description: "وصف المقرر",
  categoryId: 1,
  instructorId: ctx.user.id,
  level: "beginner",
  duration: 480,
  price: 0,
  isPublished: true,
});
```

#### إضافة درس

```typescript
const lesson = await db.insert(lessons).values({
  courseId: 1,
  title: "عنوان الدرس",
  slug: "lesson-slug",
  content: "محتوى الدرس بصيغة Markdown",
  orderIndex: 1,
  duration: 30,
  videoUrl: "https://...",  // اختياري
  fileUrl: "https://...",   // اختياري
  isPublished: true,
});
```

#### رفع ملف إلى S3

```typescript
import { storagePut } from "./storage";

const { url } = await storagePut(
  `courses/${courseId}/video.mp4`,
  fileBuffer,
  "video/mp4"
);
```

#### استخدام المساعد الذكي

```typescript
import { invokeLLM } from "./_core/llm";

const response = await invokeLLM({
  messages: [
    { role: "system", content: "أنت مساعد تعليمي" },
    { role: "user", content: "اشرح لي المتغيرات" },
  ],
});
```

---

## 🧪 الاختبارات

تم كتابة اختبارات شاملة باستخدام Vitest:

```bash
# تشغيل الاختبارات
pnpm test

# النتيجة
✓ server/auth.logout.test.ts (1)
✓ server/courses.test.ts (6)
  ✓ courses router (3)
  ✓ categories router (1)
  ✓ enrollments router (2)

Test Files  2 passed (2)
     Tests  7 passed (7)
```

### كتابة اختبار جديد

```typescript
import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

describe("feature router", () => {
  it("should work correctly", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.feature.action();
    
    expect(result).toBeDefined();
  });
});
```

---

## 🎨 التصميم

### نظام الألوان

```css
/* الألوان الأساسية */
--background: 0 0% 100%;        /* أبيض */
--foreground: 0 0% 0%;          /* أسود */
--primary: 0 84% 60%;           /* أحمر */
--primary-foreground: 0 0% 100%; /* أبيض */

/* الألوان الثانوية */
--secondary: 0 0% 96%;          /* رمادي فاتح */
--muted: 0 0% 96%;
--accent: 0 84% 60%;

/* الحدود */
--border: 0 0% 0%;              /* أسود */
--radius: 0rem;                 /* بدون تدوير */
```

### الخطوط

```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

### المكونات

جميع المكونات من shadcn/ui مع تخصيصات للتصميم السويسري:
- حدود سوداء بسُمك 2px
- بدون تدوير للزوايا
- مساحات واضحة ومنظمة

---

## 🔐 الأمان

- ✅ المصادقة عبر Manus OAuth
- ✅ جلسات آمنة مع JWT
- ✅ التحقق من البيانات مع Zod
- ✅ حماية CSRF
- ✅ تشفير الاتصالات (HTTPS)
- ✅ صلاحيات مبنية على الأدوار
- ✅ تخزين آمن على S3

---

## 📊 الأداء

- ⚡ بناء سريع مع Vite
- ⚡ تحميل كسول للمكونات
- ⚡ تحسين الصور
- ⚡ ذاكرة تخزين مؤقت للبيانات
- ⚡ SSR جاهز

---

## 🌐 المتصفحات المدعومة

- ✅ Chrome/Edge (آخر إصدارين)
- ✅ Firefox (آخر إصدارين)
- ✅ Safari (آخر إصدارين)
- ✅ متصفحات الجوال

---

## 📝 الترخيص

هذا المشروع مرخص تحت رخصة MIT.

---

## 👥 الفريق

- **المطور**: Manus AI Agent
- **التصميم**: International Typographic Style
- **المنصة**: Manus Platform

---

## 🙏 شكر وتقدير

- **React Team** - مكتبة React الرائعة
- **tRPC Team** - نظام RPC المذهل
- **shadcn** - مكونات UI الجميلة
- **Tailwind Labs** - إطار عمل CSS القوي
- **Manus Platform** - البنية التحتية والخدمات

---

## 📞 الدعم

للدعم الفني أو الاستفسارات:
- 📧 البريد الإلكتروني: support@example.com
- 💬 المساعد الذكي: متاح داخل المنصة
- 📖 التوثيق: [USER_GUIDE.md](./USER_GUIDE.md)

---

<div align="center">

**صُنع بـ ❤️ باستخدام React و tRPC**

[⬆ العودة للأعلى](#أكاديمية-محمد-التعليمية---mohamed-educational-academy)

</div>
تم
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./drizzle/schema.js";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

console.log("🌱 Starting seed...");

// Categories
const categoriesData = [
  { name: "Programming", nameAr: "البرمجة", slug: "programming", icon: "💻", description: "تعلم لغات البرمجة وتطوير التطبيقات" },
  { name: "Mathematics", nameAr: "الرياضيات", slug: "mathematics", icon: "📐", description: "دروس في الرياضيات والإحصاء" },
  { name: "Languages", nameAr: "اللغات", slug: "languages", icon: "🌍", description: "تعلم اللغات الأجنبية" },
  { name: "Sciences", nameAr: "العلوم", slug: "sciences", icon: "🔬", description: "علوم الفيزياء والكيمياء والأحياء" },
];

for (const cat of categoriesData) {
  await db.insert(schema.categories).values(cat);
}
console.log("✅ Categories seeded");

// Get category IDs
const cats = await db.select().from(schema.categories);
const programmingCat = cats.find(c => c.slug === "programming");
const mathCat = cats.find(c => c.slug === "mathematics");

// Courses
const coursesData = [
  {
    title: "مقدمة في البرمجة بلغة Python",
    slug: "intro-to-python",
    description: "تعلم أساسيات البرمجة باستخدام لغة Python من الصفر. مناسب للمبتدئين تماماً.",
    categoryId: programmingCat.id,
    instructorId: 1,
    level: "beginner",
    duration: 480,
    price: 0,
    isPublished: true,
  },
  {
    title: "تطوير تطبيقات الويب بـ React",
    slug: "react-web-development",
    description: "تعلم كيفية بناء تطبيقات ويب تفاعلية حديثة باستخدام React و TypeScript",
    categoryId: programmingCat.id,
    instructorId: 1,
    level: "intermediate",
    duration: 720,
    price: 0,
    isPublished: true,
  },
  {
    title: "أساسيات الجبر الخطي",
    slug: "linear-algebra-basics",
    description: "فهم المفاهيم الأساسية للجبر الخطي والمصفوفات والمتجهات",
    categoryId: mathCat.id,
    instructorId: 1,
    level: "beginner",
    duration: 360,
    price: 0,
    isPublished: true,
  },
];

for (const course of coursesData) {
  await db.insert(schema.courses).values(course);
}
console.log("✅ Courses seeded");

// Get course IDs
const courses = await db.select().from(schema.courses);
const pythonCourse = courses.find(c => c.slug === "intro-to-python");
const reactCourse = courses.find(c => c.slug === "react-web-development");

// Lessons for Python course
const pythonLessons = [
  {
    courseId: pythonCourse.id,
    title: "ما هي البرمجة؟",
    slug: "what-is-programming",
    content: "في هذا الدرس سنتعرف على مفهوم البرمجة وأهميتها في العصر الحديث...",
    orderIndex: 1,
    duration: 30,
    isPublished: true,
  },
  {
    courseId: pythonCourse.id,
    title: "تثبيت Python وإعداد البيئة",
    slug: "python-installation",
    content: "سنتعلم كيفية تثبيت Python على أنظمة التشغيل المختلفة...",
    orderIndex: 2,
    duration: 45,
    isPublished: true,
  },
  {
    courseId: pythonCourse.id,
    title: "المتغيرات وأنواع البيانات",
    slug: "variables-data-types",
    content: "سنتعرف على المتغيرات وأنواع البيانات الأساسية في Python...",
    orderIndex: 3,
    duration: 60,
    isPublished: true,
  },
];

for (const lesson of pythonLessons) {
  await db.insert(schema.lessons).values(lesson);
}

// Lessons for React course
const reactLessons = [
  {
    courseId: reactCourse.id,
    title: "مقدمة إلى React",
    slug: "intro-to-react",
    content: "تعرف على مكتبة React وأهميتها في تطوير الويب الحديث...",
    orderIndex: 1,
    duration: 40,
    isPublished: true,
  },
  {
    courseId: reactCourse.id,
    title: "Components و Props",
    slug: "components-props",
    content: "فهم المكونات والخصائص في React...",
    orderIndex: 2,
    duration: 55,
    isPublished: true,
  },
];

for (const lesson of reactLessons) {
  await db.insert(schema.lessons).values(lesson);
}
console.log("✅ Lessons seeded");

// Quiz for Python course
await db.insert(schema.quizzes).values({
  courseId: pythonCourse.id,
  title: "اختبار أساسيات Python",
  description: "اختبر معرفتك بأساسيات لغة Python",
  passingScore: 70,
  isPublished: true,
});

const quizzes = await db.select().from(schema.quizzes);
const pythonQuiz = quizzes[0];

// Questions
const questions = [
  {
    quizId: pythonQuiz.id,
    questionText: "ما هي لغة البرمجة Python؟",
    questionType: "multiple_choice",
    options: JSON.stringify(["لغة برمجة عالية المستوى", "نظام تشغيل", "قاعدة بيانات", "متصفح ويب"]),
    correctAnswer: "لغة برمجة عالية المستوى",
    points: 1,
    orderIndex: 1,
  },
  {
    quizId: pythonQuiz.id,
    questionText: "هل Python لغة مفسرة؟",
    questionType: "true_false",
    options: JSON.stringify(["صحيح", "خطأ"]),
    correctAnswer: "صحيح",
    points: 1,
    orderIndex: 2,
  },
];

for (const question of questions) {
  await db.insert(schema.questions).values(question);
}
console.log("✅ Quiz and questions seeded");

console.log("🎉 Seed completed successfully!");
await connection.end();

import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  categories, Category, InsertCategory,
  courses, Course, InsertCourse,
  lessons, Lesson, InsertLesson,
  enrollments, Enrollment, InsertEnrollment,
  lessonProgress, LessonProgress, InsertLessonProgress,
  quizzes, Quiz, InsertQuiz,
  questions, Question, InsertQuestion,
  quizAttempts, QuizAttempt, InsertQuizAttempt,
  certificates, Certificate, InsertCertificate,
  notifications, Notification, InsertNotification,
  chatHistory, ChatHistory, InsertChatHistory
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Management ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Categories ============
export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories);
}

export async function createCategory(category: InsertCategory): Promise<Category> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(categories).values(category);
  const [newCategory] = await db.select().from(categories).where(eq(categories.id, Number((result as any).insertId)));
  return newCategory!;
}

// ============ Courses ============
export async function getAllCourses(): Promise<Course[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(courses).where(eq(courses.isPublished, true)).orderBy(desc(courses.createdAt));
}

export async function getCoursesByCategory(categoryId: number): Promise<Course[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(courses)
    .where(and(eq(courses.categoryId, categoryId), eq(courses.isPublished, true)))
    .orderBy(desc(courses.createdAt));
}

export async function getCourseBySlug(slug: string): Promise<Course | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  return result[0];
}

export async function getCourseById(id: number): Promise<Course | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  return result[0];
}

export async function createCourse(course: InsertCourse): Promise<Course> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(courses).values(course);
  const [newCourse] = await db.select().from(courses).where(eq(courses.id, Number((result as any).insertId)));
  return newCourse!;
}

export async function updateCourse(id: number, updates: Partial<InsertCourse>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(courses).set(updates).where(eq(courses.id, id));
}

// ============ Lessons ============
export async function getLessonsByCourse(courseId: number): Promise<Lesson[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lessons)
    .where(and(eq(lessons.courseId, courseId), eq(lessons.isPublished, true)))
    .orderBy(lessons.orderIndex);
}

export async function getLessonBySlug(courseId: number, slug: string): Promise<Lesson | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(lessons)
    .where(and(eq(lessons.courseId, courseId), eq(lessons.slug, slug)))
    .limit(1);
  return result[0];
}

export async function createLesson(lesson: InsertLesson): Promise<Lesson> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(lessons).values(lesson);
  const [newLesson] = await db.select().from(lessons).where(eq(lessons.id, Number((result as any).insertId)));
  return newLesson!;
}

export async function updateLesson(id: number, updates: Partial<InsertLesson>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(lessons).set(updates).where(eq(lessons.id, id));
}

// ============ Enrollments ============
export async function enrollUserInCourse(userId: number, courseId: number): Promise<Enrollment> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already enrolled
  const existing = await db.select().from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
    .limit(1);
  
  if (existing.length > 0) {
    return existing[0]!;
  }
  
  const result = await db.insert(enrollments).values({ userId, courseId });
  const [enrollment] = await db.select().from(enrollments).where(eq(enrollments.id, Number((result as any).insertId)));
  return enrollment!;
}

export async function getUserEnrollments(userId: number): Promise<Enrollment[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(enrollments).where(eq(enrollments.userId, userId));
}

export async function isUserEnrolled(userId: number, courseId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
    .limit(1);
  return result.length > 0;
}

export async function updateEnrollmentProgress(userId: number, courseId: number, progress: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(enrollments)
    .set({ progress, completedAt: progress >= 100 ? new Date() : null })
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
}

// ============ Lesson Progress ============
export async function markLessonComplete(userId: number, lessonId: number, courseId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(lessonProgress)
    .where(and(
      eq(lessonProgress.userId, userId),
      eq(lessonProgress.lessonId, lessonId)
    ))
    .limit(1);
  
  if (existing.length === 0) {
    await db.insert(lessonProgress).values({
      userId,
      lessonId,
      courseId,
      isCompleted: true,
      completedAt: new Date()
    });
  } else {
    await db.update(lessonProgress)
      .set({ isCompleted: true, completedAt: new Date() })
      .where(and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      ));
  }
}

export async function getUserLessonProgress(userId: number, courseId: number): Promise<LessonProgress[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.courseId, courseId)));
}

// ============ Quizzes ============
export async function getQuizzesByCourse(courseId: number): Promise<Quiz[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(quizzes)
    .where(and(eq(quizzes.courseId, courseId), eq(quizzes.isPublished, true)));
}

export async function getQuizById(id: number): Promise<Quiz | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(quizzes).where(eq(quizzes.id, id)).limit(1);
  return result[0];
}

export async function createQuiz(quiz: InsertQuiz): Promise<Quiz> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(quizzes).values(quiz);
  const [newQuiz] = await db.select().from(quizzes).where(eq(quizzes.id, Number((result as any).insertId)));
  return newQuiz!;
}

// ============ Questions ============
export async function getQuestionsByQuiz(quizId: number): Promise<Question[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(questions)
    .where(eq(questions.quizId, quizId))
    .orderBy(questions.orderIndex);
}

export async function createQuestion(question: InsertQuestion): Promise<Question> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(questions).values(question);
  const [newQuestion] = await db.select().from(questions).where(eq(questions.id, Number((result as any).insertId)));
  return newQuestion!;
}

// ============ Quiz Attempts ============
export async function createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(quizAttempts).values(attempt);
  const [newAttempt] = await db.select().from(quizAttempts).where(eq(quizAttempts.id, Number((result as any).insertId)));
  return newAttempt!;
}

export async function getUserQuizAttempts(userId: number, quizId: number): Promise<QuizAttempt[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(quizAttempts)
    .where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.quizId, quizId)))
    .orderBy(desc(quizAttempts.startedAt));
}

// ============ Certificates ============
export async function createCertificate(certificate: InsertCertificate): Promise<Certificate> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(certificates).values(certificate);
  const [newCertificate] = await db.select().from(certificates).where(eq(certificates.id, Number((result as any).insertId)));
  return newCertificate!;
}

export async function getUserCertificates(userId: number): Promise<Certificate[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(certificates)
    .where(eq(certificates.userId, userId))
    .orderBy(desc(certificates.issuedAt));
}

export async function getCertificateByCourse(userId: number, courseId: number): Promise<Certificate | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(certificates)
    .where(and(eq(certificates.userId, userId), eq(certificates.courseId, courseId)))
    .limit(1);
  return result[0];
}

// ============ Notifications ============
export async function createNotification(notification: InsertNotification): Promise<Notification> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(notifications).values(notification);
  const [newNotification] = await db.select().from(notifications).where(eq(notifications.id, Number((result as any).insertId)));
  return newNotification!;
}

export async function getUserNotifications(userId: number): Promise<Notification[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}

// ============ Chat History ============
export async function saveChatMessage(chat: InsertChatHistory): Promise<ChatHistory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(chatHistory).values(chat);
  const [newChat] = await db.select().from(chatHistory).where(eq(chatHistory.id, Number((result as any).insertId)));
  return newChat!;
}

export async function getUserChatHistory(userId: number, limit: number = 50): Promise<ChatHistory[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(chatHistory)
    .where(eq(chatHistory.userId, userId))
    .orderBy(desc(chatHistory.createdAt))
    .limit(limit);
}

// ============ Statistics ============
export async function getCourseStats(courseId: number) {
  const db = await getDb();
  if (!db) return { totalEnrollments: 0, completedCount: 0, averageProgress: 0 };
  
  const stats = await db.select({
    totalEnrollments: sql<number>`count(*)`,
    completedCount: sql<number>`sum(case when ${enrollments.completedAt} is not null then 1 else 0 end)`,
    averageProgress: sql<number>`avg(${enrollments.progress})`
  })
  .from(enrollments)
  .where(eq(enrollments.courseId, courseId));
  
  return stats[0] || { totalEnrollments: 0, completedCount: 0, averageProgress: 0 };
}

export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalEnrollments: 0, completedCourses: 0, totalCertificates: 0 };
  
  const enrollmentStats = await db.select({
    totalEnrollments: sql<number>`count(*)`,
    completedCourses: sql<number>`sum(case when ${enrollments.completedAt} is not null then 1 else 0 end)`
  })
  .from(enrollments)
  .where(eq(enrollments.userId, userId));
  
  const certStats = await db.select({
    totalCertificates: sql<number>`count(*)`
  })
  .from(certificates)
  .where(eq(certificates.userId, userId));
  
  return {
    totalEnrollments: enrollmentStats[0]?.totalEnrollments || 0,
    completedCourses: enrollmentStats[0]?.completedCourses || 0,
    totalCertificates: certStats[0]?.totalCertificates || 0
  };
}

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required');
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        nameAr: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        icon: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCategory(input);
      }),
  }),

  // Courses
  courses: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCourses();
    }),
    
    byCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCoursesByCategory(input.categoryId);
      }),
    
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCourseBySlug(input.slug);
      }),
    
    create: adminProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        categoryId: z.number(),
        instructorId: z.number(),
        coverImage: z.string().optional(),
        level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
        duration: z.number().optional(),
        price: z.number().default(0),
        isPublished: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        return await db.createCourse(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        updates: z.object({
          title: z.string().optional(),
          description: z.string().optional(),
          coverImage: z.string().optional(),
          level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
          duration: z.number().optional(),
          price: z.number().optional(),
          isPublished: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await db.updateCourse(input.id, input.updates);
        return { success: true };
      }),
    
    stats: publicProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCourseStats(input.courseId);
      }),
  }),

  // Lessons
  lessons: router({
    byCourse: publicProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => {
        return await db.getLessonsByCourse(input.courseId);
      }),
    
    bySlug: publicProcedure
      .input(z.object({ courseId: z.number(), slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getLessonBySlug(input.courseId, input.slug);
      }),
    
    create: adminProcedure
      .input(z.object({
        courseId: z.number(),
        title: z.string(),
        slug: z.string(),
        content: z.string().optional(),
        videoUrl: z.string().optional(),
        fileUrl: z.string().optional(),
        fileKey: z.string().optional(),
        duration: z.number().optional(),
        orderIndex: z.number(),
        isPublished: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        return await db.createLesson(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        updates: z.object({
          title: z.string().optional(),
          content: z.string().optional(),
          videoUrl: z.string().optional(),
          fileUrl: z.string().optional(),
          fileKey: z.string().optional(),
          duration: z.number().optional(),
          orderIndex: z.number().optional(),
          isPublished: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await db.updateLesson(input.id, input.updates);
        return { success: true };
      }),
  }),

  // Enrollments
  enrollments: router({
    enroll: protectedProcedure
      .input(z.object({ courseId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.enrollUserInCourse(ctx.user.id, input.courseId);
      }),
    
    myEnrollments: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserEnrollments(ctx.user.id);
    }),
    
    checkEnrollment: protectedProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.isUserEnrolled(ctx.user.id, input.courseId);
      }),
  }),

  // Lesson Progress
  progress: router({
    markComplete: protectedProcedure
      .input(z.object({ lessonId: z.number(), courseId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.markLessonComplete(ctx.user.id, input.lessonId, input.courseId);
        
        // Calculate and update course progress
        const allLessons = await db.getLessonsByCourse(input.courseId);
        const completedLessons = await db.getUserLessonProgress(ctx.user.id, input.courseId);
        const progress = (completedLessons.filter(p => p.isCompleted).length / allLessons.length) * 100;
        
        await db.updateEnrollmentProgress(ctx.user.id, input.courseId, progress);
        
        // If course completed, create certificate
        if (progress >= 100) {
          const existingCert = await db.getCertificateByCourse(ctx.user.id, input.courseId);
          if (!existingCert) {
            const certificateNumber = `CERT-${nanoid(10).toUpperCase()}`;
            await db.createCertificate({
              userId: ctx.user.id,
              courseId: input.courseId,
              certificateNumber,
            });
            
            // Notify user
            await db.createNotification({
              userId: ctx.user.id,
              title: 'تهانينا! لقد أتممت المقرر',
              message: 'لقد حصلت على شهادة إتمام المقرر',
              type: 'certificate',
              relatedId: input.courseId,
            });
          }
        }
        
        return { success: true, progress };
      }),
    
    getProgress: protectedProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserLessonProgress(ctx.user.id, input.courseId);
      }),
  }),

  // Quizzes
  quizzes: router({
    byCourse: publicProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => {
        return await db.getQuizzesByCourse(input.courseId);
      }),
    
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const quiz = await db.getQuizById(input.id);
        if (!quiz) throw new Error('Quiz not found');
        const questions = await db.getQuestionsByQuiz(input.id);
        return { quiz, questions };
      }),
    
    create: adminProcedure
      .input(z.object({
        courseId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        passingScore: z.number().default(70),
        timeLimit: z.number().optional(),
        isPublished: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        return await db.createQuiz(input as any);
      }),
    
    submit: protectedProcedure
      .input(z.object({
        quizId: z.number(),
        courseId: z.number(),
        answers: z.record(z.string(), z.string()),
      }))
      .mutation(async ({ ctx, input }) => {
        const questions = await db.getQuestionsByQuiz(input.quizId);
        const quiz = await db.getQuizById(input.quizId);
        if (!quiz) throw new Error('Quiz not found');
        
        let totalPoints = 0;
        let earnedPoints = 0;
        
        questions.forEach(q => {
          totalPoints += q.points;
          if (input.answers[q.id.toString()] === q.correctAnswer) {
            earnedPoints += q.points;
          }
        });
        
        const score = (earnedPoints / totalPoints) * 100;
        const isPassed = score >= quiz.passingScore;
        
        const attempt = await db.createQuizAttempt({
          userId: ctx.user.id,
          quizId: input.quizId,
          courseId: input.courseId,
          score,
          answers: JSON.stringify(input.answers),
          isPassed,
          completedAt: new Date(),
        });
        
        return { attempt, score, isPassed };
      }),
    
    myAttempts: protectedProcedure
      .input(z.object({ quizId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserQuizAttempts(ctx.user.id, input.quizId);
      }),
  }),

  // Questions
  questions: router({
    create: adminProcedure
      .input(z.object({
        quizId: z.number(),
        questionText: z.string(),
        questionType: z.enum(["multiple_choice", "true_false"]).default("multiple_choice"),
        options: z.array(z.string()),
        correctAnswer: z.string(),
        points: z.number().default(1),
        orderIndex: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { options, ...rest } = input;
        return await db.createQuestion({
          ...rest,
          options: JSON.stringify(options),
        });
      }),
  }),

  // Certificates
  certificates: router({
    myCertificates: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserCertificates(ctx.user.id);
    }),
    
    byCourse: protectedProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getCertificateByCourse(ctx.user.id, input.courseId);
      }),
  }),

  // Notifications
  notifications: router({
    myNotifications: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserNotifications(ctx.user.id);
    }),
    
    markRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),
  }),

  // AI Assistant
  assistant: router({
    chat: protectedProcedure
      .input(z.object({
        message: z.string(),
        courseId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const systemPrompt = `أنت مساعد تعليمي ذكي في أكاديمية محمد التعليمية. مهمتك مساعدة الطلاب في:
- الإجابة على أسئلتهم التعليمية
- شرح المفاهيم الصعبة بطريقة مبسطة
- تقديم توصيات مخصصة للدروس
- تشجيع الطلاب ودعمهم في رحلتهم التعليمية

أجب دائماً باللغة العربية بأسلوب ودود ومشجع.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: input.message },
          ],
        });

        const messageContent = response.choices[0]?.message?.content;
        const assistantMessage = typeof messageContent === 'string' ? messageContent : "عذراً، لم أتمكن من معالجة طلبك.";

        // Save to chat history
        await db.saveChatMessage({
          userId: ctx.user.id,
          message: input.message,
          response: assistantMessage,
          courseId: input.courseId,
        });

        return { response: assistantMessage };
      }),
    
    history: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserChatHistory(ctx.user.id, 50);
    }),
  }),

  // User Stats
  stats: router({
    myStats: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserStats(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;

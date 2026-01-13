import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(user?: AuthenticatedUser): TrpcContext {
  const ctx: TrpcContext = {
    user: user || null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
  return ctx;
}

describe("courses router", () => {
  it("should list all published courses", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const courses = await caller.courses.list();

    expect(courses).toBeDefined();
    expect(Array.isArray(courses)).toBe(true);
    
    // Check that all returned courses are published
    courses.forEach(course => {
      expect(course.isPublished).toBe(true);
    });
  });

  it("should get course by slug", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const courses = await caller.courses.list();
    if (courses.length === 0) {
      // Skip test if no courses exist
      return;
    }

    const firstCourse = courses[0];
    const course = await caller.courses.bySlug({ slug: firstCourse.slug });

    expect(course).toBeDefined();
    expect(course?.slug).toBe(firstCourse.slug);
    expect(course?.title).toBe(firstCourse.title);
  });

  it("should return null for non-existent course slug", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const course = await caller.courses.bySlug({ slug: "non-existent-course-slug" });

    expect(course).toBeUndefined();
  });
});

describe("categories router", () => {
  it("should list all categories", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const categories = await caller.categories.list();

    expect(categories).toBeDefined();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);
  });
});

describe("enrollments router", () => {
  const testUser: AuthenticatedUser = {
    id: 999,
    openId: "test-user-enrollments",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  it("should check enrollment status for authenticated user", async () => {
    const ctx = createTestContext(testUser);
    const caller = appRouter.createCaller(ctx);

    const courses = await caller.courses.list();
    if (courses.length === 0) {
      return;
    }

    const isEnrolled = await caller.enrollments.checkEnrollment({
      courseId: courses[0].id,
    });

    expect(typeof isEnrolled).toBe("boolean");
  });

  it("should get user enrollments", async () => {
    const ctx = createTestContext(testUser);
    const caller = appRouter.createCaller(ctx);

    const enrollments = await caller.enrollments.myEnrollments();

    expect(enrollments).toBeDefined();
    expect(Array.isArray(enrollments)).toBe(true);
  });
});

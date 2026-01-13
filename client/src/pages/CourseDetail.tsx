import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Clock, Award, CheckCircle2, Circle, PlayCircle, FileText, Lock } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: course, isLoading } = trpc.courses.bySlug.useQuery({ slug: slug! });
  const { data: lessons } = trpc.lessons.byCourse.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id }
  );
  const { data: quizzes } = trpc.quizzes.byCourse.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id }
  );
  const { data: isEnrolled } = trpc.enrollments.checkEnrollment.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id && isAuthenticated }
  );
  const { data: progress } = trpc.progress.getProgress.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id && isAuthenticated && isEnrolled }
  );

  const enrollMutation = trpc.enrollments.enroll.useMutation({
    onSuccess: () => {
      toast.success("تم التسجيل في المقرر بنجاح!");
      utils.enrollments.checkEnrollment.invalidate();
    },
    onError: (error) => {
      toast.error("حدث خطأ أثناء التسجيل: " + error.message);
    },
  });

  const handleEnroll = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    if (course) {
      enrollMutation.mutate({ courseId: course.id });
    }
  };

  const completedLessonsCount = progress?.filter(p => p.isCompleted).length || 0;
  const totalLessons = lessons?.length || 0;
  const progressPercentage = totalLessons > 0 ? (completedLessonsCount / totalLessons) * 100 : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">المقرر غير موجود</h2>
          <Link href="/courses">
            <Button>العودة للمقررات</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 bg-primary flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">أكاديمية محمد</h1>
            </Link>
            
            <nav className="flex items-center gap-6">
              <Link href="/" className="text-sm font-medium hover:text-primary">الرئيسية</Link>
              <Link href="/courses" className="text-sm font-medium hover:text-primary">المقررات</Link>
              {isAuthenticated && (
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary">لوحة التحكم</Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Course Hero */}
      <section className="border-b-2 border-foreground py-16 bg-secondary">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-3 py-1 bg-primary text-primary-foreground">
                    {course.level === 'beginner' ? 'مبتدئ' : course.level === 'intermediate' ? 'متوسط' : 'متقدم'}
                  </span>
                  {course.duration && (
                    <span className="text-sm font-medium flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.duration} دقيقة
                    </span>
                  )}
                </div>

                <h2 className="text-4xl md:text-5xl font-black leading-tight">
                  {course.title}
                </h2>

                <p className="text-lg text-muted-foreground leading-relaxed">
                  {course.description}
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  {isEnrolled ? (
                    <Link href={`/courses/${course.slug}/lessons`}>
                      <Button size="lg" className="text-lg font-bold h-14 px-8">
                        <PlayCircle className="ml-2 h-5 w-5" />
                        متابعة التعلم
                      </Button>
                    </Link>
                  ) : (
                    <Button 
                      size="lg" 
                      onClick={handleEnroll}
                      disabled={enrollMutation.isPending}
                      className="text-lg font-bold h-14 px-8"
                    >
                      {enrollMutation.isPending ? 'جاري التسجيل...' : 'سجل في المقرر'}
                    </Button>
                  )}
                </div>

                {isEnrolled && (
                  <Card className="p-6 border-2 border-foreground bg-background">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">تقدمك في المقرر</span>
                        <span className="text-sm font-bold">{Math.round(progressPercentage)}%</span>
                      </div>
                      <Progress value={progressPercentage} className="h-3" />
                      <p className="text-xs text-muted-foreground">
                        {completedLessonsCount} من {totalLessons} درس مكتمل
                      </p>
                    </div>
                  </Card>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              {course.coverImage && (
                <Card className="border-2 border-foreground overflow-hidden">
                  <img 
                    src={course.coverImage} 
                    alt={course.title}
                    className="w-full aspect-video object-cover"
                  />
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="py-16">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Lessons */}
              <div>
                <div className="mb-6">
                  <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-bold mb-3">
                    محتوى المقرر
                  </div>
                  <h3 className="text-3xl font-black">الدروس</h3>
                </div>

                {lessons && lessons.length > 0 ? (
                  <div className="space-y-3">
                    {lessons.map((lesson, index) => {
                      const isCompleted = progress?.find(p => p.lessonId === lesson.id)?.isCompleted;
                      const canAccess = isEnrolled;

                      return (
                        <Card 
                          key={lesson.id}
                          className={`border-2 border-foreground p-4 ${canAccess ? 'hover:shadow-md transition-shadow cursor-pointer' : 'opacity-60'}`}
                          onClick={() => canAccess && navigate(`/courses/${course.slug}/lessons/${lesson.slug}`)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0">
                              {isCompleted ? (
                                <CheckCircle2 className="w-6 h-6 text-primary" />
                              ) : canAccess ? (
                                <Circle className="w-6 h-6" />
                              ) : (
                                <Lock className="w-6 h-6 text-muted-foreground" />
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-muted-foreground">
                                  الدرس {index + 1}
                                </span>
                                {lesson.duration && (
                                  <span className="text-xs flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {lesson.duration} دقيقة
                                  </span>
                                )}
                              </div>
                              <h4 className="font-bold text-lg">{lesson.title}</h4>
                            </div>

                            {lesson.videoUrl && (
                              <PlayCircle className="w-5 h-5 text-primary flex-shrink-0" />
                            )}
                            {lesson.fileUrl && (
                              <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="p-8 border-2 border-foreground text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">لا توجد دروس متاحة حالياً</p>
                  </Card>
                )}
              </div>

              {/* Quizzes */}
              {quizzes && quizzes.length > 0 && (
                <div>
                  <div className="mb-6">
                    <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-bold mb-3">
                      التقييمات
                    </div>
                    <h3 className="text-3xl font-black">الاختبارات</h3>
                  </div>

                  <div className="space-y-3">
                    {quizzes.map((quiz) => (
                      <Card 
                        key={quiz.id}
                        className={`border-2 border-foreground p-4 ${isEnrolled ? 'hover:shadow-md transition-shadow cursor-pointer' : 'opacity-60'}`}
                        onClick={() => isEnrolled && navigate(`/quizzes/${quiz.id}`)}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0">
                            {isEnrolled ? (
                              <Award className="w-6 h-6 text-primary" />
                            ) : (
                              <Lock className="w-6 h-6 text-muted-foreground" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-bold text-lg mb-1">{quiz.title}</h4>
                            {quiz.description && (
                              <p className="text-sm text-muted-foreground">{quiz.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-xs">
                              <span>درجة النجاح: {quiz.passingScore}%</span>
                              {quiz.timeLimit && <span>المدة: {quiz.timeLimit} دقيقة</span>}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="p-6 border-2 border-foreground">
                <h4 className="text-xl font-bold mb-4">معلومات المقرر</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">عدد الدروس</span>
                    <span className="font-bold">{totalLessons}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">عدد الاختبارات</span>
                    <span className="font-bold">{quizzes?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">المستوى</span>
                    <span className="font-bold">
                      {course.level === 'beginner' ? 'مبتدئ' : course.level === 'intermediate' ? 'متوسط' : 'متقدم'}
                    </span>
                  </div>
                  {course.duration && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">المدة الإجمالية</span>
                      <span className="font-bold">{course.duration} دقيقة</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-4 border-t-2 border-foreground">
                    <span className="text-sm text-muted-foreground">السعر</span>
                    <span className="text-2xl font-black text-primary">
                      {course.price === 0 ? 'مجاني' : `${course.price} ر.س`}
                    </span>
                  </div>
                </div>
              </Card>

              {!isEnrolled && (
                <Card className="p-6 border-2 border-primary bg-primary/5">
                  <h4 className="text-lg font-bold mb-3">ابدأ التعلم الآن</h4>
                  <p className="text-sm mb-4">
                    سجل في هذا المقرر للوصول إلى جميع الدروس والاختبارات والحصول على شهادة عند الإتمام
                  </p>
                  <Button 
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending}
                    className="w-full font-bold"
                  >
                    {enrollMutation.isPending ? 'جاري التسجيل...' : 'سجل الآن'}
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { 
  BookOpen, CheckCircle2, ChevronLeft, ChevronRight, 
  FileText, PlayCircle, Download, ArrowLeft 
} from "lucide-react";
import { useParams, useLocation, Link } from "wouter";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function LessonView() {
  const { courseSlug, lessonSlug } = useParams<{ courseSlug: string; lessonSlug: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: course } = trpc.courses.bySlug.useQuery({ slug: courseSlug! });
  const { data: lesson, isLoading } = trpc.lessons.bySlug.useQuery(
    { courseId: course?.id!, slug: lessonSlug! },
    { enabled: !!course?.id }
  );
  const { data: allLessons } = trpc.lessons.byCourse.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id }
  );
  const { data: progress } = trpc.progress.getProgress.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id && isAuthenticated }
  );
  const { data: isEnrolled } = trpc.enrollments.checkEnrollment.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id && isAuthenticated }
  );

  const markCompleteMutation = trpc.progress.markComplete.useMutation({
    onSuccess: (data) => {
      toast.success("تم تحديد الدرس كمكتمل!");
      utils.progress.getProgress.invalidate();
      
      if (data.progress >= 100) {
        toast.success("🎉 تهانينا! لقد أتممت المقرر بنجاح!");
      }
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  const handleMarkComplete = () => {
    if (lesson && course) {
      markCompleteMutation.mutate({
        lessonId: lesson.id,
        courseId: course.id,
      });
    }
  };

  // Find current lesson index and navigation
  const currentIndex = allLessons?.findIndex(l => l.id === lesson?.id) ?? -1;
  const prevLesson = currentIndex > 0 ? allLessons?.[currentIndex - 1] : null;
  const nextLesson = currentIndex < (allLessons?.length ?? 0) - 1 ? allLessons?.[currentIndex + 1] : null;

  const isCompleted = progress?.find(p => p.lessonId === lesson?.id)?.isCompleted;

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

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">الدرس غير موجود</h2>
          <Link href={`/courses/${courseSlug}`}>
            <Button>العودة للمقرر</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!isEnrolled && isAuthenticated !== undefined) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 border-2 border-foreground max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">يجب التسجيل في المقرر</h2>
          <p className="text-muted-foreground mb-6">
            يجب عليك التسجيل في المقرر أولاً للوصول إلى الدروس
          </p>
          <Link href={`/courses/${courseSlug}`}>
            <Button className="w-full font-bold">العودة للمقرر</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href={`/courses/${courseSlug}`}>
                <Button variant="ghost" size="sm" className="font-medium">
                  <ArrowLeft className="ml-2 h-4 w-4" />
                  العودة للمقرر
                </Button>
              </Link>
              <div className="h-8 w-px bg-border" />
              <h1 className="text-lg font-bold truncate max-w-md">{course.title}</h1>
            </div>

            {!isCompleted && (
              <Button 
                onClick={handleMarkComplete}
                disabled={markCompleteMutation.isPending}
                className="font-bold"
              >
                <CheckCircle2 className="ml-2 h-4 w-4" />
                {markCompleteMutation.isPending ? 'جاري الحفظ...' : 'تحديد كمكتمل'}
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Lesson Header */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                {isCompleted && (
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-sm font-bold">مكتمل</span>
                  </div>
                )}
                <span className="text-sm text-muted-foreground">
                  الدرس {currentIndex + 1} من {allLessons?.length}
                </span>
              </div>
              <h2 className="text-4xl font-black mb-4">{lesson.title}</h2>
              {lesson.duration && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <PlayCircle className="h-4 w-4" />
                  <span className="text-sm">{lesson.duration} دقيقة</span>
                </div>
              )}
            </div>

            {/* Video Player */}
            {lesson.videoUrl && (
              <Card className="border-2 border-foreground overflow-hidden">
                <div className="aspect-video bg-secondary flex items-center justify-center">
                  <video 
                    controls 
                    className="w-full h-full"
                    src={lesson.videoUrl}
                  >
                    متصفحك لا يدعم عرض الفيديو
                  </video>
                </div>
              </Card>
            )}

            {/* Lesson Content */}
            <Card className="p-8 border-2 border-foreground">
              <div className="prose prose-lg max-w-none">
                {lesson.content ? (
                  <Streamdown>{lesson.content}</Streamdown>
                ) : (
                  <p className="text-muted-foreground">لا يوجد محتوى نصي لهذا الدرس</p>
                )}
              </div>
            </Card>

            {/* Attached Files */}
            {lesson.fileUrl && (
              <Card className="p-6 border-2 border-foreground">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-primary" />
                    <div>
                      <h4 className="font-bold">ملف مرفق</h4>
                      <p className="text-sm text-muted-foreground">ملف تعليمي للدرس</p>
                    </div>
                  </div>
                  <a href={lesson.fileUrl} download target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="font-bold border-2">
                      <Download className="ml-2 h-4 w-4" />
                      تحميل
                    </Button>
                  </a>
                </div>
              </Card>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-6 border-t-2 border-foreground">
              {prevLesson ? (
                <Link href={`/courses/${courseSlug}/lessons/${prevLesson.slug}`}>
                  <Button variant="outline" className="font-bold border-2">
                    <ChevronRight className="ml-2 h-4 w-4" />
                    الدرس السابق
                  </Button>
                </Link>
              ) : (
                <div />
              )}

              {nextLesson ? (
                <Link href={`/courses/${courseSlug}/lessons/${nextLesson.slug}`}>
                  <Button className="font-bold">
                    الدرس التالي
                    <ChevronLeft className="mr-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Link href={`/courses/${courseSlug}`}>
                  <Button className="font-bold">
                    العودة للمقرر
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Sidebar - Lessons List */}
          <div className="lg:col-span-1">
            <Card className="border-2 border-foreground sticky top-24">
              <div className="p-4 border-b-2 border-foreground bg-secondary">
                <h3 className="font-bold text-lg">محتوى المقرر</h3>
              </div>
              <div className="p-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                {allLessons?.map((l, index) => {
                  const lessonCompleted = progress?.find(p => p.lessonId === l.id)?.isCompleted;
                  const isCurrent = l.id === lesson.id;

                  return (
                    <Link 
                      key={l.id} 
                      href={`/courses/${courseSlug}/lessons/${l.slug}`}
                    >
                      <div
                        className={`p-3 rounded cursor-pointer transition-colors ${
                          isCurrent 
                            ? 'bg-primary text-primary-foreground' 
                            : 'hover:bg-secondary'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-shrink-0 mt-1">
                            {lessonCompleted ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <span className="text-xs font-bold">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-2">{l.title}</p>
                            {l.duration && (
                              <p className="text-xs opacity-70 mt-1">{l.duration} دقيقة</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { 
  BookOpen, Award, TrendingUp, Clock, 
  GraduationCap, Bell, MessageSquare, ArrowRight 
} from "lucide-react";
import { Link, Redirect } from "wouter";

export default function StudentDashboard() {
  const { user, isAuthenticated, loading } = useAuth();

  const { data: stats } = trpc.stats.myStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: enrollments } = trpc.enrollments.myEnrollments.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: certificates } = trpc.certificates.myCertificates.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: notifications } = trpc.notifications.myNotifications.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: allCourses } = trpc.courses.list.useQuery();

  // Get course details for enrollments
  const enrolledCourses = allCourses?.filter(course => 
    enrollments?.some(e => e.courseId === course.id)
  ) || [];

  const enrolledCoursesWithProgress = enrolledCourses.map(course => {
    const enrollment = enrollments?.find(e => e.courseId === course.id);
    return { ...course, progress: enrollment?.progress || 0 };
  });

  const unreadNotifications = notifications?.filter(n => !n.isRead).length || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to={getLoginUrl()} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 bg-primary flex items-center justify-center">
                <GraduationCap className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">أكاديمية محمد</h1>
            </Link>
            
            <nav className="flex items-center gap-6">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                الرئيسية
              </Link>
              <Link href="/courses" className="text-sm font-medium hover:text-primary transition-colors">
                المقررات
              </Link>
              <Link href="/dashboard" className="text-sm font-medium text-primary">
                لوحة التحكم
              </Link>
              {user?.role === 'admin' && (
                <Link href="/admin" className="text-sm font-medium hover:text-primary transition-colors">
                  الإدارة
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <section className="border-b-2 border-foreground py-12 bg-secondary">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-black mb-2">مرحباً، {user?.name || 'الطالب'}!</h2>
              <p className="text-lg text-muted-foreground">استمر في رحلتك التعليمية</p>
            </div>
            {unreadNotifications > 0 && (
              <div className="flex items-center gap-3 px-6 py-3 bg-primary text-primary-foreground rounded">
                <Bell className="h-5 w-5" />
                <span className="font-bold">{unreadNotifications} إشعار جديد</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="border-b-2 border-foreground py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 border-2 border-foreground">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 flex items-center justify-center rounded">
                  <BookOpen className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <div className="text-3xl font-black">{stats?.totalEnrollments || 0}</div>
                  <div className="text-sm text-muted-foreground">مقرر مسجل</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-2 border-foreground">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 flex items-center justify-center rounded">
                  <TrendingUp className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <div className="text-3xl font-black">{stats?.completedCourses || 0}</div>
                  <div className="text-sm text-muted-foreground">مقرر مكتمل</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-2 border-foreground">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 flex items-center justify-center rounded">
                  <Award className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <div className="text-3xl font-black">{stats?.totalCertificates || 0}</div>
                  <div className="text-sm text-muted-foreground">شهادة</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          <Tabs defaultValue="courses" className="space-y-8">
            <TabsList className="border-2 border-foreground">
              <TabsTrigger value="courses" className="font-bold">مقرراتي</TabsTrigger>
              <TabsTrigger value="certificates" className="font-bold">الشهادات</TabsTrigger>
              <TabsTrigger value="notifications" className="font-bold">
                الإشعارات
                {unreadNotifications > 0 && (
                  <span className="mr-2 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                    {unreadNotifications}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            {/* My Courses */}
            <TabsContent value="courses" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-3xl font-black">مقرراتي</h3>
                <Link href="/courses">
                  <Button variant="outline" className="font-bold border-2">
                    تصفح المقررات
                    <ArrowRight className="mr-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {enrolledCoursesWithProgress.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrolledCoursesWithProgress.map((course) => (
                    <Link key={course.id} href={`/courses/${course.slug}`}>
                      <Card className="border-2 border-foreground overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group h-full flex flex-col">
                        {course.coverImage ? (
                          <div className="aspect-video bg-secondary border-b-2 border-foreground overflow-hidden">
                            <img 
                              src={course.coverImage} 
                              alt={course.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                        ) : (
                          <div className="aspect-video bg-secondary border-b-2 border-foreground flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-muted-foreground" />
                          </div>
                        )}
                        
                        <div className="p-6 space-y-4 flex-1 flex flex-col">
                          <h4 className="text-xl font-bold line-clamp-2">{course.title}</h4>
                          
                          <div className="flex-1" />

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">التقدم</span>
                              <span className="font-bold">{Math.round(course.progress)}%</span>
                            </div>
                            <Progress value={course.progress} className="h-2" />
                          </div>

                          <Button className="w-full font-bold">
                            متابعة التعلم
                            <ArrowRight className="mr-2 h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="p-12 border-2 border-foreground text-center">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-2xl font-bold mb-2">لم تسجل في أي مقرر بعد</h4>
                  <p className="text-muted-foreground mb-6">
                    ابدأ رحلتك التعليمية بالتسجيل في مقرر جديد
                  </p>
                  <Link href="/courses">
                    <Button size="lg" className="font-bold">
                      تصفح المقررات
                      <ArrowRight className="mr-2 h-5 w-5" />
                    </Button>
                  </Link>
                </Card>
              )}
            </TabsContent>

            {/* Certificates */}
            <TabsContent value="certificates" className="space-y-6">
              <h3 className="text-3xl font-black">شهاداتي</h3>

              {certificates && certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {certificates.map((cert) => {
                    const course = allCourses?.find(c => c.id === cert.courseId);
                    return (
                      <Card key={cert.id} className="p-6 border-2 border-foreground">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 bg-primary flex items-center justify-center rounded flex-shrink-0">
                            <Award className="w-8 h-8 text-primary-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-bold mb-1">{course?.title}</h4>
                            <p className="text-sm text-muted-foreground mb-2">
                              رقم الشهادة: {cert.certificateNumber}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              تاريخ الإصدار: {new Date(cert.issuedAt).toLocaleDateString('ar-EG')}
                            </p>
                            {cert.certificateUrl && (
                              <a href={cert.certificateUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" className="mt-4 font-bold">
                                  عرض الشهادة
                                </Button>
                              </a>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="p-12 border-2 border-foreground text-center">
                  <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-2xl font-bold mb-2">لا توجد شهادات بعد</h4>
                  <p className="text-muted-foreground">
                    أكمل مقرراتك للحصول على شهادات معتمدة
                  </p>
                </Card>
              )}
            </TabsContent>

            {/* Notifications */}
            <TabsContent value="notifications" className="space-y-6">
              <h3 className="text-3xl font-black">الإشعارات</h3>

              {notifications && notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <Card 
                      key={notification.id}
                      className={`p-4 border-2 border-foreground ${
                        !notification.isRead ? 'bg-primary/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 flex items-center justify-center rounded flex-shrink-0 ${
                          !notification.isRead ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                        }`}>
                          <Bell className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold mb-1">{notification.title}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(notification.createdAt).toLocaleString('ar-EG')}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 border-2 border-foreground text-center">
                  <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-2xl font-bold mb-2">لا توجد إشعارات</h4>
                  <p className="text-muted-foreground">
                    ستظهر هنا الإشعارات الجديدة
                  </p>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* AI Assistant CTA */}
      <section className="border-t-2 border-foreground py-12 bg-secondary">
        <div className="container">
          <Card className="p-8 border-2 border-primary bg-primary/5">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-16 h-16 bg-primary flex items-center justify-center rounded flex-shrink-0">
                <MessageSquare className="w-8 h-8 text-primary-foreground" />
              </div>
              <div className="flex-1 text-center md:text-right">
                <h3 className="text-2xl font-bold mb-2">هل تحتاج مساعدة؟</h3>
                <p className="text-muted-foreground">
                  تحدث مع المساعد الذكي للحصول على إجابات فورية لأسئلتك
                </p>
              </div>
              <Link href="/assistant">
                <Button size="lg" className="font-bold">
                  تحدث مع المساعد
                  <MessageSquare className="mr-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}

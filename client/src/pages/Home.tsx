import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, GraduationCap, Users, Award, ArrowRight, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: courses } = trpc.courses.list.useQuery();
  const { data: stats } = trpc.stats.myStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const featuredCourses = courses?.slice(0, 6) || [];
  const totalStudents = 1250; // Mock data
  const totalCourses = courses?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header Navigation */}
      <header className="border-b-2 border-foreground">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary flex items-center justify-center">
                <GraduationCap className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">أكاديمية محمد</h1>
            </div>
            
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                الرئيسية
              </Link>
              <Link href="/courses" className="text-sm font-medium hover:text-primary transition-colors">
                المقررات
              </Link>
              {isAuthenticated && (
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                  لوحة التحكم
                </Link>
              )}
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button variant="default" className="font-medium">
                    {user?.name || 'حسابي'}
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button variant="default" className="font-medium">
                    تسجيل الدخول
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Asymmetric Swiss Layout */}
      <section className="swiss-section border-b-2 border-foreground">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left: Text Content */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="space-y-6">
                <div className="inline-block">
                  <div className="bg-primary text-primary-foreground px-4 py-2 text-sm font-bold tracking-wide">
                    منصة تعليمية متكاملة
                  </div>
                </div>
                
                <h2 className="text-6xl md:text-7xl font-black leading-none tracking-tighter">
                  تعلّم بلا حدود
                </h2>
                
                <div className="w-24 h-1 bg-foreground" />
                
                <p className="text-xl md:text-2xl leading-relaxed max-w-2xl">
                  انضم إلى آلاف الطلاب في رحلة تعليمية شاملة مع مقررات احترافية، 
                  دروس تفاعلية، واختبارات متقدمة. ابدأ التعلم اليوم واحصل على شهادات معتمدة.
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  <Link href="/courses">
                    <Button size="lg" className="text-lg font-bold h-14 px-8">
                      استكشف المقررات
                      <ArrowRight className="mr-2 h-5 w-5" />
                    </Button>
                  </Link>
                  {!isAuthenticated && (
                    <a href={getLoginUrl()}>
                      <Button size="lg" variant="outline" className="text-lg font-bold h-14 px-8 bg-transparent">
                        ابدأ مجاناً
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Stats Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <Card className="p-6 border-2 border-foreground bg-secondary">
                <div className="space-y-2">
                  <BookOpen className="w-10 h-10" />
                  <div className="text-4xl font-black">{totalCourses}</div>
                  <div className="text-sm font-medium">مقرر تعليمي</div>
                </div>
              </Card>
              
              <Card className="p-6 border-2 border-foreground bg-primary text-primary-foreground">
                <div className="space-y-2">
                  <Users className="w-10 h-10" />
                  <div className="text-4xl font-black">{totalStudents}+</div>
                  <div className="text-sm font-medium">طالب نشط</div>
                </div>
              </Card>
              
              <Card className="p-6 border-2 border-foreground bg-primary text-primary-foreground">
                <div className="space-y-2">
                  <Award className="w-10 h-10" />
                  <div className="text-4xl font-black">500+</div>
                  <div className="text-sm font-medium">شهادة صادرة</div>
                </div>
              </Card>
              
              <Card className="p-6 border-2 border-foreground bg-secondary">
                <div className="space-y-2">
                  <TrendingUp className="w-10 h-10" />
                  <div className="text-4xl font-black">95%</div>
                  <div className="text-sm font-medium">رضا الطلاب</div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories && categories.length > 0 && (
        <section className="swiss-section border-b-2 border-foreground">
          <div className="container">
            <div className="mb-12">
              <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-bold mb-4">
                التصنيفات
              </div>
              <h3 className="text-4xl md:text-5xl font-black">اختر مجالك</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((category) => (
                <Link key={category.id} href={`/courses?category=${category.id}`}>
                  <Card className="p-6 border-2 border-foreground hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer group">
                    <div className="space-y-3">
                      <div className="text-3xl">{category.icon || '📚'}</div>
                      <h4 className="text-lg font-bold">{category.nameAr}</h4>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Courses */}
      {featuredCourses.length > 0 && (
        <section className="swiss-section border-b-2 border-foreground">
          <div className="container">
            <div className="flex items-end justify-between mb-12">
              <div>
                <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-bold mb-4">
                  المقررات المميزة
                </div>
                <h3 className="text-4xl md:text-5xl font-black">ابدأ التعلم الآن</h3>
              </div>
              <Link href="/courses">
                <Button variant="outline" className="bg-transparent border-2 font-bold">
                  عرض الكل
                  <ArrowRight className="mr-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <Link key={course.id} href={`/courses/${course.slug}`}>
                  <Card className="border-2 border-foreground overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                    {course.coverImage && (
                      <div className="aspect-video bg-secondary border-b-2 border-foreground overflow-hidden">
                        <img 
                          src={course.coverImage} 
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                    )}
                    <div className="p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-1 bg-primary text-primary-foreground">
                          {course.level === 'beginner' ? 'مبتدئ' : course.level === 'intermediate' ? 'متوسط' : 'متقدم'}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold line-clamp-2">{course.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                      <div className="flex items-center justify-between pt-2 border-t-2 border-foreground">
                        <span className="text-sm font-medium">
                          {course.duration ? `${course.duration} دقيقة` : 'مدة مرنة'}
                        </span>
                        <Button variant="ghost" size="sm" className="font-bold group-hover:text-primary">
                          ابدأ الآن
                          <ArrowRight className="mr-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* User Stats (if logged in) */}
      {isAuthenticated && stats && (
        <section className="swiss-section border-b-2 border-foreground bg-secondary">
          <div className="container">
            <div className="mb-8">
              <h3 className="text-3xl font-black">إحصائياتك</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 border-2 border-foreground bg-background">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">المقررات المسجلة</div>
                  <div className="text-4xl font-black">{stats.totalEnrollments}</div>
                </div>
              </Card>
              <Card className="p-6 border-2 border-foreground bg-background">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">المقررات المكتملة</div>
                  <div className="text-4xl font-black">{stats.completedCourses}</div>
                </div>
              </Card>
              <Card className="p-6 border-2 border-foreground bg-background">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">الشهادات المكتسبة</div>
                  <div className="text-4xl font-black">{stats.totalCertificates}</div>
                </div>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 bg-foreground text-background">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-xl font-bold mb-4">أكاديمية محمد التعليمية</h4>
              <p className="text-sm opacity-80">
                منصة تعليمية متكاملة توفر مقررات احترافية في مختلف المجالات
              </p>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/courses" className="opacity-80 hover:opacity-100">المقررات</Link></li>
                <li><Link href="/dashboard" className="opacity-80 hover:opacity-100">لوحة التحكم</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">تواصل معنا</h4>
              <p className="text-sm opacity-80">info@mohamed-academy.com</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-background/20 text-center text-sm opacity-60">
            © 2026 أكاديمية محمد التعليمية. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { BookOpen, Clock, ArrowRight, Search, Filter } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function Courses() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: allCourses } = trpc.courses.list.useQuery();

  // Filter courses
  const filteredCourses = allCourses?.filter(course => {
    const matchesSearch = !searchQuery || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || course.categoryId === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 bg-primary flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">أكاديمية محمد</h1>
            </Link>
            
            <nav className="flex items-center gap-6">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                الرئيسية
              </Link>
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                لوحة التحكم
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Page Header */}
      <section className="border-b-2 border-foreground py-16 bg-secondary">
        <div className="container">
          <div className="max-w-3xl">
            <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-bold mb-4">
              المقررات التعليمية
            </div>
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              اكتشف مقرراتنا
            </h2>
            <p className="text-xl text-muted-foreground">
              اختر من بين مجموعة واسعة من المقررات التعليمية المصممة بعناية لتطوير مهاراتك
            </p>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="border-b-2 border-foreground py-8 bg-background sticky top-20 z-40">
        <div className="container">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="ابحث عن مقرر..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 h-12 border-2 border-foreground"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                onClick={() => setSelectedCategory(null)}
                className="font-bold border-2 whitespace-nowrap"
              >
                <Filter className="ml-2 h-4 w-4" />
                الكل
              </Button>
              {categories?.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.id)}
                  className="font-bold border-2 whitespace-nowrap bg-transparent"
                >
                  {category.icon} {category.nameAr}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="py-16">
        <div className="container">
          {filteredCourses && filteredCourses.length > 0 ? (
            <>
              <div className="mb-8">
                <p className="text-lg font-medium">
                  عرض <span className="font-bold text-primary">{filteredCourses.length}</span> مقرر
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => (
                  <Link key={course.id} href={`/courses/${course.slug}`}>
                    <Card className="border-2 border-foreground overflow-hidden hover:shadow-xl transition-all cursor-pointer group h-full flex flex-col">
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
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-1 bg-primary text-primary-foreground">
                            {course.level === 'beginner' ? 'مبتدئ' : course.level === 'intermediate' ? 'متوسط' : 'متقدم'}
                          </span>
                          {course.duration && (
                            <span className="text-xs font-medium flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {course.duration} دقيقة
                            </span>
                          )}
                        </div>
                        
                        <h3 className="text-xl font-bold line-clamp-2 group-hover:text-primary transition-colors">
                          {course.title}
                        </h3>
                        
                        <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                          {course.description}
                        </p>

                        <div className="pt-4 border-t-2 border-foreground flex items-center justify-between">
                          <span className="text-lg font-black">
                            {course.price === 0 ? 'مجاني' : `${course.price} ر.س`}
                          </span>
                          <Button variant="ghost" size="sm" className="font-bold group-hover:text-primary">
                            التفاصيل
                            <ArrowRight className="mr-2 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-2xl font-bold mb-2">لا توجد مقررات</h3>
              <p className="text-muted-foreground">
                {searchQuery || selectedCategory 
                  ? 'لم نجد مقررات تطابق بحثك. جرب معايير بحث أخرى.'
                  : 'لا توجد مقررات متاحة حالياً.'}
              </p>
              {(searchQuery || selectedCategory) && (
                <Button 
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                  }}
                  className="mt-4 font-bold"
                >
                  إعادة تعيين الفلاتر
                </Button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

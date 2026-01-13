import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Award, CheckCircle2, XCircle, Clock, ArrowLeft, Trophy } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";

export default function QuizView() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; isPassed: boolean } | null>(null);

  const { data: quizData, isLoading } = trpc.quizzes.byId.useQuery(
    { id: parseInt(id!) },
    { enabled: !!id }
  );
  const { data: attempts } = trpc.quizzes.myAttempts.useQuery(
    { quizId: parseInt(id!) },
    { enabled: !!id && isAuthenticated }
  );

  const submitMutation = trpc.quizzes.submit.useMutation({
    onSuccess: (data) => {
      setResult({ score: data.score, isPassed: data.isPassed });
      setIsSubmitted(true);
      if (data.isPassed) {
        toast.success("🎉 تهانينا! لقد نجحت في الاختبار!");
      } else {
        toast.error("للأسف، لم تحقق درجة النجاح. حاول مرة أخرى!");
      }
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  const quiz = quizData?.quiz;
  const questions = quizData?.questions || [];

  // Timer
  useEffect(() => {
    if (quiz?.timeLimit && timeRemaining === null && !isSubmitted) {
      setTimeRemaining(quiz.timeLimit * 60); // Convert to seconds
    }
  }, [quiz, timeRemaining, isSubmitted]);

  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0 && !isSubmitted) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeRemaining, isSubmitted]);

  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId.toString()]: answer,
    }));
  };

  const handleSubmit = () => {
    if (!quiz) return;

    // Check if all questions are answered
    const unanswered = questions.filter(q => !answers[q.id.toString()]);
    if (unanswered.length > 0) {
      toast.error(`يرجى الإجابة على جميع الأسئلة (${unanswered.length} سؤال متبقي)`);
      return;
    }

    submitMutation.mutate({
      quizId: quiz.id,
      courseId: quiz.courseId,
      answers,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const progressPercentage = (answeredCount / questions.length) * 100;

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

  if (!quiz || !questions.length) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">الاختبار غير موجود</h2>
          <Link href="/courses">
            <Button>العودة للمقررات</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Results View
  if (isSubmitted && result) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b-2 border-foreground bg-background">
          <div className="container">
            <div className="flex items-center justify-between h-20">
              <Link href={`/courses/${quiz.courseId}`}>
                <Button variant="ghost" className="font-medium">
                  <ArrowLeft className="ml-2 h-4 w-4" />
                  العودة للمقرر
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="container py-16">
          <div className="max-w-2xl mx-auto">
            <Card className="p-12 border-2 border-foreground text-center">
              {result.isPassed ? (
                <Trophy className="w-24 h-24 mx-auto mb-6 text-primary" />
              ) : (
                <XCircle className="w-24 h-24 mx-auto mb-6 text-destructive" />
              )}

              <h2 className="text-4xl font-black mb-4">
                {result.isPassed ? 'تهانينا! نجحت في الاختبار' : 'للأسف، لم تنجح'}
              </h2>

              <div className="mb-8">
                <div className="text-6xl font-black mb-2 text-primary">
                  {Math.round(result.score)}%
                </div>
                <p className="text-muted-foreground">
                  درجة النجاح: {quiz.passingScore}%
                </p>
              </div>

              <div className="space-y-4">
                <p className="text-lg">
                  {result.isPassed 
                    ? 'أحسنت! لقد أظهرت فهماً ممتازاً للمادة.'
                    : 'لا تقلق، يمكنك المحاولة مرة أخرى بعد مراجعة الدروس.'}
                </p>

                <div className="flex gap-4 justify-center pt-4">
                  <Link href={`/courses/${quiz.courseId}`}>
                    <Button size="lg" className="font-bold">
                      العودة للمقرر
                    </Button>
                  </Link>
                  {!result.isPassed && (
                    <Button 
                      size="lg" 
                      variant="outline" 
                      onClick={() => {
                        setIsSubmitted(false);
                        setResult(null);
                        setAnswers({});
                        setCurrentQuestion(0);
                        if (quiz.timeLimit) {
                          setTimeRemaining(quiz.timeLimit * 60);
                        }
                      }}
                      className="font-bold border-2"
                    >
                      إعادة المحاولة
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Previous Attempts */}
            {attempts && attempts.length > 0 && (
              <Card className="mt-8 p-6 border-2 border-foreground">
                <h3 className="text-xl font-bold mb-4">محاولاتك السابقة</h3>
                <div className="space-y-3">
                  {attempts.map((attempt, index) => (
                    <div 
                      key={attempt.id}
                      className="flex items-center justify-between p-3 bg-secondary rounded"
                    >
                      <div className="flex items-center gap-3">
                        {attempt.isPassed ? (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        ) : (
                          <XCircle className="h-5 w-5 text-destructive" />
                        )}
                        <span className="font-medium">المحاولة {attempts.length - index}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">
                          {new Date(attempt.startedAt).toLocaleDateString('ar-EG')}
                        </span>
                        <span className="font-bold text-lg">
                          {Math.round(attempt.score)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Quiz View
  const currentQ = questions[currentQuestion];
  const options = currentQ ? JSON.parse(currentQ.options) : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Award className="h-6 w-6 text-primary" />
              <h1 className="text-lg font-bold">{quiz.title}</h1>
            </div>

            <div className="flex items-center gap-6">
              {timeRemaining !== null && (
                <div className="flex items-center gap-2 text-lg font-bold">
                  <Clock className="h-5 w-5" />
                  <span className={timeRemaining < 60 ? 'text-destructive' : ''}>
                    {formatTime(timeRemaining)}
                  </span>
                </div>
              )}
              <div className="text-sm font-medium">
                {answeredCount} / {questions.length} سؤال
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="border-b-2 border-foreground">
        <div className="container py-4">
          <Progress value={progressPercentage} className="h-2" />
        </div>
      </div>

      {/* Quiz Content */}
      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 border-2 border-foreground">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-primary">
                  السؤال {currentQuestion + 1} من {questions.length}
                </span>
                <span className="text-sm text-muted-foreground">
                  {currentQ.points} نقطة
                </span>
              </div>
              <h3 className="text-2xl font-bold">{currentQ.questionText}</h3>
            </div>

            <RadioGroup
              value={answers[currentQ.id.toString()] || ""}
              onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
            >
              <div className="space-y-3">
                {options.map((option: string, index: number) => (
                  <div 
                    key={index}
                    className="flex items-center space-x-2 space-x-reverse p-4 border-2 border-foreground rounded hover:bg-secondary transition-colors cursor-pointer"
                    onClick={() => handleAnswerChange(currentQ.id, option)}
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="flex-1 cursor-pointer text-lg"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
              className="font-bold border-2"
            >
              السؤال السابق
            </Button>

            {currentQuestion === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={submitMutation.isPending || answeredCount < questions.length}
                size="lg"
                className="font-bold"
              >
                {submitMutation.isPending ? 'جاري الإرسال...' : 'إنهاء الاختبار'}
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
                className="font-bold"
              >
                السؤال التالي
              </Button>
            )}
          </div>

          {/* Question Navigator */}
          <Card className="mt-8 p-6 border-2 border-foreground">
            <h4 className="font-bold mb-4">الأسئلة</h4>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {questions.map((q, index) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestion(index)}
                  className={`
                    h-12 w-12 rounded font-bold border-2 border-foreground transition-colors
                    ${index === currentQuestion ? 'bg-primary text-primary-foreground' : ''}
                    ${answers[q.id.toString()] && index !== currentQuestion ? 'bg-secondary' : ''}
                    ${!answers[q.id.toString()] && index !== currentQuestion ? 'bg-background hover:bg-secondary' : ''}
                  `}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

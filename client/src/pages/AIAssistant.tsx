import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { MessageSquare, Send, Bot, User, Sparkles, ArrowLeft } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function AIAssistant() {
  const { user, isAuthenticated, loading } = useAuth();
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: history } = trpc.assistant.history.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const chatMutation = trpc.assistant.chat.useMutation({
    onSuccess: (data) => {
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSend = () => {
    if (!message.trim() || chatMutation.isPending) return;

    const userMessage = message.trim();
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setMessage("");

    chatMutation.mutate({ message: userMessage });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "كيف يمكنني تحسين مهاراتي في البرمجة؟",
    "ما هي أفضل طريقة لتعلم لغة جديدة؟",
    "اشرح لي مفهوم المتغيرات في البرمجة",
    "كيف أستعد للاختبارات بشكل فعال؟",
  ];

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
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b-2 border-foreground bg-background">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="font-medium">
                  <ArrowLeft className="ml-2 h-4 w-4" />
                  العودة
                </Button>
              </Link>
              <div className="h-8 w-px bg-border" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary flex items-center justify-center rounded">
                  <Bot className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-bold">المساعد الذكي</h1>
                  <p className="text-xs text-muted-foreground">مدعوم بالذكاء الاصطناعي</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              <span>متصل</span>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 container py-8 flex flex-col">
        <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto mb-6 space-y-4">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-20 h-20 bg-primary/10 flex items-center justify-center rounded-full mb-6">
                  <MessageSquare className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-3xl font-black mb-3">مرحباً بك في المساعد الذكي!</h2>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                  أنا هنا لمساعدتك في رحلتك التعليمية. يمكنني الإجابة على أسئلتك، 
                  شرح المفاهيم الصعبة، وتقديم توصيات مخصصة.
                </p>

                <div className="w-full max-w-2xl">
                  <p className="text-sm font-bold mb-3 text-right">أسئلة مقترحة:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {suggestedQuestions.map((question, index) => (
                      <Card
                        key={index}
                        className="p-4 border-2 border-foreground hover:bg-secondary cursor-pointer transition-colors text-right"
                        onClick={() => {
                          setMessage(question);
                          setChatMessages([{ role: 'user', content: question }]);
                          chatMutation.mutate({ message: question });
                        }}
                      >
                        <p className="text-sm font-medium">{question}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-10 h-10 bg-primary flex items-center justify-center rounded flex-shrink-0">
                        <Bot className="w-6 h-6 text-primary-foreground" />
                      </div>
                    )}
                    
                    <Card
                      className={`max-w-[80%] p-4 border-2 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background border-foreground'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        <div className="prose prose-sm max-w-none">
                          <Streamdown>{msg.content}</Streamdown>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      )}
                    </Card>

                    {msg.role === 'user' && (
                      <div className="w-10 h-10 bg-secondary flex items-center justify-center rounded flex-shrink-0 border-2 border-foreground">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                ))}

                {chatMutation.isPending && (
                  <div className="flex gap-4 justify-start">
                    <div className="w-10 h-10 bg-primary flex items-center justify-center rounded flex-shrink-0">
                      <Bot className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <Card className="p-4 border-2 border-foreground">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </Card>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <Card className="border-2 border-foreground p-4 sticky bottom-0 bg-background">
            <div className="flex gap-3">
              <Input
                placeholder="اكتب سؤالك هنا..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={chatMutation.isPending}
                className="flex-1 border-2 border-foreground h-12 text-base"
              />
              <Button
                onClick={handleSend}
                disabled={!message.trim() || chatMutation.isPending}
                size="lg"
                className="font-bold px-8"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              اضغط Enter للإرسال • Shift + Enter لسطر جديد
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

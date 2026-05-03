import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { authService } from "@/services/authService";
import { chatService, type ChatMessage } from "@/services/chatService";
import { taskService } from "@/services/taskService";
import { Send, ArrowLeft, DollarSign, Image } from "lucide-react";
import Link from "next/link";
import Head from "next/head";

export default function Chat() {
  const router = useRouter();
  const { taskId } = router.query;
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [isQuote, setIsQuote] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState("");

  useEffect(() => {
    if (taskId) {
      loadChat();
      setupRealtimeSubscription();
    }
  }, [taskId]);

  const loadChat = async () => {
    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login");
      return;
    }

    setCurrentUserId(session.user.id);

    // Load task details
    const taskData = await taskService.getTaskWithGuide(taskId as string);
    if (taskData) {
      setTaskTitle(taskData.task.title);
    }

    // Load messages
    const chatMessages = await chatService.getTaskConversation(taskId as string);
    setMessages(chatMessages);
    setLoading(false);

    // Mark messages as read
    const unreadIds = chatMessages
      .filter((m: any) => m.receiver_id === session.user.id && !m.read)
      .map((m: any) => m.id);
    
    if (unreadIds.length > 0) {
      await chatService.markAsRead(unreadIds);
    }

    // Scroll to bottom
    setTimeout(() => {
      const container = document.getElementById("messages-container");
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 100);
  };

  const setupRealtimeSubscription = () => {
    const subscription = chatService.subscribeToMessages(
      taskId as string,
      (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        setTimeout(() => {
          const container = document.getElementById("messages-container");
          if (container) {
            container.scrollTop = container.scrollHeight;
          }
        }, 100);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() && !isQuote) return;

    setSending(true);

    try {
      // For demo: sending to a placeholder receiver
      // In production, you'd determine the receiver from the task context
      const receiverId = "placeholder-professional-id";

      await chatService.sendMessage({
        task_id: taskId as string,
        receiver_id: receiverId,
        message_text: messageText,
        is_quote: isQuote,
        quote_amount: isQuote ? parseFloat(quoteAmount) : undefined
      });

      setMessageText("");
      setQuoteAmount("");
      setIsQuote(false);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-muted">
        <Navigation />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Chat - {taskTitle} | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-8">
        <Link href={`/tasks/${taskId}`}>
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Task
          </Button>
        </Link>

        <div className="max-w-4xl mx-auto">
          <Card className="h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b">
              <h2 className="font-heading text-xl font-bold">{taskTitle}</h2>
              <p className="text-sm text-muted-foreground">Chat with professionals about this task</p>
            </div>

            {/* Messages */}
            <div 
              id="messages-container"
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message: any) => {
                  const isOwn = message.sender_id === currentUserId;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                    >
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        {message.sender?.avatar_url ? (
                          <img src={message.sender.avatar_url} alt={message.sender.full_name} />
                        ) : (
                          <div className="h-full w-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary">
                              {message.sender?.full_name?.charAt(0) || 'U'}
                            </span>
                          </div>
                        )}
                      </Avatar>

                      <div className={`flex flex-col ${isOwn ? 'items-end' : ''} max-w-[70%]`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">
                            {message.sender?.full_name || 'User'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>

                        <div
                          className={`rounded-lg p-3 ${
                            isOwn
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          {message.is_quote && (
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-primary-foreground/20">
                              <DollarSign className="h-4 w-4" />
                              <span className="font-bold">Quote: ${message.quote_amount}</span>
                            </div>
                          )}
                          
                          <p className="text-sm whitespace-pre-wrap">{message.message_text}</p>

                          {message.photo_url && (
                            <img 
                              src={message.photo_url} 
                              alt="Attachment"
                              className="mt-2 rounded-lg max-w-full"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t space-y-3">
              {isQuote && (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="Enter quote amount"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    className="w-32"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsQuote(false);
                      setQuoteAmount("");
                    }}
                  >
                    Cancel Quote
                  </Button>
                </div>
              )}

              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="resize-none"
                  rows={2}
                />
                <div className="flex flex-col gap-2">
                  {!isQuote && (
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setIsQuote(true)}
                      title="Send Quote"
                    >
                      <DollarSign className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={sending || (!messageText.trim() && !isQuote)}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
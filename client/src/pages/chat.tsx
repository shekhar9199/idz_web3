import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Chats, Settings } from "@/lib/firestore";
import type { ChatData, ChatMessage } from "@shared/schema";
import {
  ArrowLeft, Send, MessageCircle, Plus, Loader2, Image as ImageIcon,
  FileText, X, ShieldCheck, CheckCheck, Zap, Megaphone, Ban, TrendingUp,
  PauseCircle, Gem, CreditCard, LogIn, ArrowUpCircle, HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const QUICK_ISSUES = [
  { label: "Leads Problems", icon: Megaphone, color: "#0D9488" },
  { label: "Ads Banned", icon: Ban, color: "#EF4444" },
  { label: "Lead Cost Too High", icon: TrendingUp, color: "#F59E0B" },
  { label: "Campaign Not Spending", icon: PauseCircle, color: "#8B5CF6" },
  { label: "Subscription Not Activated", icon: Gem, color: "#F97316" },
  { label: "Payment Issue", icon: CreditCard, color: "#EC4899" },
  { label: "App Login Issue", icon: LogIn, color: "#6366F1" },
  { label: "Withdrawal Query", icon: ArrowUpCircle, color: "#14B8A6" },
  { label: "Other Issue", icon: HelpCircle, color: "#64748B" },
];

export default function ChatPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const chatIdParam = params.get("chatId");
  const orderChat = params.get("orderChat");
  const orderId = params.get("orderId");
  const orderService = params.get("orderService");
  const orderPlan = params.get("orderPlan");

  const [chats, setChats] = useState<ChatData[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(chatIdParam);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showQuickIssues, setShowQuickIssues] = useState(false);
  const [isNewChat, setIsNewChat] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const orderChatHandled = useRef(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = Chats.onUserChatsSnapshot(user.id, (data) => {
      setChats(data);
      setLoading(false);
      if (chatIdParam && !selectedChat) setSelectedChat(chatIdParam);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (orderChat === "true" && orderService && user && !selectedChat && !loading && !orderChatHandled.current) {
      orderChatHandled.current = true;
      const category = orderService.includes("Meta") ? "Meta Ads Problems" : "Premium App Subscription";
      const issueType = `Order #${orderId} - ${orderPlan}`;
      const existingChat = chats.find((c) => c.issueType === issueType && c.status === "open");
      if (existingChat) {
        setSelectedChat(existingChat.chatId);
        setIsNewChat(false);
      } else {
        startChat(category, issueType);
      }
    }
  }, [orderChat, orderId, user, loading, chats]);

  useEffect(() => {
    if (!selectedChat) return;
    const unsub = Chats.onMessagesSnapshot(selectedChat, (msgs) => {
      setMessages((prev) => {
        const temps = prev.filter((m) => m.messageId.startsWith("temp_"));
        return temps.length ? [...msgs, ...temps] : msgs;
      });
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    Chats.markRead(selectedChat, "user").catch(() => {});
    return unsub;
  }, [selectedChat]);

  async function startChat(category: string, issueType: string) {
    if (!user) return;
    setCreatingChat(true);
    try {
      const data = await Chats.create(user.id, user.name || user.email || "User", category, issueType);
      setSelectedChat(data.chat.chatId);
      setMessages(data.messages);
      setIsNewChat(false);
      setShowQuickIssues(false);
    } catch (err) {
      console.error("Failed to create chat:", err);
      toast({ title: "Error", description: "Failed to create chat. Please try again.", variant: "destructive" });
    } finally {
      setCreatingChat(false);
    }
  }

  function handleQuickIssue(issue: string) {
    const category = issue.includes("Lead") || issue.includes("Campaign") || issue.includes("Ads")
      ? "Meta Ads Problems"
      : issue.includes("Subscription") || issue.includes("App login") || issue.includes("Payment")
        ? "Premium App Subscription"
        : "General Support";
    startChat(category, issue);
  }

  function startNewChat() {
    setIsNewChat(true);
    setSelectedChat(null);
    setMessages([]);
    setShowQuickIssues(true);
  }

  async function handleSend() {
    if (!newMessage.trim() || sending) return;
    const text = newMessage.trim();
    setNewMessage("");

    if (isNewChat && !selectedChat) {
      startChat("General Support", text);
      return;
    }

    if (!selectedChat || !user) return;
    setSending(true);

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const optimisticMsg: ChatMessage = {
      messageId: tempId,
      chatId: selectedChat,
      sender: "user",
      message: text,
      timestamp: new Date().toISOString(),
      status: "sent",
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      await Chats.sendMessage(selectedChat, "user", text);
      setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  }

  async function handleImageUpload() {
    const currentChatId = selectedChat;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const imageUri = ev.target?.result as string;

        if (isNewChat && !currentChatId) {
          if (!user) return;
          setCreatingChat(true);
          try {
            const data = await Chats.create(user.id, user.name || "User", "General Support", "Photo attachment");
            setSelectedChat(data.chat.chatId);
            setMessages(data.messages);
            setIsNewChat(false);
            setShowQuickIssues(false);
            await Chats.sendMessage(data.chat.chatId, "user", "", { imageUri, fileName: "Photo", fileType: "image" });
          } finally {
            setCreatingChat(false);
          }
          return;
        }

        if (!currentChatId) return;
        const tempId = `temp_${Date.now()}`;
        const optimisticImg: ChatMessage = {
          messageId: tempId,
          chatId: currentChatId,
          sender: "user",
          message: "",
          timestamp: new Date().toISOString(),
          status: "sent",
          imageUri,
          fileName: "Photo",
          fileType: "image",
        };
        setMessages((prev) => [...prev, optimisticImg]);
        try {
          await Chats.sendMessage(currentChatId, "user", "", { imageUri, fileName: "Photo", fileType: "image" });
          setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
        } catch {
          setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
          toast({ title: "Error", description: "Could not send image.", variant: "destructive" });
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function formatTime(iso: string | Date | null) {
    if (!iso) return "";
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatMessageTime(iso: string) {
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  useEffect(() => {
    if (!user && !authLoading) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  if (!user) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (selectedChat || (isNewChat && showQuickIssues)) {
    const currentChat = chats.find((c) => c.chatId === selectedChat);
    return (
      <div className="flex flex-col h-[calc(100vh-64px)]" data-testid="chat-conversation">
        <div className="flex items-center gap-3 px-4 py-3 border-b bg-card">
          <button
            onClick={() => {
              setSelectedChat(null);
              setMessages([]);
              setIsNewChat(false);
              setShowQuickIssues(false);
            }}
            className="p-1 rounded-lg hover-elevate"
            data-testid="button-chat-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-sm truncate">
              {isNewChat ? "New Conversation" : currentChat?.issueCategory || "Support Chat"}
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
          </div>
          {currentChat && (
            <Badge
              variant="secondary"
              className={currentChat.status === "open"
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                : "bg-muted text-muted-foreground"
              }
              data-testid="badge-chat-status"
            >
              {currentChat.status}
            </Badge>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/30">
          {isNewChat && messages.length === 0 && !creatingChat && (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mb-4">
                <MessageCircle className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Start a Conversation</h3>
              <p className="text-sm text-muted-foreground mb-6">Select a quick issue below or type your message</p>
              <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                <Zap className="w-4 h-4 text-teal-600" />
                <span>Quick select or type your issue</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                {QUICK_ISSUES.map((issue) => {
                  const Icon = issue.icon;
                  return (
                    <button
                      key={issue.label}
                      onClick={() => handleQuickIssue(issue.label)}
                      className="flex items-center gap-2 px-3 py-2 rounded-full border text-sm transition-colors hover:border-teal-300 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                      style={{ borderColor: issue.color + "30" }}
                      data-testid={`button-quick-${issue.label.slice(0, 15).replace(/\s/g, "-").toLowerCase()}`}
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: issue.color }} />
                      <span>{issue.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {creatingChat && (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
            </div>
          )}

          {!isNewChat && messages.length === 0 && !creatingChat && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Start the conversation. We're here to help!</p>
            </div>
          )}

          {messages.map((msg) => {
            const isMe = msg.sender === "user";
            return (
              <div key={msg.messageId} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                {!isMe && (
                  <div className="w-7 h-7 rounded-full bg-teal-600 flex items-center justify-center text-white mr-2 mt-1 flex-shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                )}
                <div className="max-w-[75%]">
                  {!isMe && (
                    <div className="flex items-center gap-1 mb-0.5 ml-1">
                      <ShieldCheck className="w-2.5 h-2.5 text-teal-600" />
                      <span className="text-[10px] font-semibold text-teal-600 tracking-wide">Admin</span>
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-2.5 ${
                      isMe
                        ? "bg-teal-600 text-white rounded-br-sm"
                        : "bg-card border border-border rounded-bl-sm"
                    }`}
                  >
                    {msg.imageUri && (
                      <img
                        src={msg.imageUri}
                        alt=""
                        className="w-48 h-48 object-cover rounded-xl mb-1 cursor-pointer"
                        onClick={() => setPreviewImage(msg.imageUri!)}
                      />
                    )}
                    {msg.fileName && !msg.imageUri && (
                      <div className="flex items-center gap-1.5 py-1 mb-1">
                        <FileText className={`w-4 h-4 ${isMe ? "text-white" : "text-teal-600"}`} />
                        <span className={`text-xs font-medium ${isMe ? "text-white" : "text-teal-600"}`}>{msg.fileName}</span>
                      </div>
                    )}
                    {msg.message && <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>}
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <p className={`text-[10px] ${isMe ? "text-teal-200" : "text-muted-foreground"}`}>
                        {formatMessageTime(msg.timestamp)}
                      </p>
                      {isMe && (
                        <CheckCheck
                          className={`w-3.5 h-3.5 ${msg.status === "seen" ? "text-emerald-300" : "text-white/50"}`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex items-center gap-2 px-3 py-2 border-t bg-card">
          <button
            onClick={handleImageUpload}
            className="p-2 text-teal-600 rounded-full hover-elevate"
            data-testid="button-attach-image"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={isNewChat && !selectedChat ? "Type your issue..." : "Type a message..."}
              className="rounded-3xl"
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              data-testid="input-chat-message"
            />
          </div>
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            className="bg-teal-600 hover:bg-teal-700 rounded-full"
            data-testid="button-send-message"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>

        {previewImage && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center" onClick={() => setPreviewImage(null)}>
            <button
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
              onClick={() => setPreviewImage(null)}
              data-testid="button-close-preview"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            <img src={previewImage} alt="" className="max-w-full max-h-[75vh] object-contain" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto" data-testid="chat-list">
      <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
        <h1 className="text-xl font-bold">Support Chat</h1>
        <Button
          onClick={startNewChat}
          className="bg-teal-600 hover:bg-teal-700 rounded-xl gap-2"
          data-testid="button-new-chat"
        >
          <Plus className="w-4 h-4" /> New Chat
        </Button>
      </div>

      <div className="text-center py-6 mb-6">
        <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-8 h-8 text-teal-600" />
        </div>
        <h2 className="font-semibold text-lg" data-testid="text-chat-welcome">Support Chat</h2>
        <p className="text-sm text-muted-foreground mt-1">Chat with our team for quick support</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        </div>
      ) : (
        <>
          {chats.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Recent Conversations</p>
              <div className="space-y-2">
                {chats.map((chat) => (
                  <button
                    key={chat.chatId}
                    onClick={() => {
                      setSelectedChat(chat.chatId);
                      setIsNewChat(false);
                    }}
                    className="w-full flex items-center gap-3 p-4 rounded-xl bg-card border hover:border-teal-200 dark:hover:border-teal-800 transition-colors text-left hover-elevate"
                    data-testid={`chat-item-${chat.chatId}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      chat.issueCategory?.includes("Meta")
                        ? "bg-orange-100 dark:bg-orange-900/20"
                        : "bg-purple-100 dark:bg-purple-900/20"
                    }`}>
                      {chat.issueCategory?.includes("Meta") ? (
                        <Megaphone className="w-5 h-5 text-orange-500" />
                      ) : (
                        <Gem className="w-5 h-5 text-purple-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm truncate">{chat.issueType || chat.issueCategory || "Support Chat"}</p>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] shrink-0 ${
                            chat.status === "open"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                            chat.status === "open" ? "bg-green-500" : "bg-muted-foreground"
                          }`} />
                          {chat.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {chat.issueCategory} - {chat.issueType}
                      </p>
                    </div>
                    {(chat.unreadUser || 0) > 0 && (
                      <span className="bg-teal-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center" data-testid={`badge-unread-${chat.chatId}`}>
                        {chat.unreadUser}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chats.length === 0 && (
            <div className="text-center py-6">
              <p className="text-muted-foreground text-sm">No conversations yet. Start a new chat for support!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

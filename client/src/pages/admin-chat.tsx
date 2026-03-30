import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Send, Image as ImageIcon, FileText, X, ShieldCheck, CheckCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chats, Notifications as NotificationsService } from "@/lib/firestore";

interface ChatMsg {
  messageId: string;
  chatId: string;
  sender: "user" | "admin";
  message: string;
  timestamp: string;
  status: "sent" | "delivered" | "seen";
  imageUri?: string;
  fileName?: string;
  fileType?: string;
}

interface ChatInfo {
  chatId: string;
  userId: string;
  userName: string;
  issueCategory: string;
  issueType: string;
  status: "open" | "resolved";
}

export default function AdminChatPage() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const chatId = params.get("chatId") || "";

  const [chatInfo, setChatInfo] = useState<ChatInfo | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chatId) return;
    const unsub = Chats.onChatSnapshot(chatId, (data: any) => {
      if (data) setChatInfo(data);
    });
    return () => unsub();
  }, [chatId]);

  useEffect(() => {
    if (!chatId) return;
    const unsub = Chats.onMessagesSnapshot(chatId, (data: ChatMsg[]) => {
      setMessages((prev) => {
        const temps = prev.filter((m) => m.messageId.startsWith("temp_"));
        return temps.length ? [...data, ...temps] : data;
      });
      setLoading(false);
      Chats.markRead(chatId, "admin").catch(() => {});
    });
    return () => unsub();
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendChatNotification(preview: string) {
    if (!chatInfo?.userId) return;
    NotificationsService.create({
      user_id: chatInfo.userId,
      title: "New message from Support",
      message: preview.length > 100 ? preview.slice(0, 100) + "..." : preview,
      type: "chat_message",
      order_id: "",
    }).catch(() => {});
  }

  async function sendMessage() {
    if (!inputText.trim() || !chatId) return;
    const text = inputText.trim();
    setInputText("");

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const optimisticMsg: ChatMsg = {
      messageId: tempId,
      chatId,
      sender: "admin",
      message: text,
      timestamp: new Date().toISOString(),
      status: "sent",
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      await Chats.sendMessage(chatId, "admin", text);
      setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
      sendChatNotification(text);
    } catch {
      setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
      window.alert("Could not send message. Please try again.");
    }
  }

  async function handleImageUpload() {
    if (!chatId) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const imageUri = ev.target?.result as string;
        const tempId = `temp_${Date.now()}`;
        const optimisticImg: ChatMsg = {
          messageId: tempId, chatId, sender: "admin", message: "",
          timestamp: new Date().toISOString(), status: "sent",
          imageUri, fileName: "Photo", fileType: "image",
        };
        setMessages((prev) => [...prev, optimisticImg]);
        try {
          await Chats.sendMessage(chatId, "admin", "", { imageUri, fileName: "Photo", fileType: "image" });
          setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
          sendChatNotification("Sent you a photo");
        } catch {
          setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
          window.alert("Could not send image.");
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  async function handleDocumentUpload() {
    if (!chatId) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "*/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const fileName = file.name || "Document";
      const fileType = file.type || "file";

      const tempId = `temp_${Date.now()}`;
      const optimisticDoc: ChatMsg = {
        messageId: tempId, chatId, sender: "admin",
        message: `Sent: ${fileName}`,
        timestamp: new Date().toISOString(), status: "sent",
        fileName, fileType,
      };
      setMessages((prev) => [...prev, optimisticDoc]);
      try {
        await Chats.sendMessage(chatId, "admin", `Sent: ${fileName}`, { fileName, fileType });
        setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
        sendChatNotification(`Sent you a file: ${fileName}`);
      } catch {
        setMessages((prev) => prev.filter((m) => m.messageId !== tempId));
        window.alert("Could not send file.");
      }
    };
    input.click();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="admin-chat-loading">
        <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card" data-testid="admin-chat-page">
      <div className="flex items-center gap-3 px-4 py-3 border-b">
        <button
          onClick={() => navigate("/admin")}
          className="p-1 rounded-lg hover-elevate"
          data-testid="button-admin-chat-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-sm truncate" data-testid="text-chat-username">{chatInfo?.userName || "User"}</h2>
          <p className="text-xs text-muted-foreground truncate">{chatInfo?.issueCategory} - {chatInfo?.issueType}</p>
        </div>
        <Badge
          variant="secondary"
          className={chatInfo?.status === "open"
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
            : "bg-muted text-muted-foreground"
          }
          data-testid="badge-admin-chat-status"
        >
          <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
            chatInfo?.status === "open" ? "bg-green-500" : "bg-muted-foreground"
          }`} />
          {chatInfo?.status}
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.map((msg) => {
          const isAdmin = msg.sender === "admin";
          const time = new Date(msg.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
          return (
            <div key={msg.messageId} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`} data-testid={`message-${msg.messageId}`}>
              {!isAdmin && (
                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 flex-shrink-0">U</div>
              )}
              <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl ${isAdmin ? "bg-teal-600 text-white rounded-br-sm" : "bg-muted rounded-bl-sm"}`}>
                {msg.imageUri && (
                  <img
                    src={msg.imageUri}
                    alt=""
                    className="w-48 h-48 object-cover rounded-xl mb-1 cursor-pointer"
                    onClick={() => setPreviewImage(msg.imageUri!)}
                    data-testid={`img-message-${msg.messageId}`}
                  />
                )}
                {msg.fileName && !msg.imageUri && (
                  <div className="flex items-center gap-1.5 py-1 mb-1">
                    <FileText className={`w-4 h-4 ${isAdmin ? "text-white" : "text-teal-600"}`} />
                    <span className={`text-xs font-medium ${isAdmin ? "text-white" : "text-teal-600"}`}>{msg.fileName}</span>
                  </div>
                )}
                {msg.message && <p className="text-sm leading-relaxed">{msg.message}</p>}
                <div className="flex items-center justify-end gap-1 mt-1">
                  <p className={`text-[10px] ${isAdmin ? "text-white/70" : "text-muted-foreground"}`}>{time}</p>
                  {isAdmin && (
                    <CheckCheck className={`w-3.5 h-3.5 ${msg.status === "seen" ? "text-emerald-300" : "text-white/50"}`} />
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-end gap-2 px-3 py-2 border-t">
        <button
          onClick={handleImageUpload}
          className="p-2 text-teal-600 rounded-full hover-elevate"
          data-testid="button-admin-attach-image"
        >
          <ImageIcon className="w-5 h-5" />
        </button>
        <button
          onClick={handleDocumentUpload}
          className="p-2 text-teal-600 rounded-full hover-elevate"
          data-testid="button-admin-attach-doc"
        >
          <FileText className="w-5 h-5" />
        </button>
        <div className="flex-1 border rounded-3xl px-4 py-2">
          <textarea
            className="w-full bg-transparent text-sm resize-none outline-none max-h-24"
            placeholder="Reply as admin..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={1}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            data-testid="input-admin-message"
          />
        </div>
        <Button
          size="icon"
          onClick={sendMessage}
          disabled={!inputText.trim()}
          className={`rounded-full ${inputText.trim() ? "bg-teal-600 hover:bg-teal-700" : ""}`}
          variant={inputText.trim() ? "default" : "secondary"}
          data-testid="button-admin-send"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {previewImage && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center" onClick={() => setPreviewImage(null)}>
          <button
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
            onClick={() => setPreviewImage(null)}
            data-testid="button-close-admin-preview"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          <img src={previewImage} alt="" className="max-w-full max-h-[75vh] object-contain" />
        </div>
      )}
    </div>
  );
}

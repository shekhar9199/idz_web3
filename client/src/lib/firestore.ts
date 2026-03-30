import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
  runTransaction,
  onSnapshot,
  increment,
} from "firebase/firestore";
import type { Unsubscribe } from "firebase/firestore";
import { db } from "./firebase";


function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function genShortId(prefix: string = "NX") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = prefix;
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface ChatData {
  chatId: string;
  userId: string;
  userName: string;
  issueCategory: string;
  issueType: string;
  status: "open" | "resolved";
  lastMessage: string;
  lastMessageTime: string;
  createdAt: string;
  unreadAdmin: number;
  unreadUser: number;
}

export interface ChatMessage {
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

export interface OrderData {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  service_name: string;
  plan: string;
  price: string;
  status: string;
  details: string;
  created_at: string;
  video_url?: string;
  customer_phone?: string;
  ig_id?: string;
  ig_password?: string;
  fb_id?: string;
  fb_password?: string;
  refunded?: boolean;
  cancellationReason?: string;
}

export interface NotificationData {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  order_id?: string;
  read: boolean;
  created_at: string;
}

export interface OttApp {
  id: string;
  name: string;
  description: string;
  price: string;
  icon: string;
  color: string;
  durationMonths: string;
  durationYear: string;
  outOfStock?: boolean;
  stockCount?: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  name: string;
  email: string;
  requirement: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface SubRequest {
  id: string;
  appId: string;
  appName: string;
  userName: string;
  userEmail: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  referredBy?: string;
  uniqueId?: string;
  walletCoins?: number;
  walletBalance?: number;
  coins?: number;
  suspended?: boolean;
  suspendReason?: string;
  photoURL?: string;
  lastSpinDate?: string;
  spinsEarned?: number;
  spinsUsed?: number;
  bankAccountName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankPan?: string;
  bankDob?: string;
  bankVerified?: boolean;
  bankEditAllowed?: boolean;
  bankRejected?: boolean;
  bankRejectedMessage?: string;
  panVerified?: boolean;
  panRejected?: boolean;
  panRejectedMessage?: string;
  panEditAllowed?: boolean;
  referralRewardGiven?: boolean;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: "referral_reward" | "bonus" | "deduction" | "admin_credit" | "redemption" | "withdrawal" | "withdrawal_refund" | "level_commission" | "spin_reward" | "referral_bonus" | "welcome_bonus" | "admin_payout";
  coins: number;
  amountRupees?: number;
  description: string;
  sourceUserId?: string;
  orderId?: string;
  createdAt: string;
}

export interface EarningRecord {
  id: string;
  userId: string;
  fromUserId: string;
  fromUserName: string;
  level: number;
  amount: number;
  orderId?: string;
  type: "level_commission";
  createdAt: string;
}

export interface WalletOrder {
  id: string;
  orderId: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  status: "pending" | "verification_pending" | "paid" | "rejected";
  utr: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  taxPercent: number;
  taxAmount: number;
  finalAmount: number;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  upiId?: string;
  status: "pending" | "approved" | "failed";
  createdAt: string;
  updatedAt?: string;
}


const DEFAULT_OTT_APPS: OttApp[] = [
  { id: "youtube-premium", name: "YouTube Premium", description: "Ad-free videos, background play, and YouTube Music", price: "179", icon: "youtube", color: "#FF0000", durationMonths: "1", durationYear: "", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "amazon-prime", name: "Amazon Prime Video", description: "Thousands of movies, TV shows, and originals", price: "149", icon: "movie-open-outline", color: "#00A8E1", durationMonths: "1", durationYear: "", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "sony-liv", name: "Sony LIV", description: "Live sports, original series, and entertainment", price: "99", icon: "television-play", color: "#1A1A2E", durationMonths: "1", durationYear: "", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "zee5", name: "Zee5", description: "Movies, web series, TV shows, and live TV", price: "79", icon: "play-circle-outline", color: "#8B5CF6", durationMonths: "1", durationYear: "", createdAt: "2026-01-01T00:00:00.000Z" },
];

export const Chats = {
  async create(userId: string, userName: string, issueCategory: string, issueType: string): Promise<{ chat: ChatData; messages: ChatMessage[] }> {
    const chatId = genId();
    const now = new Date().toISOString();
    const firstMessage = `Issue: ${issueCategory} - ${issueType}`;
    const messageId = genId();

    const chatData: ChatData = {
      chatId,
      userId,
      userName: userName || "User",
      issueCategory,
      issueType,
      status: "open",
      lastMessage: firstMessage,
      lastMessageTime: now,
      createdAt: now,
      unreadAdmin: 1,
      unreadUser: 0,
    };

    const msgData: ChatMessage = {
      messageId,
      chatId,
      sender: "user",
      message: firstMessage,
      timestamp: now,
      status: "delivered",
    };

    await setDoc(doc(db, "chats", chatId), chatData);
    await setDoc(doc(db, "chats", chatId, "messages", messageId), msgData);

    return { chat: chatData, messages: [msgData] };
  },

  async getAll(): Promise<ChatData[]> {
    const q = query(collection(db, "chats"), orderBy("lastMessageTime", "desc"), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ChatData);
  },

  async getByUser(userId: string): Promise<ChatData[]> {
    const q = query(collection(db, "chats"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const chats = snap.docs.map((d) => d.data() as ChatData);
    chats.sort((a, b) => (b.lastMessageTime || "").localeCompare(a.lastMessageTime || ""));
    return chats;
  },

  async getById(chatId: string): Promise<ChatData | null> {
    const snap = await getDoc(doc(db, "chats", chatId));
    return snap.exists() ? (snap.data() as ChatData) : null;
  },

  async getMessages(chatId: string): Promise<ChatMessage[]> {
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ChatMessage);
  },

  onMessagesSnapshot(chatId: string, callback: (messages: ChatMessage[]) => void): Unsubscribe {
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc"));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => d.data() as ChatMessage));
    }, (error) => {
      console.log("Messages snapshot error:", error);
      callback([]);
    });
  },

  onChatSnapshot(chatId: string, callback: (chat: ChatData | null) => void): Unsubscribe {
    return onSnapshot(doc(db, "chats", chatId), (snap) => {
      callback(snap.exists() ? (snap.data() as ChatData) : null);
    }, (error) => {
      console.log("Chat snapshot error:", error);
      callback(null);
    });
  },

  onAllChatsSnapshot(callback: (chats: ChatData[]) => void): Unsubscribe {
    const q = query(collection(db, "chats"), orderBy("lastMessageTime", "desc"));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => d.data() as ChatData));
    }, (error) => {
      console.log("All chats snapshot error:", error);
      callback([]);
    });
  },

  onUserChatsSnapshot(userId: string, callback: (chats: ChatData[]) => void): Unsubscribe {
    const q = query(collection(db, "chats"), where("userId", "==", userId));
    return onSnapshot(q, (snap) => {
      const chats = snap.docs.map((d) => d.data() as ChatData);
      chats.sort((a, b) => (b.lastMessageTime || "").localeCompare(a.lastMessageTime || ""));
      callback(chats);
    }, (error) => {
      console.log("Chat snapshot error:", error);
      callback([]);
    });
  },

  async sendMessage(chatId: string, sender: "user" | "admin", message: string, attachment?: { imageUri?: string; fileName?: string; fileType?: string }): Promise<ChatMessage> {
    const now = new Date().toISOString();
    const messageId = genId();
    const msgData: ChatMessage = {
      messageId,
      chatId,
      sender,
      message,
      timestamp: now,
      status: "delivered",
      ...(attachment?.imageUri ? { imageUri: attachment.imageUri } : {}),
      ...(attachment?.fileName ? { fileName: attachment.fileName } : {}),
      ...(attachment?.fileType ? { fileType: attachment.fileType } : {}),
    };

    await setDoc(doc(db, "chats", chatId, "messages", messageId), msgData);
    await updateDoc(doc(db, "chats", chatId), {
      lastMessage: message,
      lastMessageTime: now,
      ...(sender === "user" ? { unreadAdmin: increment(1) } : { unreadUser: increment(1) }),
    });

    return msgData;
  },

  async updateStatus(chatId: string, status: "open" | "resolved"): Promise<ChatData | null> {
    const chatRef = doc(db, "chats", chatId);
    await updateDoc(chatRef, { status });
    const snap = await getDoc(chatRef);
    return snap.exists() ? (snap.data() as ChatData) : null;
  },

  async markRead(chatId: string, role: "admin" | "user"): Promise<void> {
    const chatRef = doc(db, "chats", chatId);
    if (role === "admin") {
      await updateDoc(chatRef, { unreadAdmin: 0 });
    } else {
      await updateDoc(chatRef, { unreadUser: 0 });
    }
    const msgsQuery = query(
      collection(db, "chats", chatId, "messages"),
      where("sender", "==", role === "admin" ? "user" : "admin")
    );
    const snap = await getDocs(msgsQuery);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => {
      batch.update(d.ref, { status: "seen" });
    });
    await batch.commit();
  },

  async deleteChat(chatId: string): Promise<void> {
    const msgsSnap = await getDocs(collection(db, "chats", chatId, "messages"));
    const batch = writeBatch(db);
    msgsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, "chats", chatId));
    await batch.commit();
  },
};

export const Orders = {
  async create(data: Omit<OrderData, "id" | "created_at" | "status">): Promise<OrderData> {
    const id = genShortId("NX");
    const order: OrderData = {
      ...data,
      id,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    await setDoc(doc(db, "orders", id), order);
    return order;
  },

  async getAll(): Promise<OrderData[]> {
    const q = query(collection(db, "orders"), orderBy("created_at", "desc"), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as OrderData));
  },

  async getByUser(userId: string): Promise<OrderData[]> {
    const q = query(collection(db, "orders"), where("user_id", "==", userId));
    const snap = await getDocs(q);
    const orders = snap.docs.map((d) => ({ ...d.data(), id: d.id } as OrderData));
    orders.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
    return orders;
  },

  async getById(orderId: string): Promise<OrderData | null> {
    const snap = await getDoc(doc(db, "orders", orderId));
    return snap.exists() ? ({ ...snap.data(), id: snap.id } as OrderData) : null;
  },

  async updateStatus(orderId: string, status: string): Promise<OrderData | null> {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, { status });
    const snap = await getDoc(orderRef);
    return snap.exists() ? (snap.data() as OrderData) : null;
  },

  async updateFields(orderId: string, fields: Partial<OrderData>): Promise<void> {
    await updateDoc(doc(db, "orders", orderId), fields as Record<string, any>);
  },

  async delete(orderId: string): Promise<void> {
    await deleteDoc(doc(db, "orders", orderId));
  },
};

export const Notifications = {
  async create(data: Omit<NotificationData, "id" | "read" | "created_at">): Promise<NotificationData> {
    const dedupeTypes = ["bank_update"];
    const shouldDedupe = dedupeTypes.includes(data.type);

    if (shouldDedupe) {
      let existing: any = null;

      if (existing && existing.id) {
        const now = new Date().toISOString();
        const updateData = { title: data.title, message: data.message, type: data.type, order_id: data.order_id || "", read: false, created_at: now };
        return { ...existing, ...updateData } as NotificationData;
      }
    }

    const id = genId();
    const notif: NotificationData = {
      ...data,
      id,
      read: false,
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(db, "notifications", id), notif);
    return notif;
  },

  async getByUser(userId: string): Promise<NotificationData[]> {
    const q = query(collection(db, "notifications"), where("user_id", "==", userId));
    const snap = await getDocs(q);
    const notifs = snap.docs.map((d) => d.data() as NotificationData);
    notifs.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
    return notifs.slice(0, 20);
  },

  async markRead(notifId: string): Promise<void> {
    await updateDoc(doc(db, "notifications", notifId), { read: true });
  },

  async markAllRead(userId: string): Promise<void> {
    const q = query(collection(db, "notifications"), where("user_id", "==", userId));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => {
      const data = d.data();
      if (data.read === false) {
        batch.update(d.ref, { read: true });
      }
    });
    await batch.commit();
  },

  async delete(notifId: string): Promise<void> {
    await deleteDoc(doc(db, "notifications", notifId));
  },

  async deleteAllByUser(userId: string): Promise<void> {
    const q = query(collection(db, "notifications"), where("user_id", "==", userId));
    const snap = await getDocs(q);
    const chunks: typeof snap.docs[] = [];
    for (let i = 0; i < snap.docs.length; i += 400) {
      chunks.push(snap.docs.slice(i, i + 400));
    }
    for (const chunk of chunks) {
      const b = writeBatch(db);
      chunk.forEach((d) => b.delete(d.ref));
      await b.commit();
    }
  },
};

export const OttApps = {
  async getAll(): Promise<OttApp[]> {
    const snap = await getDocs(collection(db, "ottApps"));
    if (snap.empty) {
      const batch = writeBatch(db);
      DEFAULT_OTT_APPS.forEach((app) => {
        batch.set(doc(db, "ottApps", app.id), app);
      });
      await batch.commit();
      return [...DEFAULT_OTT_APPS];
    }
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as OttApp));
  },

  async save(data: Omit<OttApp, "id" | "createdAt">): Promise<OttApp> {
    const id = genId();
    const app: OttApp = { ...data, id, createdAt: new Date().toISOString() };
    await setDoc(doc(db, "ottApps", id), app);
    return app;
  },

  async decrementStock(id: string): Promise<number> {
    const ref = doc(db, "ottApps", id);
    return runTransaction(db, async (transaction) => {
      const snap = await transaction.get(ref);
      if (!snap.exists()) throw new Error("App not found");
      const raw = snap.data().stockCount;
      const current = typeof raw === "number" ? raw : parseInt(String(raw ?? "0"), 10) || 0;
      if (current <= 0) throw new Error("Out of stock");
      const newCount = current - 1;
      transaction.update(ref, { stockCount: newCount, outOfStock: newCount <= 0 });
      return newCount;
    });
  },

  async update(id: string, updates: Partial<OttApp>): Promise<void> {
    await updateDoc(doc(db, "ottApps", id), updates as Record<string, any>);
  },

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, "ottApps", id));
  },
};

export const Bookings = {
  async getAll(): Promise<Booking[]> {
    const snap = await getDocs(collection(db, "bookings"));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Booking));
  },

  async save(data: Omit<Booking, "id" | "createdAt">): Promise<Booking> {
    const id = genId();
    const booking: Booking = { ...data, id, createdAt: new Date().toISOString() };
    await setDoc(doc(db, "bookings", id), booking);
    return booking;
  },

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, "bookings", id));
  },

  async clearAll(): Promise<void> {
    const snap = await getDocs(collection(db, "bookings"));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  },
};

export const Contacts = {
  async getAll(): Promise<ContactMessage[]> {
    const snap = await getDocs(collection(db, "contacts"));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as ContactMessage));
  },

  async save(data: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const id = genId();
    const msg: ContactMessage = { ...data, id, createdAt: new Date().toISOString() };
    await setDoc(doc(db, "contacts", id), msg);
    return msg;
  },

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, "contacts", id));
  },

  async clearAll(): Promise<void> {
    const snap = await getDocs(collection(db, "contacts"));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  },
};

export const SubRequests = {
  async getAll(): Promise<SubRequest[]> {
    const snap = await getDocs(collection(db, "subRequests"));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as SubRequest));
  },

  async save(data: Omit<SubRequest, "id" | "createdAt">): Promise<SubRequest> {
    const id = genId();
    const req: SubRequest = { ...data, id, createdAt: new Date().toISOString() };
    await setDoc(doc(db, "subRequests", id), req);
    return req;
  },

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, "subRequests", id));
  },

  async clearAll(): Promise<void> {
    const snap = await getDocs(collection(db, "subRequests"));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  },
};

export const Users = {
  async getAll(): Promise<UserProfile[]> {
    const snap = await getDocs(collection(db, "users"));
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as UserProfile));
  },

  subscribeToAll(callback: (users: UserProfile[]) => void): Unsubscribe {
    return onSnapshot(collection(db, "users"), (snap) => {
      callback(snap.docs.map((d) => ({ ...d.data(), id: d.id } as UserProfile)));
    }, (error) => {
      console.log("Users snapshot error:", error);
    });
  },

  subscribeToProfile(userId: string, callback: (profile: UserProfile | null) => void): Unsubscribe {
    return onSnapshot(doc(db, "users", userId), (snap) => {
      callback(snap.exists() ? ({ ...snap.data(), id: snap.id } as UserProfile) : null);
    }, (error) => {
      console.log("User profile snapshot error:", error);
    });
  },

  async getById(id: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, "users", id));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  },

  async getByEmail(email: string): Promise<UserProfile | null> {
    const q = query(collection(db, "users"), where("email", "==", email.toLowerCase()));
    const snap = await getDocs(q);
    return snap.empty ? null : (snap.docs[0].data() as UserProfile);
  },

  async getByPhone(phone: string): Promise<UserProfile | null> {
    if (!phone) return null;
    const q = query(collection(db, "users"), where("phone", "==", phone));
    const snap = await getDocs(q);
    return snap.empty ? null : (snap.docs[0].data() as UserProfile);
  },

  async getByBankAccount(bankAccountNumber: string, excludeUserId?: string): Promise<UserProfile | null> {
    if (!bankAccountNumber) return null;
    const q = query(collection(db, "users"), where("bankAccountNumber", "==", bankAccountNumber));
    const snap = await getDocs(q);
    const match = excludeUserId ? snap.docs.find(d => d.id !== excludeUserId) : snap.docs[0];
    return match ? (match.data() as UserProfile) : null;
  },

  async getByPan(panNumber: string, excludeUserId?: string): Promise<UserProfile | null> {
    if (!panNumber) return null;
    const q = query(collection(db, "users"), where("bankPan", "==", panNumber));
    const snap = await getDocs(q);
    const match = excludeUserId ? snap.docs.find(d => d.id !== excludeUserId) : snap.docs[0];
    return match ? (match.data() as UserProfile) : null;
  },

  async save(id: string, data: Omit<UserProfile, "id">): Promise<UserProfile> {
    const profile: UserProfile = { ...data, id };
    await setDoc(doc(db, "users", id), profile);
    return profile;
  },

  async update(id: string, updates: Partial<UserProfile>): Promise<UserProfile | null> {
    await updateDoc(doc(db, "users", id), updates as Record<string, any>);
    return Users.getById(id);
  },

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(db, "users", id));
  },

  async generateUniqueId(): Promise<string> {
    const counterRef = doc(db, "counters", "userCounter");
    const maxRetries = 3;

    function nextId(month: number, year: number, lastSeq: number): { month: number; year: number; seq: number } {
      if (lastSeq < 99999) {
        return { month, year, seq: lastSeq + 1 };
      }
      let nextMonth = month + 1;
      let nextYear = year;
      if (nextMonth > 12) { nextMonth = 1; nextYear = year + 1; }
      return { month: nextMonth, year: nextYear, seq: 1 };
    }

    function buildId(month: number, year: number, seq: number): string {
      const yy = String(year).slice(-2);
      return `${month}${yy}${String(seq).padStart(5, "0")}`;
    }

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await runTransaction(db, async (transaction) => {
          const counterSnap = await transaction.get(counterRef);
          const data = counterSnap.exists() ? counterSnap.data() : {};
          const storedMonth = (data.month || currentMonth) as number;
          const storedYear = (data.year || currentYear) as number;
          const lastSeq = (data.lastSeq || 0) as number;

          const slot = nextId(storedMonth, storedYear, lastSeq);
          const month = slot.month;
          const year = slot.year;
          const seq = slot.seq;

          transaction.set(counterRef, { month, year, lastSeq: seq });
          return buildId(month, year, seq);
        });
        return result;
      } catch (e) {
        if (attempt === maxRetries) throw e;
      }
    }
    throw new Error("Failed to generate unique ID after retries");
  },

  async getByReferredBy(referrerId: string): Promise<UserProfile[]> {
    if (!referrerId) return [];
    const q = query(collection(db, "users"), where("referredBy", "==", referrerId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  },

  async getByUniqueId(uniqueId: string): Promise<UserProfile | null> {
    if (!uniqueId) return null;
    const trimmed = uniqueId.trim();
    const q = query(collection(db, "users"), where("uniqueId", "==", trimmed));
    const snap = await getDocs(q);
    return snap.empty ? null : (snap.docs[0].data() as UserProfile);
  },
};

export interface NetworkMember {
  id: string;
  ownerId: string;
  ownerUniqueId: string;
  memberId: string;
  memberUniqueId: string;
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  addedAt: string;
}

export const MyNetwork = {
  async addMember(ownerId: string, ownerUniqueId: string, memberUniqueId: string): Promise<{ success: boolean; message: string }> {
    if (!memberUniqueId) return { success: false, message: "Please enter a valid DE ID" };
    const upper = memberUniqueId.toUpperCase().trim();
    if (upper === ownerUniqueId) return { success: false, message: "You cannot add yourself" };

    const member = await Users.getByUniqueId(upper);
    if (!member) return { success: false, message: "No user found with this ID" };

    const existing = await MyNetwork.getMembers(ownerId);
    if (existing.some((m) => m.memberUniqueId === upper)) {
      return { success: false, message: "This member is already in your network" };
    }

    const docId = genId();
    const data: NetworkMember = {
      id: docId,
      ownerId,
      ownerUniqueId,
      memberId: member.id,
      memberUniqueId: member.uniqueId || upper,
      memberName: member.name,
      memberEmail: member.email,
      memberPhone: member.phone,
      addedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, "myNetwork", docId), data);
    return { success: true, message: `${member.name} added to your network` };
  },

  async getMembers(ownerId: string): Promise<NetworkMember[]> {
    const q = query(collection(db, "myNetwork"), where("ownerId", "==", ownerId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NetworkMember);
  },

  async removeMember(docId: string): Promise<void> {
  },
};

export const Settings = {
  async getWhatsAppNumber(): Promise<string> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      return snap.data().whatsappNumber || "";
    }
    return "";
  },

  async setWhatsAppNumber(number: string): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { whatsappNumber: number.trim() }, { merge: true });
  },

  async getWithdrawalTaxPercent(): Promise<number> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      return snap.data().withdrawalTaxPercent ?? 18;
    }
    return 18;
  },

  async setWithdrawalTaxPercent(percent: number): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { withdrawalTaxPercent: percent }, { merge: true });
  },

  async getUpiSettings(): Promise<{ upiId: string; upiName: string; qrCodeImage?: string }> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      const data = snap.data();
      return { upiId: data.upiId || "shekhar9267@ibl", upiName: data.upiName || "Shekhar Cricket Club", qrCodeImage: data.qrCodeImage || "" };
    }
    return { upiId: "shekhar9267@ibl", upiName: "Shekhar Cricket Club", qrCodeImage: "" };
  },

  async setUpiSettings(upiId: string, upiName: string, qrCodeImage?: string): Promise<void> {
    const updates: Record<string, string> = { upiId: upiId.trim(), upiName: upiName.trim() };
    if (qrCodeImage !== undefined) updates.qrCodeImage = qrCodeImage;
    await setDoc(doc(db, "settings", "general"), updates, { merge: true });
  },

  async getCostPercent(): Promise<number> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      return snap.data().costPercent ?? 30;
    }
    return 30;
  },

  async setCostPercent(percent: number): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { costPercent: percent }, { merge: true });
  },

  async getMetaAdsPricing(): Promise<{
    oneTime: number; weekly: number; fifteenDays: number; monthly: number;
    origOneTime: number; origWeekly: number; origFifteenDays: number; origMonthly: number;
  }> {
    const defaults = {
      oneTime: 349, weekly: 499, fifteenDays: 849, monthly: 1499,
      origOneTime: 500, origWeekly: 699, origFifteenDays: 1399, origMonthly: 2999,
    };
    try {
      const snap = await getDoc(doc(db, "settings", "general"));
      if (snap.exists()) {
        const p = snap.data().metaAdsPricing;
        if (p) return {
          oneTime: p.oneTime ?? defaults.oneTime,
          weekly: p.weekly ?? defaults.weekly,
          fifteenDays: p.fifteenDays ?? defaults.fifteenDays,
          monthly: p.monthly ?? defaults.monthly,
          origOneTime: p.origOneTime ?? defaults.origOneTime,
          origWeekly: p.origWeekly ?? defaults.origWeekly,
          origFifteenDays: p.origFifteenDays ?? defaults.origFifteenDays,
          origMonthly: p.origMonthly ?? defaults.origMonthly,
        };
      }
    } catch {}
    return defaults;
  },

  async setMetaAdsPricing(pricing: {
    oneTime: number; weekly: number; fifteenDays: number; monthly: number;
    origOneTime: number; origWeekly: number; origFifteenDays: number; origMonthly: number;
  }): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { metaAdsPricing: pricing }, { merge: true });
  },

  async getBusinessOwnerPricing(): Promise<{ setupManage: number; oneTime: number }> {
    const defaults = { setupManage: 499, oneTime: 349 };
    try {
      let p: any = null;
      if (p) return {
        setupManage: p.setupManage ?? defaults.setupManage,
        oneTime: p.oneTime ?? defaults.oneTime,
      };
    } catch {}
    return defaults;
  },

  async setBusinessOwnerPricing(pricing: { setupManage: number; oneTime: number }): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { businessOwnerPricing: pricing }, { merge: true });
  },

  async getMetaAdsStock(): Promise<{
    oneTime: number; weekly: number; fifteenDays: number; monthly: number;
    boSetupManage: number; boOneTime: number;
  }> {
    const defaults = { oneTime: 0, weekly: 0, fifteenDays: 0, monthly: 0, boSetupManage: 0, boOneTime: 0 };
    try {
      let s: any = null;
      if (s) return {
        oneTime: s.oneTime ?? defaults.oneTime,
        weekly: s.weekly ?? defaults.weekly,
        fifteenDays: s.fifteenDays ?? defaults.fifteenDays,
        monthly: s.monthly ?? defaults.monthly,
        boSetupManage: s.boSetupManage ?? defaults.boSetupManage,
        boOneTime: s.boOneTime ?? defaults.boOneTime,
      };
    } catch {}
    return defaults;
  },

  async setMetaAdsStock(stock: {
    oneTime: number; weekly: number; fifteenDays: number; monthly: number;
    boSetupManage: number; boOneTime: number;
  }): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { metaAdsStock: stock }, { merge: true });
  },

  async getSocialLinks(): Promise<{ instagram: string; facebook: string; youtube: string; x: string; whatsapp: string }> {
    const defaults = { instagram: "", facebook: "", youtube: "", x: "", whatsapp: "" };
    try {
      let s: any = null;
      if (s) return {
        instagram: s.instagram ?? defaults.instagram,
        facebook: s.facebook ?? defaults.facebook,
        youtube: s.youtube ?? defaults.youtube,
        x: s.x ?? defaults.x,
        whatsapp: s.whatsapp ?? defaults.whatsapp,
      };
    } catch {}
    return defaults;
  },

  async getSupportEmail(): Promise<string> {
    try {
      const snap = await getDoc(doc(db, "settings", "general"));
      if (snap.exists()) return snap.data().supportEmail || "";
    } catch {}
    return "";
  },

  async setSupportEmail(email: string): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { supportEmail: email }, { merge: true });
  },

  async setSocialLinks(links: { instagram: string; facebook: string; youtube: string; x: string; whatsapp: string }): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { socialLinks: links }, { merge: true });
  },

  async getReferralCoins(): Promise<number> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      return snap.data().referralCoins ?? 50;
    }
    return 50;
  },

  async setReferralCoins(coins: number): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { referralCoins: coins }, { merge: true });
  },

  async getCoinToRupeeRate(): Promise<number> {
    const snap = await getDoc(doc(db, "settings", "general"));
    if (snap.exists()) {
      return snap.data().coinToRupeeRate ?? 10;
    }
    return 10;
  },

  async setCoinToRupeeRate(rate: number): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { coinToRupeeRate: rate }, { merge: true });
  },

  async getBOPricing(): Promise<{
    weekly: number; fifteenDays: number; monthly: number;
    origWeekly: number; origFifteenDays: number; origMonthly: number;
  }> {
    const defaults = {
      weekly: 499, fifteenDays: 849, monthly: 1499,
      origWeekly: 699, origFifteenDays: 1399, origMonthly: 2999,
    };
    try {
      const snap = await getDoc(doc(db, "settings", "general"));
      if (snap.exists()) {
        const p = snap.data().boPricing;
        if (p) return {
          weekly: p.weekly ?? defaults.weekly,
          fifteenDays: p.fifteenDays ?? defaults.fifteenDays,
          monthly: p.monthly ?? defaults.monthly,
          origWeekly: p.origWeekly ?? defaults.origWeekly,
          origFifteenDays: p.origFifteenDays ?? defaults.origFifteenDays,
          origMonthly: p.origMonthly ?? defaults.origMonthly,
        };
      }
    } catch {}
    return defaults;
  },

  async setBOPricing(pricing: {
    weekly: number; fifteenDays: number; monthly: number;
    origWeekly: number; origFifteenDays: number; origMonthly: number;
  }): Promise<void> {
    await setDoc(doc(db, "settings", "general"), { boPricing: pricing }, { merge: true });
  },

  async decrementMetaAdsStock(planKey: string): Promise<number> {
    const ref = doc(db, "settings", "general");
    return runTransaction(db, async (transaction) => {
      const snap = await transaction.get(ref);
      const data = snap.exists() ? snap.data() : {};
      const stock = data.metaAdsStock || {};
      const current = stock[planKey] ?? 0;
      if (current <= 0) return -1;
      const newCount = current - 1;
      transaction.update(ref, { [`metaAdsStock.${planKey}`]: newCount });
      return newCount;
    });
  },
};

export const Wallet = {
  async getTransactions(userId: string): Promise<WalletTransaction[]> {
    const q = query(collection(db, "walletTransactions"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const txns = snap.docs.map((d) => d.data() as WalletTransaction);
    txns.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return txns;
  },

  async getAllTransactions(): Promise<WalletTransaction[]> {
    const q = query(collection(db, "walletTransactions"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WalletTransaction);
  },

  async addTransaction(txn: Omit<WalletTransaction, "id">): Promise<WalletTransaction> {
    const id = genId();
    const transaction: WalletTransaction = { ...txn, id };
    await setDoc(doc(db, "walletTransactions", id), transaction);
    return transaction;
  },

  async addCoins(userId: string, coins: number): Promise<void> {
    const user = await Users.getById(userId);
    if (!user) return;
    const currentCoins = user.walletCoins || 0;
    await Users.update(userId, { walletCoins: currentCoins + coins });
  },

  async getBalance(userId: string): Promise<number> {
    const user = await Users.getById(userId);
    return user?.walletCoins || 0;
  },

  async getRupeeBalance(userId: string): Promise<number> {
    const user = await Users.getById(userId);
    return user?.walletBalance || 0;
  },

  async addRupees(userId: string, amount: number): Promise<void> {
    const user = await Users.getById(userId);
    if (!user) return;
    const currentBalance = user.walletBalance || 0;
    await Users.update(userId, { walletBalance: currentBalance + amount });
  },

  async redeemCoins(userId: string, coins: number): Promise<{ success: boolean; message: string }> {
    if (coins < 100) return { success: false, message: "Minimum 100 coins required to redeem" };
    if (coins % 100 !== 0) return { success: false, message: "Coins must be in multiples of 100" };

    const user = await Users.getById(userId);
    if (!user) return { success: false, message: "User not found" };

    const currentCoins = user.walletCoins || 0;
    if (currentCoins < coins) return { success: false, message: "Insufficient coins" };

    const rupees = (coins / 100) * 10;
    const currentBalance = user.walletBalance || 0;

    await Users.update(userId, {
      walletCoins: currentCoins - coins,
      walletBalance: currentBalance + rupees,
    });

    await Wallet.addTransaction({
      userId,
      type: "redemption",
      coins: -coins,
      amountRupees: rupees,
      description: `Redeemed ${coins} coins for \u20B9${rupees}`,
      createdAt: new Date().toISOString(),
    });

    return { success: true, message: `Successfully redeemed ${coins} coins for \u20B9${rupees}` };
  },
};

export const Earnings = {
  async create(data: Omit<EarningRecord, "id">): Promise<EarningRecord> {
    const id = genId();
    const record: EarningRecord = { ...data, id };
    await setDoc(doc(db, "earnings", id), record);
    return record;
  },

  async getByUser(userId: string): Promise<EarningRecord[]> {
    const q = query(collection(db, "earnings"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const records = snap.docs.map((d) => d.data() as EarningRecord);
    records.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return records;
  },

  async checkAndAwardReferralReward(userId: string, depositAmount: number): Promise<void> {
    if (depositAmount < 500) return;

    const user = await Users.getById(userId);
    if (!user) return;
    if (user.referralRewardGiven) return;
    if (!user.referredBy) return;

    const referrer = await Users.getByUniqueId(user.referredBy);
    if (!referrer) return;
    if (referrer.id === userId) return;

    await Users.update(userId, { referralRewardGiven: true });

    const rewardAmount = 20;
    const now = new Date().toISOString();

    await Wallet.addRupees(userId, rewardAmount);
    await Wallet.addTransaction({
      userId,
      type: "welcome_bonus",
      coins: 0,
      amountRupees: rewardAmount,
      description: `Welcome bonus \u2013 First deposit of \u20B9${depositAmount}`,
      createdAt: now,
    });

    await Notifications.create({
      user_id: userId,
      title: "Welcome Bonus Received!",
      message: `Congratulations! You've received a Welcome Bonus of \u20B9${rewardAmount} for your first deposit of \u20B9${depositAmount}. The bonus has been added to your wallet.`,
      type: "wallet_update",
      order_id: "",
    });

    await Wallet.addRupees(referrer.id, rewardAmount);
    await Wallet.addTransaction({
      userId: referrer.id,
      type: "referral_bonus",
      coins: 0,
      amountRupees: rewardAmount,
      description: `Referral bonus \u2013 ${user.name} made first deposit`,
      sourceUserId: userId,
      createdAt: now,
    });

    await Notifications.create({
      user_id: referrer.id,
      title: "Referral Bonus Received!",
      message: `Great news! You've earned a Referral Bonus of \u20B9${rewardAmount} because ${user.name} made their first deposit. The bonus has been added to your wallet.`,
      type: "wallet_update",
      order_id: "",
    });
  },

  async distributeCommissions(buyerUserId: string, orderId: string, purchaseAmount: number): Promise<void> {

    const commissionRates = [0.05, 0.025, 0.01];
    let currentUserId = buyerUserId;

    const buyer = await Users.getById(buyerUserId);
    const buyerName = buyer?.name || "A user";

    for (let level = 0; level < 3; level++) {
      const currentUser = await Users.getById(currentUserId);
      if (!currentUser?.referredBy) break;

      const sponsor = await Users.getByUniqueId(currentUser.referredBy);
      if (!sponsor || sponsor.id === buyerUserId) {
        currentUserId = sponsor?.id || "";
        continue;
      }

      const commission = Math.round(purchaseAmount * commissionRates[level] * 100) / 100;
      if (commission <= 0) {
        currentUserId = sponsor.id;
        continue;
      }

      await Wallet.addRupees(sponsor.id, commission);
      await Wallet.addTransaction({
        userId: sponsor.id,
        type: "level_commission",
        coins: 0,
        amountRupees: commission,
        description: `L${level + 1} commission from ${buyerName}'s purchase`,
        sourceUserId: buyerUserId,
        orderId,
        createdAt: new Date().toISOString(),
      });
      await Earnings.create({
        userId: sponsor.id,
        fromUserId: buyerUserId,
        fromUserName: buyerName,
        level: level + 1,
        amount: commission,
        orderId,
        type: "level_commission",
        createdAt: new Date().toISOString(),
      });

      currentUserId = sponsor.id;
    }
  },
};

export const Referrals = {
  generateCode(userId: string): string {
    const base = userId.substring(0, 4).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `NEX${base}${rand}`;
  },

  async getByCode(code: string): Promise<UserProfile | null> {
    if (!code) return null;
    const upperCode = code.toUpperCase().trim();
    const q = query(collection(db, "users"), where("referralCode", "==", upperCode));
    const snap = await getDocs(q);
    return snap.empty ? null : (snap.docs[0].data() as UserProfile);
  },

};

export const Withdrawals = {
  async create(data: Omit<WithdrawalRequest, "id" | "createdAt" | "updatedAt">): Promise<WithdrawalRequest> {
    const id = genId();
    const withdrawal: WithdrawalRequest = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "withdrawals", id), withdrawal);
    return withdrawal;
  },

  async getById(id: string): Promise<WithdrawalRequest | null> {
    const docSnap = await getDoc(doc(db, "withdrawals", id));
    return docSnap.exists() ? (docSnap.data() as WithdrawalRequest) : null;
  },

  async getAll(): Promise<WithdrawalRequest[]> {
    const q = query(collection(db, "withdrawals"), orderBy("createdAt", "desc"), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WithdrawalRequest);
  },

  async getByUser(userId: string): Promise<WithdrawalRequest[]> {
    const q = query(collection(db, "withdrawals"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const w = snap.docs.map((d) => d.data() as WithdrawalRequest);
    w.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return w;
  },

  async hasPendingWithdrawal(userId: string): Promise<boolean> {
    const q = query(
      collection(db, "withdrawals"),
      where("userId", "==", userId),
      where("status", "==", "pending")
    );
    const snap = await getDocs(q);
    return !snap.empty;
  },

  async updateStatus(id: string, status: "approved" | "failed"): Promise<WithdrawalRequest | null> {
    const now = new Date().toISOString();
    const ref = doc(db, "withdrawals", id);
    await updateDoc(ref, { status, updatedAt: now });
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as WithdrawalRequest) : null;
  },

  async refund(withdrawal: WithdrawalRequest): Promise<void> {
    await Wallet.addRupees(withdrawal.userId, withdrawal.amount);
    await Wallet.addTransaction({
      userId: withdrawal.userId,
      type: "withdrawal_refund",
      coins: 0,
      amountRupees: withdrawal.amount,
      description: `Withdrawal refund - \u20B9${withdrawal.amount}`,
      createdAt: new Date().toISOString(),
    });
  },
};

export interface ExpenseData {
  id: string;
  title: string;
  amount: number;
  category: string;
  createdAt: string;
}

export const Expenses = {
  async create(data: Omit<ExpenseData, "id">): Promise<ExpenseData> {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const expense: ExpenseData = { id, ...data };
    await setDoc(doc(db, "expenses", id), expense);
    return expense;
  },

  async getAll(): Promise<ExpenseData[]> {
    const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ExpenseData);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "expenses", id));
  },

  async update(id: string, data: Partial<ExpenseData>): Promise<void> {
    await updateDoc(doc(db, "expenses", id), data);
  },
};

export interface ExtraEarningData {
  id: string;
  title: string;
  amount: number;
  category: string;
  createdAt: string;
}

export const ExtraEarnings = {
  async create(data: Omit<ExtraEarningData, "id">): Promise<ExtraEarningData> {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const earning: ExtraEarningData = { id, ...data };
    await setDoc(doc(db, "extraEarnings", id), earning);
    return earning;
  },

  async getAll(): Promise<ExtraEarningData[]> {
    const q = query(collection(db, "extraEarnings"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ExtraEarningData));
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "extraEarnings", id));
  },

  async update(id: string, data: Partial<ExtraEarningData>): Promise<void> {
    await updateDoc(doc(db, "extraEarnings", id), data);
  },
};

export const PushTokens = {
  async save(userId: string, token: string, platform: string): Promise<void> {
    await setDoc(doc(db, "pushTokens", token), { userId, token, platform });
  },

  async remove(token: string): Promise<void> {
    await deleteDoc(doc(db, "pushTokens", token));
  },

  async getByUser(userId: string): Promise<string[]> {
    const q = query(collection(db, "pushTokens"), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().token);
  },
};

export const WalletOrders = {
  async create(data: Omit<WalletOrder, "id">): Promise<WalletOrder> {
    const id = genId();
    const order: WalletOrder = { ...data, id };
    await setDoc(doc(db, "walletOrders", id), order);
    return order;
  },

  async getById(id: string): Promise<WalletOrder | null> {
    const snap = await getDoc(doc(db, "walletOrders", id));
    return snap.exists() ? (snap.data() as WalletOrder) : null;
  },

  async getAll(): Promise<WalletOrder[]> {
    const snap = await getDocs(collection(db, "walletOrders"));
    const orders = snap.docs.map((d) => d.data() as WalletOrder);
    orders.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return orders;
  },

  async getByUser(userId: string): Promise<WalletOrder[]> {
    const q = query(collection(db, "walletOrders"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const orders = snap.docs.map((d) => d.data() as WalletOrder);
    orders.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return orders;
  },

  async updateStatus(id: string, status: WalletOrder["status"]): Promise<void> {
    await updateDoc(doc(db, "walletOrders", id), { status });
  },

  async updateUtr(id: string, utr: string): Promise<void> {
    await updateDoc(doc(db, "walletOrders", id), { utr, status: "verification_pending" });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "walletOrders", id));
  },
};

export interface BusinessOwnerData {
  id: string;
  userId: string;
  businessName: string;
  ownerName: string;
  contactNumber: string;
  email: string;
  location: string;
  website: string;
  socialLinks: string;
  businessType: string;
  industry: string;
  yearsInBusiness: string;
  sellMode: string;
  usp: string;
  targetAgeRange: string;
  targetGender: string;
  targetLocation: string;
  audienceType: string;
  problemSolved: string;
  ranAdsBefore: boolean;
  platformsUsed: string[];
  monthlyAdBudget: string;
  adGoal: string;
  creativesReady: boolean;
  averagePrice: string;
  profitMargin: string;
  currentMonthlySales: string;
  paymentGatewaySetup: boolean;
  createdAt: string;
}

export const BusinessOwners = {
  async create(data: Omit<BusinessOwnerData, "id" | "createdAt">): Promise<BusinessOwnerData> {
    const id = genId();
    const entry: BusinessOwnerData = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "businessOwners", id), entry);
    return entry;
  },

  async getAll(): Promise<BusinessOwnerData[]> {
    const snap = await getDocs(collection(db, "businessOwners"));
    return snap.docs.map((d) => d.data() as BusinessOwnerData);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "businessOwners", id));
  },

  async getByUser(userId: string): Promise<BusinessOwnerData[]> {
    const q = query(collection(db, "businessOwners"), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BusinessOwnerData);
  },
};

export async function deleteUserAccount(userId: string): Promise<void> {
  const errors: string[] = [];

  const user = await Users.getById(userId);
  const userEmail = user?.email || "";

  const userCollections = [
    { col: "walletTransactions", field: "userId" },
    { col: "earnings", field: "userId" },
    { col: "notifications", field: "user_id" },
    { col: "withdrawals", field: "userId" },
    { col: "walletOrders", field: "userId" },
    { col: "pushTokens", field: "userId" },
    { col: "expenses", field: "userId" },
    { col: "extraEarnings", field: "userId" },
  ];

  async function deleteByQuery(col: string, field: string, value: string) {
    const q = query(collection(db, col), where(field, "==", value));
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  for (const { col, field } of userCollections) {
    try {
      await deleteByQuery(col, field, userId);
    } catch (e: any) {
      errors.push(`${col}: ${e.message || e}`);
    }
  }

  try {
    await deleteByQuery("myNetwork", "ownerId", userId);
    await deleteByQuery("myNetwork", "memberId", userId);
  } catch (e: any) {
    errors.push(`myNetwork: ${e.message || e}`);
  }

  if (userEmail) {
    try {
      await deleteByQuery("bookings", "email", userEmail);
    } catch (e: any) {
      errors.push(`bookings: ${e.message || e}`);
    }
    try {
      await deleteByQuery("subRequests", "userEmail", userEmail);
    } catch (e: any) {
      errors.push(`subRequests: ${e.message || e}`);
    }
  }

  try {
  } catch (e: any) {
    errors.push(`chats: ${e.message || e}`);
  }

  try {
  } catch (e: any) {
    errors.push(`orders: ${e.message || e}`);
  }

  await Users.remove(userId);
}

export async function resetAllData(): Promise<{ deleted: number; errors: string[] }> {
  const collectionsToDelete = [
    "users", "orders", "walletTransactions", "earnings", "myNetwork",
    "notifications", "chats", "withdrawals", "walletOrders", "bookings",
    "contacts", "pushTokens", "subRequests", "businessOwners", "expenses",
    "extraEarnings", "counters",
  ];
  let deleted = 0;
  const errors: string[] = [];

  function getDocId(d: any): string | null {
    return d.id || d._docId || d.chatId || d.messageId || null;
  }

  for (const col of collectionsToDelete) {
    try {
    } catch (err: any) {
      errors.push(`${col}: ${err.message || "unknown error"}`);
    }
  }

  return { deleted, errors };
}

export async function getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
  return Wallet.getTransactions(userId);
}

export async function atomicPurchase({
  userId,
  amount,
  orderData,
  description,
}: {
  userId: string;
  amount: number;
  orderData: any;
  description: string;
}) {
  const order = await Orders.create(orderData);
  await Wallet.addRupees(userId, -amount);
  await Wallet.addTransaction({
    userId,
    type: "deduction",
    coins: 0,
    amountRupees: -amount,
    description,
    orderId: order.id,
    createdAt: new Date().toISOString(),
  });
  return order;
}

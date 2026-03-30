import { z } from "zod";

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
  firstPurchaseDone?: boolean;
  referralCode?: string;
  profilePhoto?: string;
  sponsorId?: string;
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

export interface BusinessOwnerData {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  businessName: string;
  businessType: string;
  phone: string;
  videoUrl?: string;
  description?: string;
  status: string;
  createdAt: string;
}

export interface ExpenseData {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  createdAt: string;
}

export interface ExtraEarningData {
  id: string;
  userId: string;
  title: string;
  amount: number;
  source: string;
  date: string;
  createdAt: string;
}

export interface MetaAdsPricing {
  oneTime: number;
  weekly: number;
  fifteenDays: number;
  monthly: number;
  origOneTime: number;
  origWeekly: number;
  origFifteenDays: number;
  origMonthly: number;
}

export interface BOPricing {
  weekly: number;
  fifteenDays: number;
  monthly: number;
  origWeekly: number;
  origFifteenDays: number;
  origMonthly: number;
}

export interface UpiSettings {
  upiId: string;
  upiName: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string;
  duration?: string | null;
  status?: string | null;
  image?: string | null;
  icon?: string;
  isPremium?: boolean;
  isPopular?: boolean;
}

export interface SubscriptionApp {
  id: string;
  name: string;
  description: string;
  price: string;
  icon: string;
  color: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export const insertServiceSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  price: z.string(),
  duration: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
  image: z.string().nullable().optional(),
});

export const insertOrderSchema = z.object({
  user_id: z.string().min(1),
  user_name: z.string().min(1),
  user_email: z.string().min(1),
  service_name: z.string().min(1),
  plan: z.string().min(1),
  price: z.string(),
  status: z.string().optional(),
  details: z.string().nullable().optional(),
  customer_phone: z.string().nullable().optional(),
});

export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

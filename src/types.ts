export interface UserProfile {
  name: string;
  phone: string;
  businessName: string;
  email: string;
  imageUrl: string;
  pinCode: string;
  isPremium: boolean;
  isAdmin?: boolean;
  language: 'BN' | 'EN';
  darkMode: boolean;
  role?: 'OWNER' | 'EMPLOYEE';
  employeePin?: string;
  smsEnabled?: boolean;
  smsApiKey?: string;
  smsSenderId?: string;
  smsGatewayType?: 'GREENWEB' | 'BULKSMS' | 'SMSALERT';
  themeColor?: 'EMERALD' | 'BLUE' | 'INDIGO' | 'ORANGE' | 'SLATE';
  activeLedger?: 'PERSONAL' | 'BUSINESS';
  visibleWidgets?: string[];
}

export interface SummaryData {
  totalDeyna: number; // দেনা
  totalPawna: number; // পাওনা
  totalSavings: number; // সঞ্চয়
  cashIn: number;
  cashOut: number;
  totalBalance: number;
  currentMonthBalance: number;
  lastMonthBalance: number;
  totalBuy?: number; // কেনা
  totalSell?: number; // বেচা
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  folder?: string;
}

export interface BankAccount {
  id: string;
  name: string; // যেমন: জনতা ব্যাংক
  accountNumber: string;
  address: string;
  balance: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date: string; // DD/MM/YYYY
  category: string;
}

export interface BuySellRecord {
  id: string;
  itemName: string;
  amount: number;
  type: 'BUY' | 'SELL';
  date: string; // DD/MM/YYYY
  quantity: string;
  costPrice?: number;
  profit?: number;
  category?: string;
  barcode?: string;
  supplierName?: string;
  customerName?: string;
  customerPhone?: string;
  discount?: number;
  paidAmount?: number;
  dueAmount?: number;
  changeAmount?: number;
  totalOriginalAmount?: number;
  isDuePaid?: boolean;
  duePayments?: { date: string; amount: number; note?: string }[];
}

export interface DebtorCreditor {
  id: string;
  userId: string;
  name: string;
  phone: string;
  address: string;
  imageUrl?: string;
  relation?: string; // সম্পর্ক
  pawna: number; // আমরা পাবো
  deyna: number; // আমরা দেবো
  contactType?: 'PAWNA' | 'DEYNA';
  payments: { date: string; amount: number; description: string; memoImage?: string; isPayment?: boolean; type?: 'PAWNA' | 'ADAY' | 'DEYNA' | 'PORISHODH' }[];
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
}

export interface Alarm {
  id: string;
  time: string;
  note: string;
  enabled: boolean;
  repeat: string[]; // ['Sat', 'Sun', etc.]
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  quantity?: string;
  price?: number;
}

export interface RentRecord {
  id: string;
  month: string; // e.g. "জানুয়ারি ২০২৬"
  paidAmount: number;
  dueAmount: number;
  advanceAmount: number;
  paymentDate: string;
  note: string;
}

export interface ElectricityBill {
  id: string;
  month: string; // e.g. "জানুয়ারি ২০২৬"
  amount: number;
  paymentDate: string;
  isPaid: boolean;
  prevReading?: number;
  currReading?: number;
  unitRate?: number;
  otherCharges?: number;
  isSubMeter?: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string; // e.g. "টি", "কেজি"
  costPrice: number;
  sellPrice: number;
  dateAdded: string;
  category?: string;
  barcode?: string;
  supplierName?: string;
  minPrice?: number;
  soldQuantity?: number;
  alertThreshold?: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageBg: string; // Gradient description
  imageUrl?: string; // New field for banner image
  createdAt?: number;
}

export type ActiveScreen =
  | 'HOME'
  | 'DEYNA_PAWNA'
  | 'BUDGET'
  | 'SAVINGS'
  | 'INCOME_EXPENSE'
  | 'FARDD'
  | 'NOTEBOOK'
  | 'MARKET_CALC'
  | 'ALARM'
  | 'CALCULATOR'
  | 'BUY_SELL'
  | 'SETTINGS'
  | 'PROFILE'
  | 'ADMIN'
  | 'PRIVACY_POLICY'
  | 'CUSTOMER_PORTAL'
  | 'SHOP_BUSINESS'
  | 'PREMIUM';

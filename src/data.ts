import {
  UserProfile,
  Note,
  BankAccount,
  Transaction,
  DebtorCreditor,
  Budget,
  Alarm,
  ChecklistItem,
  Banner,
} from './types';

export const INITIAL_PROFILE: UserProfile = {
  name: 'নতুন ব্যবহারকারী',
  phone: '',
  businessName: 'আমার খাতা',
  email: '',
  imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', // Beautiful modern avatar placeholder
  pinCode: '',
  isPremium: true,
  language: 'BN',
  darkMode: false,
  themeColor: 'EMERALD',
  activeLedger: 'PERSONAL',
  visibleWidgets: ['summary', 'rent'],
};

export const INITIAL_NOTES: Note[] = [];

export const INITIAL_BANKS: BankAccount[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_DEBTORS_CREDITORS: DebtorCreditor[] = [];

export const INITIAL_BUDGETS: Budget[] = [];

export const INITIAL_ALARMS: Alarm[] = [];

export const INITIAL_CHECKLIST: ChecklistItem[] = [];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'bn1',
    title: 'বাজেট টিপস',
    subtitle: 'সঠিক বাজেটই সঞ্চয়ের প্রথম ধাপ। হিসাব রাখুন প্রতি দিন।',
    imageBg: 'from-[#25A55B] to-[#1F884B]',
  },
  {
    id: 'bn2',
    title: 'স্বয়ংক্রিয় বাজার ক্যালকুলেটর',
    subtitle: 'উন্নত ফীচার সহ ১ কেজির দাম লিখুন এবং মুহূর্তে মোট দাম দেখে নিন।',
    imageBg: 'from-[#25A55B] to-[#1F884B]',
  },
  {
    id: 'bn3',
    title: 'নিরাপদ ক্লাউড ব্যাকআপ',
    subtitle: 'আপনার হিসাব কখনো হারাবে না। যেকোনো ডিভাইসে ইনস্ট্যান্ট সিঙ্ক করুন।',
    imageBg: 'from-[#25A55B] to-[#1F884B]',
  },
];

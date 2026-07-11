import React, { useState, useEffect } from 'react';
import { 
  Home, DollarSign, BarChart3, Bell, User, X, ChevronRight, Sparkles, 
  MessageSquare, Smartphone, Volume2, Landmark, HelpCircle, 
  Menu, Info, Eye, ArrowRight, AppWindow, ShieldAlert, Calculator
} from 'lucide-react';

import { 
  UserProfile, Note, BankAccount, Transaction, 
  DebtorCreditor, Budget, Alarm, ChecklistItem, 
  Banner, ActiveScreen, SummaryData, BuySellRecord, RentRecord, ElectricityBill, InventoryItem 
} from '../types';

import { 
  INITIAL_PROFILE, INITIAL_NOTES, INITIAL_BANKS, 
  INITIAL_TRANSACTIONS, INITIAL_DEBTORS_CREDITORS, 
  INITIAL_BUDGETS, INITIAL_ALARMS, INITIAL_CHECKLIST, 
  INITIAL_BANNERS 
} from '../data';

import { playClickSound, toBengaliDigit } from '../utils';
import { uploadBackupToDrive, fetchBackupFromDrive, HisebiBackupData } from '../utils/googleDriveService';

// Import Firebase auth and services
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot, query, doc } from 'firebase/firestore';
import { 
  getOrCreateUserProfile, saveUserProfile,
  addNoteDoc, deleteNoteDoc, updateNoteDoc,
  addTransactionDoc, deleteTransactionDoc,
  addAccountDoc, deleteAccountDoc,
  addDebtorDoc, deleteDebtorDoc, updateDebtorDoc,
  addBudgetDoc, updateBudgetLimitDoc, deleteBudgetDoc,
  addAlarmDoc, updateAlarmDoc, deleteAlarmDoc,
  addChecklistDoc, updateChecklistDoc, deleteChecklistDoc,
  addRentPaymentDoc, deleteRentPaymentDoc,
  addUtilityBillDoc, deleteUtilityBillDoc,
  addInventoryStockDoc, deleteInventoryStockDoc,
  addBuySellRecordDoc, deleteBuySellRecordDoc,
  subscribeToCollection, subscribeToProfile, testFirestoreConnection
} from '../firebaseService';

// Import Screen Views
import HomeDashboard from './HomeDashboard';
import MarketCalculator from './MarketCalculator';
import NotebookScreen from './NotebookScreen';
import BuySellScreen from './BuySellScreen';
import IncomeExpenseScreen from './IncomeExpenseScreen';
import SavingsScreen from './SavingsScreen';
import DebtsScreen from './DebtsScreen';
import BudgetScreen from './BudgetScreen';
import AlarmScreen from './AlarmScreen';
import StandardCalculator from './StandardCalculator';
import SettingsScreen from './SettingsScreen';
import AuthScreen from './AuthScreen';
import FarddScreen from './FarddScreen';
import ShopBusinessScreen from './ShopBusinessScreen';
import AdminPanel from './AdminPanel';
import ProfileScreen from './ProfileScreen';

interface PhoneEmulatorProps {
  externalNotiMsg: string | null;
  onClearExternalNoti: () => void;
  isVip: boolean;
  onToggleVip: () => void;
  resetTrigger: number;
  isEmulatorMode?: boolean;
}

export default function PhoneEmulator({
  externalNotiMsg,
  onClearExternalNoti,
  isVip,
  onToggleVip,
  resetTrigger,
  isEmulatorMode = true,
}: PhoneEmulatorProps) {
  
  // Core Real-time Auth and Integration States
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hisebi_auth_uid') !== null;
    } catch {
      return false;
    }
  });
  const [currentScreen, setCurrentScreen] = useState<ActiveScreen>('HOME');
  const [shopBusinessTab, setShopBusinessTab] = useState<'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics'>('rent');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('hisebi_auth_uid');
    } catch {
      return null;
    }
  });
  const [syncStatus, setSyncStatus] = useState<'IDLE' | 'SYNCING' | 'ERROR'>('IDLE');
  const [syncError, setSyncError] = useState<string | null>(null);

  // Google Drive Integration States
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isDriveSyncing, setIsDriveSyncing] = useState<boolean>(false);
  const [lastDriveSync, setLastDriveSync] = useState<string | null>(null);

  // Core Synced Data Stores
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [banks, setBanks] = useState<BankAccount[]>(INITIAL_BANKS);
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('hisebi_transactions');
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });
  
  useEffect(() => {
    localStorage.setItem('hisebi_transactions', JSON.stringify(transactions));
  }, [transactions]);
  const [debtors, setDebtors] = useState<DebtorCreditor[]>(INITIAL_DEBTORS_CREDITORS);
  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [alarms, setAlarms] = useState<Alarm[]>(INITIAL_ALARMS);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [rentRecords, setRentRecords] = useState<RentRecord[]>([]);
  const [utilityBills, setUtilityBills] = useState<ElectricityBill[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [buySellRecords, setBuySellRecords] = useState<BuySellRecord[]>([
    { id: 'bs1', itemName: 'খাতা', amount: 80, type: 'BUY', date: '04/02/2025', quantity: '২০ টি' },
    { id: 'bs2', itemName: 'কলম', amount: 800, type: 'SELL', date: '04/02/2025', quantity: '০৫ টি' },
    { id: 'bs3', itemName: 'কলম', amount: 10, type: 'BUY', date: '04/02/2025', quantity: '১ টি' },
  ]);

  // Local simulated push notifications list
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const [internalResetTrigger, setInternalResetTrigger] = useState(0);

  // Online/Offline network state simulation
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('hisebi_online_simulated');
      return saved ? JSON.parse(saved) : navigator.onLine;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    localStorage.setItem('hisebi_online_simulated', JSON.stringify(isOnline));
  }, [isOnline]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // AdMob integration states
  const [admobConfig, setAdmobConfig] = useState({
    enabled: true,
    appId: 'ca-app-pub-3940256099942544~3347511713',
    bannerUnitId: 'ca-app-pub-3940256099942544/6300978111',
    interstitialUnitId: 'ca-app-pub-3940256099942544/1033173712',
    adInterval: 5,
    houseAdImageUrl: 'https://img.freepik.com/free-vector/special-offer-modern-banner-template_23-2148231267.jpg',
    houseAdRedirectUrl: 'https://play.google.com'
  });
  const [adClickCount, setAdClickCount] = useState(0);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [interstitialCountdown, setInterstitialCountdown] = useState(5);

  useEffect(() => {
    try {
      const unsubscribe = onSnapshot(doc(db, 'banners', 'admob_config'), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setAdmobConfig({
            enabled: data.enabled !== false,
            appId: data.appId || 'ca-app-pub-3940256099942544~3347511713',
            bannerUnitId: data.bannerUnitId || 'ca-app-pub-3940256099942544/6300978111',
            interstitialUnitId: data.interstitialUnitId || 'ca-app-pub-3940256099942544/1033173712',
            adInterval: data.adInterval !== undefined ? data.adInterval : 5,
            houseAdImageUrl: data.houseAdImageUrl || 'https://img.freepik.com/free-vector/special-offer-modern-banner-template_23-2148231267.jpg',
            houseAdRedirectUrl: data.houseAdRedirectUrl || 'https://play.google.com'
          });
        }
      });
      return unsubscribe;
    } catch (err) {
      console.error("AdMob config read error:", err);
    }
  }, []);

  // Interstitial countdown ticker
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showInterstitial && interstitialCountdown > 0) {
      timer = setTimeout(() => {
        setInterstitialCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [showInterstitial, interstitialCountdown]);

  // Trigger AdMob Interstitial on Screen Navigation
  useEffect(() => {
    if (currentScreen !== 'HOME' && currentScreen !== 'ADMIN') {
      triggerAdmobInterstitial();
    }
  }, [currentScreen]);

  const triggerAdmobInterstitial = () => {
    if (isVip || !isAuthenticated || !admobConfig.enabled || !isOnline) return;
    
    const nextCount = adClickCount + 1;
    setAdClickCount(nextCount);
    
    if (nextCount >= admobConfig.adInterval) {
      setAdClickCount(0);
      setInterstitialCountdown(5);
      setShowInterstitial(true);
    }
  };

  // Dynamic public banners from Firestore (cached in localStorage)
  const [banners, setBanners] = useState<Banner[]>(() => {
    try {
      const saved = localStorage.getItem('hisebi_banners');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Entry Popup Notification state
  const [showEntryPopup, setShowEntryPopup] = useState<boolean>(false);
  const [entryPopupImage, setEntryPopupImage] = useState<string | null>(null);
  const [entryPopupTitle, setEntryPopupTitle] = useState<string>('স্বাগতম! 🎉');
  const [entryPopupSubtitle, setEntryPopupSubtitle] = useState<string>('লেনদেন ডায়েরী অ্যাপে আপনাকে স্বাগতম। নিরাপদে ও সহজে আপনার ব্যবসার সকল হিসাব রাখুন ডিজিটাল খাতায়।');
  const [hasShownEntryPopup, setHasShownEntryPopup] = useState<boolean>(false);
  const [lastBannerId, setLastBannerId] = useState<string | null>(null);

  // Initialize and register Firebase Auth and Live Sync streams
  useEffect(() => {
    testFirestoreConnection();

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        setIsAuthenticated(true);
        localStorage.setItem('hisebi_auth_uid', user.uid);
        setSyncStatus('SYNCING');
        setSyncError(null);

        try {
          const userProf = await getOrCreateUserProfile(user.uid, user.displayName || 'সম্মানিত হিসাবরক্ষক');
          let finalProfile = userProf;
          if ((user.email === 'rupshamediacenter@gmail.com' || user.email === 'fnusaib@gmail.com') && userProf.isAdmin !== true) {
              finalProfile = { ...userProf, isAdmin: true };
              await saveUserProfile(user.uid, finalProfile);
          }
          if (!userProf.email && user.email) {
              finalProfile = { ...finalProfile, email: user.email };
              await saveUserProfile(user.uid, finalProfile);
          }
          setProfile(finalProfile);
          setSyncStatus('IDLE');
        } catch (err: any) {
          console.error("Profile load issue:", err);
          setSyncError("প্রোফাইল লোড করা সম্ভব হয়নি।");
          setSyncStatus('ERROR');
        }

        // Live high-speed streams from Firestore
        const unsubNotes = subscribeToCollection<Note>(user.uid, 'notes', (retrieved) => {
          setNotes(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubTx = subscribeToCollection<Transaction>(user.uid, 'transactions', (retrieved) => {
          setTransactions(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubBanks = subscribeToCollection<BankAccount>(user.uid, 'accounts', (retrieved) => {
          setBanks(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubDebtors = subscribeToCollection<DebtorCreditor>(user.uid, 'debts', (retrieved) => {
          setDebtors(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubBudgets = subscribeToCollection<Budget>(user.uid, 'budgets', (retrieved) => {
          setBudgets(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubAlarms = subscribeToCollection<Alarm>(user.uid, 'alarms', (retrieved) => {
          setAlarms(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubChecklist = subscribeToCollection<ChecklistItem>(user.uid, 'checklist', (retrieved) => {
          setChecklist(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubRent = subscribeToCollection<RentRecord>(user.uid, 'rent_payments', (retrieved) => {
          setRentRecords(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubUtility = subscribeToCollection<ElectricityBill>(user.uid, 'utility_bills', (retrieved) => {
          setUtilityBills(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubInventory = subscribeToCollection<InventoryItem>(user.uid, 'inventory_stocks', (retrieved) => {
          setInventoryItems(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubBuySell = subscribeToCollection<BuySellRecord>(user.uid, 'buy_sell_records', (retrieved) => {
          setBuySellRecords(retrieved || []);
        }, (err) => setSyncError(err.message));

        const unsubProfile = subscribeToProfile(user.uid, (updatedProfile) => {
          if (updatedProfile) {
            setProfile(updatedProfile);
          }
        }, (err) => setSyncError(err.message));

        return () => {
          unsubNotes();
          unsubTx();
          unsubBanks();
          unsubDebtors();
          unsubBudgets();
          unsubAlarms();
          unsubChecklist();
          unsubRent();
          unsubUtility();
          unsubInventory();
          unsubBuySell();
          unsubProfile();
        };
      } else {
        setUserId((currentUid) => {
          if (currentUid && currentUid.startsWith('guest_local_')) {
            // Keep guest session
            return currentUid;
          }
          
          setIsAuthenticated(false);
          setProfile(INITIAL_PROFILE);
          setNotes(INITIAL_NOTES);
          setBanks(INITIAL_BANKS);
          setTransactions(INITIAL_TRANSACTIONS);
          setDebtors(INITIAL_DEBTORS_CREDITORS);
          setBudgets(INITIAL_BUDGETS);
          setAlarms(INITIAL_ALARMS);
          setChecklist(INITIAL_CHECKLIST);
          setRentRecords([]);
          setUtilityBills([]);
          setInventoryItems([]);
          setBuySellRecords([
            { id: 'bs1', itemName: 'খাতা', amount: 80, type: 'BUY', date: '04/02/2025', quantity: '২০ টি' },
            { id: 'bs2', itemName: 'কলম', amount: 800, type: 'SELL', date: '04/02/2025', quantity: '০৫ টি' },
            { id: 'bs3', itemName: 'কলম', amount: 10, type: 'BUY', date: '04/02/2025', quantity: '১ টি' },
          ]);
          localStorage.removeItem('hisebi_auth_uid');
          return null;
        });
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Monitor resetting triggers from Admin panel
  useEffect(() => {
    if (resetTrigger > 0 || internalResetTrigger > 0) {
      if (userId) {
        // If logged in with Firebase, sync back to local defaults in Cloud Database
        INITIAL_NOTES.forEach(note => addNoteDoc(userId, note).catch(console.error));
        INITIAL_BANKS.forEach(bank => addAccountDoc(userId, bank).catch(console.error));
        INITIAL_TRANSACTIONS.forEach(tx => addTransactionDoc(userId, tx).catch(console.error));
        INITIAL_DEBTORS_CREDITORS.forEach(d => addDebtorDoc(userId, d).catch(console.error));
        INITIAL_BUDGETS.forEach(b => addBudgetDoc(userId, b).catch(console.error));
        INITIAL_ALARMS.forEach(al => addAlarmDoc(userId, al).catch(console.error));
        INITIAL_CHECKLIST.forEach(item => addChecklistDoc(userId, item).catch(console.error));
        saveUserProfile(userId, INITIAL_PROFILE).catch(console.error);
      } else {
        setProfile(INITIAL_PROFILE);
        setNotes(INITIAL_NOTES);
        setBanks(INITIAL_BANKS);
        setTransactions(INITIAL_TRANSACTIONS);
        setDebtors(INITIAL_DEBTORS_CREDITORS);
        setBudgets(INITIAL_BUDGETS);
        setAlarms(INITIAL_ALARMS);
        setChecklist(INITIAL_CHECKLIST);
        setRentRecords([]);
        setUtilityBills([]);
        setInventoryItems([]);
      }
      setCurrentScreen('HOME');
    }
  }, [resetTrigger, userId]);

  // Handle external push notifications triggered by Admin Panel
  useEffect(() => {
    if (externalNotiMsg) {
      setActiveNotification(externalNotiMsg);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // High pitch notification D5
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);

      const timer = setTimeout(() => {
        setActiveNotification(null);
        onClearExternalNoti();
      }, 5000); // hides after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [externalNotiMsg]);

  // Intercept BUY_SELL screen and redirect to SHOP_BUSINESS screen with buy_sell active tab
  useEffect(() => {
    if (currentScreen === 'BUY_SELL') {
      setShopBusinessTab('buy_sell');
      setCurrentScreen('SHOP_BUSINESS');
    }
  }, [currentScreen]);

  // Load global promotional banners dynamically in real-time
  useEffect(() => {
    try {
      const q = query(collection(db, 'banners'));
      const unsubscribeBanners = onSnapshot(q, (snapshot) => {
        const fetchedBanners: Banner[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          let createdAtMillis = Date.now();
          if (data.createdAt) {
            if (typeof data.createdAt.toMillis === 'function') {
              createdAtMillis = data.createdAt.toMillis();
            } else if (data.createdAt.seconds) {
              createdAtMillis = data.createdAt.seconds * 1000;
            } else if (typeof data.createdAt === 'string' || typeof data.createdAt === 'number') {
              createdAtMillis = new Date(data.createdAt).getTime();
            }
          }
          
          fetchedBanners.push({
            id: doc.id,
            title: data.title || 'বিজ্ঞপ্তি',
            subtitle: data.subtitle || 'লেনদেন ডায়েরী আপডেট',
            imageUrl: data.url,
            imageBg: 'from-emerald-500 to-emerald-700',
            createdAt: createdAtMillis
          });
        });

        // Sort by createdAt descending (newest first)
        fetchedBanners.sort((a, b) => {
          const timeA = a.createdAt || 0;
          const timeB = b.createdAt || 0;
          return timeB - timeA;
        });

        // Filter: ONLY banners with a valid image URL
        const finalBanners = fetchedBanners.filter(b => b.imageUrl && b.imageUrl.trim() !== '');
        setBanners(finalBanners);
        localStorage.setItem('hisebi_banners', JSON.stringify(finalBanners));

        // If a NEW banner was uploaded/created in real-time, show the announcement popup immediately for instant feedback!
        if (fetchedBanners.length > 0) {
          const newestBanner = fetchedBanners[0];
          setLastBannerId((prevId) => {
            if (prevId && prevId !== newestBanner.id) {
              // Trigger popup instantly!
              setEntryPopupImage(newestBanner.imageUrl || "/src/assets/images/logo_1783070912486.jpg");
              setEntryPopupTitle(newestBanner.title);
              setEntryPopupSubtitle(newestBanner.subtitle);
              setShowEntryPopup(true);
            }
            return newestBanner.id;
          });
        }
      }, (error) => {
        console.error("Failed to load global banners:", error);
      });

      return () => unsubscribeBanners();
    } catch (err) {
      console.error("Banners initialization error:", err);
    }
  }, []);

  // Show the entry announcement/notice popup exactly once per app session (works offline or online!)
  useEffect(() => {
    if (!hasShownEntryPopup && banners.length > 0) {
      // Find the first banner that has an imageUrl
      const imageBanner = banners.find(b => b.imageUrl);
      
      const imageUrlToUse = imageBanner?.imageUrl || "/src/assets/images/logo_1783070912486.jpg";
      const titleToUse = imageBanner?.title || "শুভ উদ্বোধন ও স্বাগতম! 🎉";
      const subtitleToUse = imageBanner?.subtitle || "লেনদেন ডায়েরী অ্যাপে আপনাকে স্বাগতম। নিরাপদে ও সহজে আপনার ব্যবসার সকল হিসাব রাখুন ডিজিটাল খাতায়।";
      
      setEntryPopupImage(imageUrlToUse);
      setEntryPopupTitle(titleToUse);
      setEntryPopupSubtitle(subtitleToUse);
      
      // Delay slightly for smooth entering experience
      const timer = setTimeout(() => {
        setShowEntryPopup(true);
        setHasShownEntryPopup(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [banners, hasShownEntryPopup]);

  // Google Drive Integration Operations
  const backupToDrive = async (tokenToUse?: string) => {
    const activeToken = tokenToUse || googleToken;
    if (!activeToken) return;

    setIsDriveSyncing(true);
    const backupData: HisebiBackupData = {
      profile,
      notes,
      banks,
      transactions,
      debtors,
      budgets,
      alarms,
      checklist,
      buySellRecords,
      backupTimestamp: new Date().toISOString()
    };

    try {
      const success = await uploadBackupToDrive(activeToken, backupData);
      if (success) {
        setLastDriveSync(new Date().toLocaleTimeString('bn-BD'));
      }
    } catch (err) {
      console.error("Auto backup to Drive failed:", err);
    } finally {
      setIsDriveSyncing(false);
    }
  };

  const restoreFromDrive = async (tokenToUse?: string) => {
    const activeToken = tokenToUse || googleToken;
    if (!activeToken) return;

    setIsDriveSyncing(true);
    try {
      const data = await fetchBackupFromDrive(activeToken);
      if (data) {
        if (data.profile) setProfile(data.profile);
        if (data.notes && data.notes.length > 0) setNotes(data.notes);
        if (data.banks && data.banks.length > 0) setBanks(data.banks);
        if (data.transactions && data.transactions.length > 0) setTransactions(data.transactions);
        if (data.debtors && data.debtors.length > 0) setDebtors(data.debtors);
        if (data.budgets && data.budgets.length > 0) setBudgets(data.budgets);
        if (data.alarms && data.alarms.length > 0) setAlarms(data.alarms);
        if (data.checklist && data.checklist.length > 0) setChecklist(data.checklist);
        if (data.buySellRecords && data.buySellRecords.length > 0) setBuySellRecords(data.buySellRecords);
        
        // Write backup back to database collections if user is loaded
        if (userId) {
          if (data.profile) await saveUserProfile(userId, data.profile);
          for (const note of (data.notes || [])) await addNoteDoc(userId, note);
          for (const bank of (data.banks || [])) await addAccountDoc(userId, bank);
          for (const tx of (data.transactions || [])) await addTransactionDoc(userId, tx);
          for (const d of (data.debtors || [])) await addDebtorDoc(userId, d);
          for (const b of (data.budgets || [])) await addBudgetDoc(userId, b);
          for (const al of (data.alarms || [])) await addAlarmDoc(userId, al);
          for (const item of (data.checklist || [])) await addChecklistDoc(userId, item);
        }

        alert("গুগল ড্রাইভ থেকে সফলভাবে আপনার পূর্ববর্তী হিসাব পুনরুদ্ধার করা হয়েছে!");
        setLastDriveSync(new Date().toLocaleTimeString('bn-BD'));
      } else {
        alert("গুগল ড্রাইভে কোনো পূর্ববর্তী হিসাবের ফাইল খুঁজে পাওয়া যায়নি।");
      }
    } catch (err) {
      console.error("Restore from Drive failed:", err);
      alert("তথ্যাদি পুনরুদ্ধার করা সম্ভব হয়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।");
    } finally {
      setIsDriveSyncing(false);
    }
  };

  // Automatically back up to Google Drive if token exists when states are updated
  useEffect(() => {
    if (googleToken) {
      const timer = setTimeout(() => {
        backupToDrive(googleToken);
      }, 5000); // 5s debounce to batch updates together safely
      return () => clearTimeout(timer);
    }
  }, [googleToken, notes, banks, transactions, debtors, budgets, alarms, checklist, buySellRecords, profile]);

  // Helper to check if a record was created/updated in the last 24 hours
  const isLast24Hours = (id: string, dateStr?: string) => {
    const match = id.match(/_(\d+)$/);
    if (match) {
      const timestamp = parseInt(match[1], 10);
      const diffMs = Date.now() - timestamp;
      if (diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000) {
        return true;
      }
    }
    if (dateStr) {
      try {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          const recordDate = new Date(year, month, day);
          const diffMs = Date.now() - recordDate.getTime();
          return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000;
        }
      } catch (e) {}
    }
    return false;
  };

  const recentTransactions = transactions.filter(t => isLast24Hours(t.id, t.date));
  const recentBuySell = buySellRecords.filter(r => isLast24Hours(r.id, r.date));
  const recentDebtors = debtors.filter(d => isLast24Hours(d.id));
  const recentBanks = banks.filter(b => isLast24Hours(b.id));

  // Summary Metrics calculations (Last 24 Hours)
  const summaryData: SummaryData = {
    totalDeyna: recentDebtors.reduce((sum, d) => sum + d.deyna, 0),
    totalPawna: recentDebtors.reduce((sum, d) => sum + d.pawna, 0),
    totalSavings: recentBanks.reduce((sum, b) => sum + b.balance, 0),
    cashIn: recentTransactions.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0),
    cashOut: recentTransactions.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0),
    totalBalance: recentTransactions.reduce((sum, t) => sum + (t.type === 'INCOME' ? t.amount : -t.amount), 0),
    currentMonthBalance: 0, // Simplified for now
    lastMonthBalance: 0,    // Simplified for now
    totalBuy: recentBuySell.filter(r => r.type === 'BUY').reduce((sum, r) => sum + r.amount, 0),
    totalSell: recentBuySell.filter(r => r.type === 'SELL').reduce((sum, r) => sum + r.amount, 0)
  };

  // Add handlers
  const handleAddNote = async (title: string, content: string, folder?: string) => {
    const newNote: Note = {
      id: 'note_' + Date.now(),
      title,
      content,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ...(folder && { folder }),
    };
    setNotes(prev => [newNote, ...prev]);
    if (userId) {
      try {
        await addNoteDoc(userId, newNote);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteNote = async (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (userId) {
      try {
        await deleteNoteDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleUpdateNote = async (note: Note) => {
    setNotes(prev => prev.map(n => n.id === note.id ? note : n));
    if (userId) {
      try {
        await updateNoteDoc(userId, note);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddAccount = async (name: string, accountNumber: string, address: string, balance: number) => {
    const newAcc: BankAccount = {
      id: 'acc_' + Date.now(),
      name,
      accountNumber,
      address,
      balance,
    };
    setBanks(prev => [...prev, newAcc]);
    if (userId) {
      try {
        await addAccountDoc(userId, newAcc);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteAccount = async (id: string) => {
    setBanks(prev => prev.filter(b => b.id !== id));
    if (userId) {
      try {
        await deleteAccountDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddTransaction = async (desc: string, amount: number, type: 'INCOME' | 'EXPENSE', category: string, customDate?: string) => {
    const newTx: Transaction = {
      id: 'tx_' + Date.now(),
      description: desc,
      amount,
      type,
      date: customDate || new Date().toLocaleDateString('en-GB'), // e.g. '23/05/2026'
      category,
    };
    setTransactions(prev => [newTx, ...prev]);
    if (userId) {
      try {
        await addTransactionDoc(userId, newTx);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    if (userId) {
      try {
        await deleteTransactionDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddDebtor = async (name: string, phone: string, address: string, imageUrl: string, pawna: number, deyna: number, relation?: string, contactType?: 'PAWNA' | 'DEYNA') => {
    const initialPayments = [];
    if (pawna > 0) {
      initialPayments.push({
        date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
        amount: pawna,
        description: 'শুরুর বকেয়া (পাওনা)',
        isPayment: false,
        type: 'PAWNA' as const
      });
    } else if (deyna > 0) {
      initialPayments.push({
        date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
        amount: -deyna,
        description: 'শুরুর বকেয়া (দেনা)',
        isPayment: false,
        type: 'DEYNA' as const
      });
    }

    const newDebtor: DebtorCreditor = {
      id: 'debtor_' + Date.now(),
      userId: userId || 'unknown',
      name,
      phone,
      address,
      imageUrl,
      relation,
      pawna,
      deyna,
      contactType: contactType || (pawna > 0 ? 'PAWNA' : deyna > 0 ? 'DEYNA' : 'PAWNA'),
      payments: initialPayments
    };
    setDebtors(prev => [...prev, newDebtor]);
    if (userId) {
      try {
        await addDebtorDoc(userId, newDebtor);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteDebtor = async (id: string) => {
    setDebtors(prev => prev.filter(d => d.id !== id));
    if (userId) {
      try {
        await deleteDebtorDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleUpdateDebtor = async (debtor: DebtorCreditor) => {
    setDebtors(prev => prev.map(d => d.id === debtor.id ? debtor : d));
    if (userId) {
      try {
        await updateDebtorDoc(userId, debtor);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddBudget = async (category: string, limit: number) => {
    const newB: Budget = {
      id: 'budget_' + Date.now(),
      category,
      limit,
      spent: 0,
    };
    setBudgets(prev => [newB, ...prev]);
    if (userId) {
      try {
        await addBudgetDoc(userId, newB);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleUpdateLimit = async (id: string, limit: number) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, limit } : b));
    if (userId) {
      try {
        await updateBudgetLimitDoc(userId, id, limit);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteBudget = async (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
    if (userId) {
      try {
        await deleteBudgetDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddAlarm = async (time: string, note: string, repeat: string[]) => {
    const newAl: Alarm = {
      id: 'alarm_' + Date.now(),
      time,
      note,
      enabled: true,
      repeat,
    };
    setAlarms(prev => [newAl, ...prev]);
    if (userId) {
      try {
        await addAlarmDoc(userId, newAl);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleToggleAlarm = async (id: string) => {
    const target = alarms.find(al => al.id === id);
    if (!target) return;
    const newEnabled = !target.enabled;
    setAlarms(prev => prev.map(al => al.id === id ? { ...al, enabled: newEnabled } : al));
    if (userId) {
      try {
        await updateAlarmDoc(userId, id, newEnabled);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteAlarm = async (id: string) => {
    setAlarms(prev => prev.filter(al => al.id !== id));
    if (userId) {
      try {
        await deleteAlarmDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddChecklist = async (text: string, qty: string, price: number) => {
    const newItem: ChecklistItem = {
      id: 'item_' + Date.now(),
      text,
      completed: false,
      quantity: qty,
      price,
    };
    setChecklist(prev => [newItem, ...prev]);
    if (userId) {
      try {
        await addChecklistDoc(userId, newItem);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleToggleChecklist = async (id: string) => {
    const target = checklist.find(item => item.id === id);
    if (!target) return;
    const newCompleted = !target.completed;
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, completed: newCompleted } : item));
    if (userId) {
      try {
        await updateChecklistDoc(userId, id, newCompleted);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleDeleteChecklist = async (id: string) => {
    setChecklist(prev => prev.filter(item => item.id !== id));
    if (userId) {
      try {
        await deleteChecklistDoc(userId, id);
      } catch (err) {
        console.error("Firestore sync error:", err);
      }
    }
  };

  const handleAddBuySellRecord = async (itemName: string, amount: number, type: 'BUY' | 'SELL', quantity: string, customDate?: string, costPrice?: number, profit?: number) => {
    const dateStr = customDate || new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY
    const r: BuySellRecord = {
      id: 'bs_' + Date.now(),
      itemName,
      amount,
      type,
      date: dateStr,
      quantity,
      costPrice,
      profit,
    };
    setBuySellRecords(prev => [r, ...prev]);
    if (userId) {
      await addBuySellRecordDoc(userId, r).catch(console.error);
    }
  };

  const handleDeleteBuySellRecord = async (id: string) => {
    setBuySellRecords(prev => prev.filter(r => r.id !== id));
    if (userId) {
      await deleteBuySellRecordDoc(userId, id).catch(console.error);
    }
  };

  // Shop Business operations
  const handleAddRent = async (month: string, paidAmount: number, dueAmount: number, paymentDate: string, note: string) => {
    const newRent: RentRecord = {
      id: 'rent_' + Date.now(),
      month,
      paidAmount,
      dueAmount,
      advanceAmount: 0,
      paymentDate,
      note
    };
    setRentRecords(prev => [newRent, ...prev]);
    if (userId) {
      await addRentPaymentDoc(userId, newRent).catch(console.error);
    }
  };

  const handleDeleteRent = async (id: string) => {
    setRentRecords(prev => prev.filter(r => r.id !== id));
    if (userId) {
      await deleteRentPaymentDoc(userId, id).catch(console.error);
    }
  };

  const handleAddUtility = async (
    month: string,
    amount: number,
    paymentDate: string,
    isPaid: boolean,
    prevReading?: number,
    currReading?: number,
    unitRate?: number,
    otherCharges?: number,
    isSubMeter?: boolean
  ) => {
    const newBill: ElectricityBill = {
      id: 'ut_' + Date.now(),
      month,
      amount,
      paymentDate,
      isPaid,
      prevReading,
      currReading,
      unitRate,
      otherCharges,
      isSubMeter
    };
    setUtilityBills(prev => [newBill, ...prev]);
    if (userId) {
      await addUtilityBillDoc(userId, newBill).catch(console.error);
    }
  };

  const handleDeleteUtility = async (id: string) => {
    setUtilityBills(prev => prev.filter(b => b.id !== id));
    if (userId) {
      await deleteUtilityBillDoc(userId, id).catch(console.error);
    }
  };

  const handleAddInventory = async (name: string, quantity: number, unit: string, costPrice: number, sellPrice: number, dateAdded: string) => {
    const newStock: InventoryItem = {
      id: 'inv_' + Date.now(),
      name,
      quantity,
      unit,
      costPrice,
      sellPrice,
      dateAdded
    };
    setInventoryItems(prev => [newStock, ...prev]);
    if (userId) {
      await addInventoryStockDoc(userId, newStock).catch(console.error);
    }
  };

  const handleDeleteInventory = async (id: string) => {
    setInventoryItems(prev => prev.filter(item => item.id !== id));
    if (userId) {
      await deleteInventoryStockDoc(userId, id).catch(console.error);
    }
  };

  const handleUpdateInventoryQty = async (id: string, newQty: number) => {
    setInventoryItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, quantity: newQty };
        if (userId) {
          addInventoryStockDoc(userId, updated).catch(console.error);
        }
        return updated;
      }
      return item;
    }));
  };

  // Screen state Router loader
  const renderScreen = () => {
    switch (currentScreen) {
      case 'HOME':
        return (
          <HomeDashboard 
            profile={profile}
            summary={summaryData}
            banners={banners}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onOpenDrawer={() => setIsDrawerOpen(true)}
            rentRecords={rentRecords}
            isOnline={isOnline}
            onToggleOnline={() => setIsOnline(prev => !prev)}
          />
        );
      case 'MARKET_CALC':
        return <MarketCalculator onBack={() => setCurrentScreen('HOME')} />;
      case 'NOTEBOOK':
        return (
          <NotebookScreen 
            notes={notes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'BUY_SELL':
        return (
          <BuySellScreen 
            records={buySellRecords}
            onAddRecord={handleAddBuySellRecord}
            onDeleteRecord={handleDeleteBuySellRecord}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'INCOME_EXPENSE':
        return (
          <IncomeExpenseScreen 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onBack={() => setCurrentScreen('HOME')}
            profile={profile}
          />
        );
      case 'SAVINGS':
        return (
          <SavingsScreen 
            accounts={banks}
            onAddAccount={handleAddAccount}
            onDeleteAccount={handleDeleteAccount}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'DEYNA_PAWNA':
        return (
          <DebtsScreen 
            debtors={debtors}
            onAddDebtor={handleAddDebtor}
            onDeleteDebtor={handleDeleteDebtor}
            onUpdateDebtor={handleUpdateDebtor}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'BUDGET':
        return (
          <BudgetScreen 
            budgets={budgets}
            onAddBudget={handleAddBudget}
            onUpdateLimit={handleUpdateLimit}
            onDeleteBudget={handleDeleteBudget}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'ALARM':
        return (
          <AlarmScreen 
            alarms={alarms}
            onAddAlarm={handleAddAlarm}
            onToggleAlarm={handleToggleAlarm}
            onDeleteAlarm={handleDeleteAlarm}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'CALCULATOR':
        return <StandardCalculator onBack={() => setCurrentScreen('HOME')} />;
      case 'FARDD':
        return (
          <FarddScreen 
            checklist={checklist}
            onAddChecklistItem={handleAddChecklist}
            onToggleChecklistItem={handleToggleChecklist}
            onDeleteChecklistItem={handleDeleteChecklist}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'SETTINGS':
        return (
          <SettingsScreen 
            profile={profile}
            isAuthenticated={isAuthenticated}
            onUpdateProfile={async (updates) => {
              const updatedProfile = { ...profile, ...updates };
              setProfile(updatedProfile);
              if (userId) {
                try {
                  await saveUserProfile(userId, updatedProfile);
                } catch (err) {
                  console.error("Failed to save profile updates to database:", err);
                }
              }
            }}
            onBack={() => setCurrentScreen('HOME')}
            onLogout={async () => {
              try {
                await signOut(auth);
              } catch (err) {
                console.error("Sign out error:", err);
              }
              setGoogleToken(null); // Clear cached token on sign out
              setIsAuthenticated(false);
              setCurrentScreen('HOME');
            }}
            googleToken={googleToken}
            isDriveSyncing={isDriveSyncing}
            lastDriveSync={lastDriveSync}
            onManualBackup={() => backupToDrive()}
            onManualRestore={() => restoreFromDrive()}
            onLoginSuccess={(userName, uid, incomingToken, isAdmin) => {
                setProfile(prev => ({ ...prev, name: userName, isAdmin: !!isAdmin }));
                setUserId(uid);
                setIsAuthenticated(true);
                if (incomingToken) {
                  setGoogleToken(incomingToken);
                  restoreFromDrive(incomingToken);
                }
                setCurrentScreen('HOME');
              }}
          />
        );
      case 'PROFILE':
        return (
          <ProfileScreen
            profile={profile}
            isAuthenticated={isAuthenticated}
            onUpdateProfile={async (updates) => {
              const updatedProfile = { ...profile, ...updates };
              setProfile(updatedProfile);
              if (userId) {
                try {
                  await saveUserProfile(userId, updatedProfile);
                } catch (err) {
                  console.error("Failed to save profile updates to database:", err);
                }
              }
            }}
            onBack={() => setCurrentScreen('HOME')}
            onLogout={async () => {
              try {
                await signOut(auth);
              } catch (err) {
                console.error("Sign out error:", err);
              }
              setGoogleToken(null);
              setIsAuthenticated(false);
              setCurrentScreen('HOME');
            }}
            onLoginSuccess={(userName, uid, incomingToken, isAdmin) => {
                setProfile(prev => ({ ...prev, name: userName, isAdmin: !!isAdmin }));
                setUserId(uid);
                setIsAuthenticated(true);
                if (incomingToken) {
                  setGoogleToken(incomingToken);
                  restoreFromDrive(incomingToken);
                }
                setCurrentScreen('PROFILE');
              }}
          />
        );
      case 'SHOP_BUSINESS':
        return (
          <ShopBusinessScreen
            rentRecords={rentRecords}
            utilityBills={utilityBills}
            inventoryItems={inventoryItems}
            buySellRecords={buySellRecords}
            activeTab={shopBusinessTab}
            setActiveTab={setShopBusinessTab}
            onAddRent={handleAddRent}
            onDeleteRent={handleDeleteRent}
            onAddUtility={handleAddUtility}
            onDeleteUtility={handleDeleteUtility}
            onAddInventory={handleAddInventory}
            onDeleteInventory={handleDeleteInventory}
            onAddBuySell={handleAddBuySellRecord}
            onDeleteBuySell={handleDeleteBuySellRecord}
            onBack={() => setCurrentScreen('HOME')}
          />
        );
      case 'ADMIN':
        return (
          <AdminPanel
            onTriggerNotification={(msg) => setActiveNotification(msg)}
            isVip={isVip}
            onToggleVip={onToggleVip}
            onResetDatabase={() => setInternalResetTrigger(prev => prev + 1)}
          />
        );
      default:
        return <div className="p-8 text-center text-xs">নির্মাণাধীন ফীচার...</div>;
    }
  };

  return (
    <div className={`relative mx-auto w-full h-screen bg-slate-50 md:max-w-md flex flex-col z-10 shadow-lg md:ring-1 md:ring-slate-200 overflow-hidden ${profile.darkMode ? 'dark-mode' : ''}`}>
      {/* Main Screen Panel with exact natural aspect ratio */}
      <div className={`w-full h-full bg-[#f0f2f0] flex flex-col relative select-none z-30 overflow-hidden ${profile.darkMode ? 'dark-mode' : ''}`}>
        
        {/* Floating Custom Notification Push toast overlay */}
        {activeNotification && (
          <div className="absolute top-9 left-2 right-2 bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-xl flex items-start gap-2.5 border border-white/10 z-[100] animate-slide-in select-none">
            <div className="bg-primary-green p-1.5 rounded-lg shrink-0 text-white">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <div className="text-left text-xs text-slate-100 flex-1">
              <span className="font-extrabold text-[11px] block text-emerald-450 mb-0.5">লেনদেন ডায়েরী নোটিফিকেশন</span>
              <p className="leading-snug text-[10.5px] font-medium">{activeNotification}</p>
            </div>
            <button 
              onClick={() => setActiveNotification(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Entry Welcome / Announcement Image Notification Popup Modal */}
        {showEntryPopup && entryPopupImage && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] select-none animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-[310px] w-full border border-emerald-100 flex flex-col animate-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="bg-primary-green px-4 py-3 flex items-center justify-between text-white shrink-0">
                <span className="font-extrabold text-xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-450 animate-ping" />
                  নতুন ঘোষণা / বিজ্ঞপ্তি 📢
                </span>
                <button 
                  onClick={() => { playClickSound(); setShowEntryPopup(false); }}
                  className="text-white/80 hover:text-white bg-white/10 p-1 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 flex flex-col items-center text-center space-y-3.5">
                <div className="w-full h-44 rounded-2xl overflow-hidden border border-slate-100 shadow-inner relative bg-slate-50">
                  <img 
                    src={entryPopupImage} 
                    alt="বিজ্ঞপ্তি ব্যানার" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/src/assets/images/logo_1783070912486.jpg";
                    }}
                  />
                </div>
                
                 <div className="space-y-1 text-center">
                  <h4 className="font-black text-slate-800 text-xs tracking-wide">
                    {entryPopupTitle}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed px-1">
                    {entryPopupSubtitle}
                  </p>
                </div>
              </div>

              {/* Footer Button */}
              <div className="px-4 pb-4 shrink-0">
                <button
                  onClick={() => { playClickSound(); setShowEntryPopup(false); }}
                  className="w-full bg-primary-green hover:bg-emerald-700 text-white font-black py-2.5 rounded-2xl text-[11px] shadow-md shadow-emerald-700/10 active:scale-95 transition-all cursor-pointer"
                >
                  ঠিক আছে, বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Screen Area Router */}
        <div className="flex-1 overflow-hidden relative">
          {renderScreen()}
        </div>

        {/* Interactive Bottom Nav (replicating the Natural Tones white capsule design) */}
        {isAuthenticated && (
          <div className="bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-[32px] shadow-[0_-5px_15px_rgba(0,0,0,0.03)] shrink-0 z-20">
            {/* home tab */}
            <button 
              onClick={() => { playClickSound(); setCurrentScreen('HOME'); }}
              className={`flex flex-col items-center justify-center transition-all ${
                currentScreen === 'HOME' ? 'text-primary-green font-bold scale-105' : 'text-gray-400 hover:text-slate-600'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-1">হোম</span>
            </button>

            {/* transactions / buy sell tab */}
            <button 
              onClick={() => { playClickSound(); setCurrentScreen('BUY_SELL'); }}
              className={`flex flex-col items-center justify-center transition-all ${
                currentScreen === 'BUY_SELL' ? 'text-primary-green font-bold scale-105' : 'text-gray-400 hover:text-slate-600'
              }`}
            >
              <Landmark className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">কেনা বেচা</span>
            </button>

            {/* income expense logs tab */}
            <button 
              onClick={() => { playClickSound(); setCurrentScreen('INCOME_EXPENSE'); }}
              className={`flex flex-col items-center justify-center transition-all ${
                currentScreen === 'INCOME_EXPENSE' ? 'text-primary-green font-bold scale-105' : 'text-gray-400 hover:text-slate-600'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">আয়-ব্যয়</span>
            </button>

            {/* settings tab */}
            <button 
              onClick={() => { playClickSound(); setCurrentScreen('SETTINGS'); }}
              className={`flex flex-col items-center justify-center transition-all ${
                currentScreen === 'SETTINGS' ? 'text-primary-green font-bold scale-105' : 'text-gray-400 hover:text-slate-600'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">সেটিংস</span>
            </button>
          </div>
        )}

        {/* AdMob Simulated Banner Ads (if isVip is false, user is logged in, AdMob is enabled, and isOnline is true) */}
        {!isVip && isAuthenticated && admobConfig.enabled && isOnline && (
          <div className="bg-slate-50 border-t border-slate-200 shrink-0 select-none relative group">
            {/* Tiny developer tag showing Unit ID */}
            <div className="absolute -top-3.5 left-2 bg-slate-800 text-[7px] text-slate-300 px-1 py-0.5 rounded font-mono z-50 opacity-0 group-hover:opacity-100 transition-opacity">
              AdMob Banner: {admobConfig.bannerUnitId}
            </div>

            <a 
              href={admobConfig.houseAdRedirectUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={() => playClickSound()}
              className="flex items-center justify-between h-[46px] px-3 bg-[#e8f0fe] hover:bg-[#d0e1fd] border-b border-slate-200 relative transition-all overflow-hidden cursor-pointer"
            >
              {/* Ad badge */}
              <div className="absolute top-0.5 left-0.5 bg-amber-500 text-white font-extrabold text-[7px] px-1 rounded-xs uppercase tracking-wide z-10 shadow-xs scale-90">
                Ad
              </div>

              {admobConfig.houseAdImageUrl ? (
                <div className="w-full h-full flex items-center justify-between">
                  <div className="flex items-center gap-2 max-w-[70%]">
                    <img 
                      src={admobConfig.houseAdImageUrl} 
                      alt="House Ad" 
                      className="w-8 h-8 rounded-md object-cover border border-slate-250 shrink-0" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <div className="text-left leading-tight">
                      <span className="font-extrabold text-slate-800 text-[10px] block truncate">স্পেশাল প্রমোশন অফার! 🌟</span>
                      <span className="text-[8px] text-slate-500 block truncate">বিস্তারিত দেখতে এখানে ক্লিক করুন।</span>
                    </div>
                  </div>
                  <span className="bg-[#1a73e8] hover:bg-[#1557b0] text-white text-[8.5px] font-black px-2 py-1 rounded-lg shadow-sm shrink-0 uppercase tracking-wide transition-colors">
                    INSTALL
                  </span>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-between">
                  <div className="flex items-center gap-2 max-w-[70%]">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-black text-white text-[12px] shadow-sm shrink-0 font-sans border border-white/20">
                      ল
                    </div>
                    <div className="text-left leading-tight">
                      <span className="font-extrabold text-slate-800 text-[10.5px] block">লেনদেন ডায়েরী প্রো 💎</span>
                      <span className="text-[8px] text-slate-500 block">বিজ্ঞাপন ছাড়া ও আনলিমিটেড ক্লাউড ব্যাকআপ পান!</span>
                    </div>
                  </div>
                  <span className="bg-[#1a73e8] hover:bg-[#1557b0] text-white text-[8.5px] font-black px-2 py-1 rounded-lg shadow-sm shrink-0 uppercase tracking-wide transition-colors">
                    UPGRADE
                  </span>
                </div>
              )}
            </a>
          </div>
        )}

        {/* Hamburger Drawer sidebar implementation */}
        {isDrawerOpen && (
          <div className="absolute inset-0 bg-black/60 z-[95] backdrop-blur-xs flex animate-fade-in select-none">
            {/* Drawer body container */}
            <div className="w-2/3 max-w-[240px] bg-white h-full flex flex-col justify-between shadow-2xl animate-slide-in text-xs text-left">
              <div>
                {/* Branding green logo block inside drawer */}
                <div 
                  onClick={() => { playClickSound(); setCurrentScreen('PROFILE'); setIsDrawerOpen(false); }}
                  className="bg-primary-green p-4 text-white flex flex-col space-y-2 cursor-pointer hover:bg-emerald-700 transition-all border-b border-white/10"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full border border-white/20 overflow-hidden bg-white/10 shrink-0 flex items-center justify-center">
                      {profile.imageUrl && profile.imageUrl.trim() !== '' ? (
                        <img 
                          src={profile.imageUrl} 
                          alt="Drawer profile avatar" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <User className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div className="truncate text-left leading-tight">
                      <span className="font-extrabold text-[12px] block text-white truncate">{profile.name || 'সম্মানিত হিসাবরক্ষক'}</span>
                      <span className="text-[9.5px] text-white/80 block truncate">{profile.businessName || 'আমার দোকান'}</span>
                    </div>
                  </div>
                  <p className="text-[9px] text-white/70 truncate font-mono">{profile.email || 'গুগল/ইমেইল সিঙ্ক নেই'}</p>
                </div>

                {/* Nav list options */}
                <div className="p-3 space-y-1">
                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('HOME'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <Home className="w-4 h-4 text-slate-400 group-hover:text-emerald-500" />
                    ড্যাশবোর্ড (হোম)
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('PROFILE'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    আমার প্রোফাইল
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('BUY_SELL'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <Landmark className="w-4 h-4 text-slate-400" />
                    কেনা বেচা খাতা
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('DEYNA_PAWNA'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    দেনা পাওনা খাতা
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('SAVINGS'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <PiggyBankIcon className="w-4 h-4 text-slate-400" />
                    সঞ্চয়ী হিসাব খাত
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('MARKET_CALC'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <Calculator className="w-4 h-4 text-slate-400" />
                    বাজার ক্যালকুলেটর
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('BUDGET'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-450" />
                    বাজেট টার্গেট
                  </button>

                  <button
                    onClick={() => { playClickSound(); setCurrentScreen('SETTINGS'); setIsDrawerOpen(false); }}
                    className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                  >
                    <Info className="w-4 h-4 text-slate-400" />
                    অ্যাপ সেটিংস
                  </button>
                  {profile.isAdmin && (
                    <button
                      onClick={() => { playClickSound(); setCurrentScreen('ADMIN'); setIsDrawerOpen(false); }}
                      className="w-full text-left p-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-lg transition-all flex items-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4 text-slate-400" />
                      এডমিন প্যানেল
                    </button>
                  )}
                </div>
              </div>

              {/* Close and copyright footer */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-medium">লেনদেন ডায়েরী v2.4.0</span>
                <button 
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1 px-2.5 bg-slate-200 hover:bg-red-550 hover:text-white rounded-lg transition-all font-bold"
                >
                  বন্ধ
                </button>
              </div>
            </div>

            {/* Tap to close backdrop side area */}
            <div className="flex-1" onClick={() => setIsDrawerOpen(false)} />
          </div>
        )}

        {/* AdMob Simulated Interstitial Ad Overlay */}
        {showInterstitial && (
          <div className="absolute inset-0 bg-slate-950/98 z-[999999] flex flex-col justify-between p-4 animate-in fade-in duration-200 select-none">
            {/* Top Bar */}
            <div className="flex items-center justify-between text-slate-400 text-[9px] font-bold">
              <div className="flex items-center gap-1 font-mono bg-slate-800/80 px-1.5 py-0.5 rounded text-slate-350">
                <span>AdMob Interstitial</span>
                <span className="text-[7px] text-slate-500">({admobConfig.interstitialUnitId})</span>
              </div>
              
              {interstitialCountdown > 0 ? (
                <div className="bg-slate-900/90 text-white px-2 py-1 rounded-full text-[8.5px] font-black flex items-center gap-1.5 border border-white/5 shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>বিজ্ঞাপনটি দেখুন: {interstitialCountdown} সেকেন্ড</span>
                </div>
              ) : (
                <button 
                  onClick={() => { playClickSound(); setShowInterstitial(false); }}
                  className="bg-slate-900 hover:bg-slate-850 text-white p-1.5 rounded-full border border-white/10 shadow-lg active:scale-90 transition-all cursor-pointer flex items-center justify-center"
                  title="Close Ad"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              )}
            </div>

            {/* Middle Main Creative Panel */}
            <div className="flex-1 flex flex-col items-center justify-center my-6 space-y-5 text-center">
              {/* Promo Badge */}
              <div className="bg-[#1a73e8] text-white font-extrabold text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm scale-95">
                Sponsored Test Ad
              </div>

              {/* Simulated App Icon */}
              <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-emerald-400 rounded-2xl flex items-center justify-center font-black text-white text-[28px] shadow-xl border border-white/10">
                ল
              </div>

              <div className="space-y-1.5 max-w-[85%]">
                <h3 className="text-white font-black text-sm tracking-wide">লেনদেন ডায়েরী প্রো</h3>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  আপনার ব্যবসাকে সম্পূর্ণ নিরাপদ রাখতে ও আজীবনের জন্য বিজ্ঞাপন মুক্ত সেবা উপভোগ করতে এখনই প্রিমিয়াম সাবস্ক্রিপশন নিন।
                </p>
              </div>

              {/* Stars rating */}
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-xs">★</span>
                ))}
                <span className="text-slate-400 text-[9px] font-bold ml-1">(৪.৯ রেটিং)</span>
              </div>
            </div>

            {/* Bottom CTA Block */}
            <div className="space-y-2.5">
              <a
                href={admobConfig.houseAdRedirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => { playClickSound(); setShowInterstitial(false); }}
                className="w-full bg-[#1a73e8] hover:bg-[#1557b0] text-white font-black py-3 rounded-2xl text-[11px] flex items-center justify-center gap-1.5 shadow-lg shadow-blue-900/20 active:scale-95 transition-all cursor-pointer"
              >
                <span>বিস্তারিত দেখুন ও ডাউনলোড করুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <span className="text-[8px] text-slate-500 block text-center font-medium font-mono">
                Google AdMob Test Creative Unit
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PiggyBankIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 5c-1.5 0-2.8 1.4-3 3-1.2-1.1-3.2-1-4.2.3-.6-.8-1.7-1.3-2.8-1.3-1.6 0-3 1.3-3 3 0 .3.1.6.2.9-1.3.3-2.2 1.5-2.2 2.9V17c0 .6.4 1 1 1h2c.6 0 1-.4 1-1v-1h4v1c0 .6.4 1 1 1h2c.6 0 1-.4 1-1v-2.3c1 .5 2.1.3 2.9-.5.6-1 1-2.4 1-3.7 0-1.6-1.3-3-3-3Z" />
      <path d="M7 14h.01" />
    </svg>
  );
}

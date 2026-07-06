import React, { useState, useEffect } from 'react';
import { ShieldCheck, MessageSquare, Award, RefreshCw, Volume2, HelpCircle, Sparkles, AlertCircle, AlertTriangle, Upload, Users, Trash2, Edit2, Check, X, DollarSign, Search, Crown } from 'lucide-react';
import { playClickSound } from '../utils';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, getDocs, doc, deleteDoc, onSnapshot, query, updateDoc, setDoc } from 'firebase/firestore';
import { db, storage } from '../firebase';

interface AdminPanelProps {
  onTriggerNotification: (message: string) => void;
  onToggleVip: () => void;
  isVip: boolean;
  onResetDatabase: () => void;
}

// Helper to compress and convert image to small base64 JPEG
const compressAndGetBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 450; // Smaller size for optimized Firestore storage (typically ~10KB - 25KB)
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string); // fallback to original base64 if 2D context fails
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        // Compress to 0.50 quality JPEG for super light weight and 100% Firestore capability
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.50);
        resolve(compressedBase64);
      };
      img.onerror = (err) => {
        reject(err);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = (err) => {
      reject(err);
    };
    reader.readAsDataURL(file);
  });
};

export default function AdminPanel({
  onTriggerNotification,
  onToggleVip,
  isVip,
  onResetDatabase,
}: AdminPanelProps) {
  const [notiMsg, setNotiMsg] = useState('কামাল মিয়া ৮০০ টাকা দেনা পরিশোধ করেছেন!');
  const [bannerTitle, setBannerTitle] = useState('নতুন অফার / বিজ্ঞপ্তি 📢');
  const [bannerSubtitle, setBannerSubtitle] = useState('লেনদেন ডায়েরী অ্যাপ ব্যবহার করে আপনার ব্যবসাকে করুন আরো সহজ ও লাভজনক!');
  const [bannerUrlInput, setBannerUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [userCount, setUserCount] = useState(0);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [uploadedBanners, setUploadedBanners] = useState<any[]>([]);

  // States for inline editing of active banners
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingSubtitle, setEditingSubtitle] = useState('');

  // AdMob states
  const [admobEnabled, setAdmobEnabled] = useState(true);
  const [admobAppId, setAdmobAppId] = useState('ca-app-pub-3940256099942544~3347511713');
  const [admobBannerId, setAdmobBannerId] = useState('ca-app-pub-3940256099942544/6300978111');
  const [admobInterstitialId, setAdmobInterstitialId] = useState('ca-app-pub-3940256099942544/1033173712');
  const [admobInterval, setAdmobInterval] = useState(5);
  const [houseAdImg, setHouseAdImg] = useState('https://img.freepik.com/free-vector/special-offer-modern-banner-template_23-2148231267.jpg');
  const [houseAdLink, setHouseAdLink] = useState('https://play.google.com');
  const [savingAdmob, setSavingAdmob] = useState(false);

  // Custom Toast and Confirmation overlay states (bypasses iframe alert/confirm bugs)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Listen to users real-time
  useEffect(() => {
    try {
      const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        setUsersList(list);
        setUserCount(list.length);
      }, (err) => {
        console.error("Users load error:", err);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Users setup error:", err);
    }
  }, []);

  // Listen to uploaded banners real-time
  useEffect(() => {
    try {
      const q = query(collection(db, 'banners'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          // Skip the admob config document in the banners slider list
          if (doc.id === 'admob_config') return;
          list.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort by createdAt descending
        list.sort((a, b) => {
          const timeA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime() || 0;
          const timeB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime() || 0;
          return timeB - timeA;
        });
        
        setUploadedBanners(list);
      }, (err) => {
        console.error("Admin loaded banners error:", err);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Listen to AdMob config real-time
  useEffect(() => {
    try {
      const unsubscribe = onSnapshot(doc(db, 'banners', 'admob_config'), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setAdmobEnabled(data.enabled !== false);
          if (data.appId) setAdmobAppId(data.appId);
          if (data.bannerUnitId) setAdmobBannerId(data.bannerUnitId);
          if (data.interstitialUnitId) setAdmobInterstitialId(data.interstitialUnitId);
          if (data.adInterval !== undefined) setAdmobInterval(data.adInterval);
          if (data.houseAdImageUrl) setHouseAdImg(data.houseAdImageUrl);
          if (data.houseAdRedirectUrl) setHouseAdLink(data.houseAdRedirectUrl);
        }
      }, (err) => {
        console.error("AdMob load error:", err);
      });
      return unsubscribe;
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleDeleteBanner = (bannerId: string) => {
    playClickSound();
    setConfirmDeleteId(bannerId);
  };

  const handleSaveEditedBanner = async (bannerId: string) => {
    playClickSound();
    try {
      await updateDoc(doc(db, 'banners', bannerId), {
        title: editingTitle.trim() || 'বিজ্ঞপ্তি',
        subtitle: editingSubtitle.trim() || 'লেনদেন ডায়েরী আপডেট'
      });
      showToast('ব্যানারটি সফলভাবে আপডেট করা হয়েছে!', 'success');
      setEditingBannerId(null);
    } catch (error) {
      console.error(error);
      showToast('ব্যানার আপডেট করতে সমস্যা হয়েছে!', 'error');
    }
  };

  const handleAddTextOnlyBanner = async () => {
    playClickSound();
    setUploading(true);
    try {
      await addDoc(collection(db, 'banners'), {
        title: bannerTitle.trim() || 'নতুন আপডেট',
        subtitle: bannerSubtitle.trim() || 'বিস্তারিত বিজ্ঞপ্তি দেখে নিন।',
        url: '', // Text-only banner
        createdAt: new Date()
      });
      showToast('শুধুমাত্র টেক্সট ব্যানারটি সফলভাবে যোগ হয়েছে!', 'success');
      setBannerTitle('নতুন অফার / বিজ্ঞপ্তি 📢');
      setBannerSubtitle('লেনদেন ডায়েরী অ্যাপ ব্যবহার করে আপনার ব্যবসাকে করুন আরো সহজ ও লাভজনক!');
    } catch (error) {
      console.error(error);
      showToast('ব্যানার যোগ করতে সমস্যা হয়েছে!', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSendNoti = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notiMsg.trim()) return;
    onTriggerNotification(notiMsg);
    setNotiMsg('');
    playClickSound();
  };

  const handleAddBannerByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerUrlInput.trim()) {
      showToast('অনুগ্রহ করে সঠিক ইমেজের লিংক দিন!', 'error');
      return;
    }
    setUploading(true);
    try {
      await addDoc(collection(db, 'banners'), {
        url: bannerUrlInput.trim(),
        title: bannerTitle.trim() || 'নতুন আপডেট',
        subtitle: bannerSubtitle.trim() || 'বিস্তারিত বিজ্ঞপ্তি দেখে নিন।',
        createdAt: new Date()
      });
      showToast('ব্যানার সফলভাবে যোগ হয়েছে!', 'success');
      setBannerTitle('নতুন অফার / বিজ্ঞপ্তি 📢');
      setBannerSubtitle('লেনদেন ডায়েরী অ্যাপ ব্যবহার করে আপনার ব্যবসাকে করুন আরো সহজ ও লাভজনক!');
      setBannerUrlInput('');
    } catch (error) {
      console.error(error);
      showToast('ব্যানার যোগ করতে সমস্যা হয়েছে!', 'error');
    } finally {
      setUploading(false);
      playClickSound();
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      // 1. Compress the image to a low-weight base64 Data URL
      const base64Data = await compressAndGetBase64(file);
      
      // 2. Write document to Firestore banners collection (fully self-contained)
      await addDoc(collection(db, 'banners'), {
        url: base64Data,
        title: bannerTitle.trim() || 'নতুন আপডেট',
        subtitle: bannerSubtitle.trim() || 'বিস্তারিত বিজ্ঞপ্তি দেখে নিন।',
        createdAt: new Date()
      });
      
      showToast('ব্যানার সফলভাবে আপলোড হয়েছে!', 'success');
      setBannerTitle('নতুন অফার / বিজ্ঞপ্তি 📢');
      setBannerSubtitle('লেনদেন ডায়েরী অ্যাপ ব্যবহার করে আপনার ব্যবসাকে করুন আরো সহজ ও লাভজনক!');
    } catch (error) {
      console.error(error);
      showToast('ব্যানার আপলোড করতে সমস্যা হয়েছে!', 'error');
    } finally {
      setUploading(false);
      playClickSound();
    }
  };

  const handleSaveAdmobConfig = async () => {
    playClickSound();
    setSavingAdmob(true);
    try {
      await setDoc(doc(db, 'banners', 'admob_config'), {
        id: 'admob_config',
        isAdmobConfig: true,
        enabled: admobEnabled,
        appId: admobAppId.trim(),
        bannerUnitId: admobBannerId.trim(),
        interstitialUnitId: admobInterstitialId.trim(),
        adInterval: Number(admobInterval) || 5,
        houseAdImageUrl: houseAdImg.trim(),
        houseAdRedirectUrl: houseAdLink.trim(),
        updatedAt: new Date()
      });
      showToast('অ্যাডমব বিজ্ঞাপন কনফিগারেশন সফলভাবে সংরক্ষিত হয়েছে!', 'success');
    } catch (err) {
      console.error(err);
      showToast('কনফিগারেশন সংরক্ষণ করতে সমস্যা হয়েছে!', 'error');
    } finally {
      setSavingAdmob(false);
    }
  };

  const handleToggleUserPremium = async (userId: string, currentPremium: boolean) => {
    playClickSound();
    try {
      await updateDoc(doc(db, 'users', userId), {
        isPremium: !currentPremium
      });
      showToast('ইউজারের প্রিমিয়াম স্ট্যাটাস পরিবর্তন করা হয়েছে!', 'success');
    } catch (err) {
      console.error(err);
      showToast('স্ট্যাটাস আপডেট ব্যর্থ হয়েছে!', 'error');
    }
  };

  const filteredUsers = usersList.filter(u => {
    const q = userSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q) ||
      (u.businessName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-xs space-y-4">
      {/* Label and title header */}
      <div className="flex items-center gap-2 text-primary-green pb-1 border-b border-slate-100">
        <ShieldCheck className="w-5 h-5" />
        <div>
          <h3 className="font-extrabold text-sm text-slate-800">এডমিন প্যানেল</h3>
          <p className="text-[10px] text-slate-400">অ্যাপ ম্যানেজমেন্ট</p>
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-xl flex items-center justify-between border border-slate-200">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-green" />
            <span className="font-bold text-slate-700">মোট ইউজার</span>
          </div>
          <span className="font-black text-lg text-primary-green">{userCount}</span>
      </div>

      {/* Users List with Images & Search */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-left space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Users className="w-4 h-4 text-primary-green" />
            <span className="font-extrabold text-[11px] uppercase tracking-wider">ইউজার লিস্ট ({filteredUsers.length})</span>
          </div>
          <span className="font-black text-[10px] text-primary-green bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-full">{userCount} জন মোট</span>
        </div>

        {/* Search bar */}
        <div className="relative">
          <input
            type="text"
            value={userSearchQuery}
            onChange={(e) => setUserSearchQuery(e.target.value)}
            placeholder="নাম, মোবাইল বা দোকানের নামে খুঁজুন..."
            className="w-full pl-7 pr-3 py-1.5 border border-slate-200 bg-white rounded-lg text-[10px] text-slate-800 outline-none focus:border-primary-green font-medium font-sans"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
          {userSearchQuery && (
            <button
              onClick={() => { playClickSound(); setUserSearchQuery(''); }}
              className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 font-sans text-xs font-bold px-1"
            >
              ×
            </button>
          )}
        </div>

        {/* Scrollable List container */}
        <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-4 text-[10px] text-slate-400 font-sans">
              কোনো ইউজার পাওয়া যায়নি!
            </div>
          ) : (
            filteredUsers.map((u) => {
              const firstLetter = u.name ? u.name.trim().charAt(0) : 'ই';
              // Generate a gentle pastel color based on the user's name
              const colorSchemes = [
                { bg: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
                { bg: 'bg-blue-50 border-blue-100 text-blue-700' },
                { bg: 'bg-violet-50 border-violet-100 text-violet-700' },
                { bg: 'bg-amber-50 border-amber-100 text-amber-700' },
                { bg: 'bg-rose-50 border-rose-100 text-rose-700' },
                { bg: 'bg-sky-50 border-sky-100 text-sky-700' }
              ];
              const schemeIndex = (u.name || '').charCodeAt(0) % colorSchemes.length;
              const scheme = colorSchemes[isNaN(schemeIndex) ? 0 : schemeIndex];

              return (
                <div 
                  key={u.id} 
                  className="flex items-center justify-between p-2 bg-white border border-slate-100 rounded-lg shadow-2xs hover:border-slate-200 transition-all gap-2"
                >
                  {/* User Avatar & Info */}
                  <div className="flex items-center gap-2 max-w-[70%]">
                    {/* User profile picture */}
                    {u.imageUrl && u.imageUrl.trim() !== '' ? (
                      <img 
                        src={u.imageUrl} 
                        alt={u.name} 
                        className="w-8 h-8 rounded-full object-cover border border-slate-150 shrink-0 shadow-xs" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          // Fallback to letter avatar if image fails to load
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 border uppercase font-sans ${scheme.bg}`}>
                        {firstLetter}
                      </div>
                    )}

                    <div className="text-left leading-tight">
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="font-bold text-slate-800 text-[10.5px] font-sans">{u.name || 'নামহীন ইউজার'}</span>
                        {u.isPremium && (
                          <span className="bg-amber-500 text-white font-black text-[7px] px-1 py-0.2 rounded-xs flex items-center gap-0.5 scale-90">
                            <Crown className="w-1.5 h-1.5 text-white" /> PRO
                          </span>
                        )}
                      </div>
                      <span className="text-[8.5px] text-slate-500 block font-mono font-bold leading-none">{u.phone || 'মোবাইল নেই'}</span>
                      {u.businessName && (
                        <span className="text-[8px] text-slate-400 block truncate max-w-[130px] font-sans mt-0.5">🏬 {u.businessName}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions / Admin premium controls */}
                  <button
                    type="button"
                    onClick={() => handleToggleUserPremium(u.id, u.isPremium === true)}
                    className={`px-2 py-1 rounded-md text-[8.5px] font-black tracking-wide transition-all scale-100 active:scale-95 border cursor-pointer shrink-0 ${
                      u.isPremium 
                        ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 shadow-2xs' 
                        : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                    }`}
                    title={u.isPremium ? 'ফ্রি প্ল্যানে নিয়ে যান' : 'প্রিমিয়াম মেম্বার করুন'}
                  >
                    {u.isPremium ? 'PRO: অন' : 'PRO দিন'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Slider Image Upload */}
      <div className="space-y-2 text-left bg-emerald-50/25 p-3 rounded-xl border border-emerald-50">
        <label className="block text-slate-500 font-semibold text-[10px] uppercase tracking-wider mb-1">
          ব্যানার ইমেজ ও টেক্সট আপলোড করুন
        </label>
        
        <div className="space-y-1">
          <label className="text-[10px] text-slate-500 font-bold">ব্যানার শিরোনাম:</label>
          <input 
            type="text" 
            value={bannerTitle} 
            onChange={(e) => setBannerTitle(e.target.value)} 
            placeholder="শিরোনাম..."
            className="w-full text-slate-800 border border-slate-200 bg-white p-1.5 rounded-md text-[10.5px] outline-none focus:border-primary-green"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] text-slate-500 font-bold">ব্যানার বিবরণ:</label>
          <textarea 
            value={bannerSubtitle} 
            onChange={(e) => setBannerSubtitle(e.target.value)} 
            placeholder="সংক্ষিপ্ত বিবরণ..."
            rows={2}
            className="w-full text-slate-800 border border-slate-200 bg-white p-1.5 rounded-md text-[10.5px] outline-none focus:border-primary-green resize-none"
          />
        </div>

        {/* Path 1: Local File Upload */}
        <div className="pt-1.5 border-t border-emerald-100/50 space-y-1">
          <label className="text-[10px] text-slate-500 font-bold">পদ্ধতি ১: ফাইল আপলোড করুন (ছবি সিলেক্ট করুন)</label>
          <label 
            htmlFor="banner-file-upload-input"
            className="flex items-center gap-2 justify-center w-full p-2 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-primary-green hover:bg-emerald-50 transition-all"
          >
            <Upload className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-600 font-bold text-[10px]">{uploading ? 'আপলোড হচ্ছে...' : 'মোবাইল/কম্পিউটার থেকে ছবি দিন'}</span>
          </label>
          <input 
            id="banner-file-upload-input"
            type="file" 
            className="hidden" 
            accept="image/*" 
            onChange={handleUploadImage} 
            disabled={uploading} 
          />
        </div>

        {/* Path 2: Direct Image Link */}
        <form onSubmit={handleAddBannerByUrl} className="pt-2 border-t border-emerald-100/50 space-y-1">
          <label className="text-[10px] text-slate-500 font-bold">পদ্ধতি ২: সরাসরি ছবির লিংক (URL) বসিয়ে দিন</label>
          <div className="flex gap-1">
            <input 
              type="url" 
              value={bannerUrlInput} 
              onChange={(e) => setBannerUrlInput(e.target.value)} 
              placeholder="https://example.com/banner.jpg"
              className="flex-1 text-slate-800 border border-slate-200 bg-white p-1 rounded-md text-[10px] outline-none focus:border-primary-green font-mono"
            />
            <button
              type="submit"
              disabled={uploading || !bannerUrlInput.trim()}
              className="bg-primary-green hover:bg-dark-green disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-md text-[10px] cursor-pointer shrink-0"
            >
              যোগ করুন
            </button>
          </div>
        </form>

        {/* Path 3: Text Only Banner */}
        <div className="pt-2 border-t border-emerald-100/50 space-y-1">
          <label className="text-[10px] text-slate-500 font-bold">পদ্ধতি ৩: শুধুমাত্র টেক্সট বিজ্ঞাপন / ব্যানার</label>
          <button
            type="button"
            onClick={handleAddTextOnlyBanner}
            disabled={uploading || !bannerTitle.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-md text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3" /> শুধুমাত্র টেক্সট দিয়ে ব্যানার যোগ করুন
          </button>
        </div>
      </div>

      {/* Uploaded Banners List */}
      {uploadedBanners.length > 0 && (
        <div className="space-y-1.5 text-left">
          <label className="block text-slate-500 font-semibold text-[10px] uppercase tracking-wider">
            বর্তমান অ্যাক্টিভ ব্যানারসমূহ ({uploadedBanners.length})
          </label>
          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 border border-slate-100 rounded-xl p-1.5 bg-slate-50/50">
            {uploadedBanners.map((b) => {
              const isEditing = editingBannerId === b.id;
              return (
                <div key={b.id} className="flex flex-col gap-1.5 p-1.5 bg-white border border-slate-200/60 rounded-lg text-slate-700">
                  {isEditing ? (
                    <div className="space-y-1.5 w-full">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        placeholder="ব্যানার শিরোনাম..."
                        className="w-full text-slate-800 border border-slate-200 bg-white p-1 rounded text-[10px] outline-none font-bold font-sans"
                      />
                      <textarea
                        value={editingSubtitle}
                        onChange={(e) => setEditingSubtitle(e.target.value)}
                        placeholder="ব্যানার বিবরণ..."
                        rows={2}
                        className="w-full text-slate-800 border border-slate-200 bg-white p-1 rounded text-[9px] outline-none resize-none font-sans"
                      />
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleSaveEditedBanner(b.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2 py-0.5 rounded text-[8px] flex items-center gap-0.5 cursor-pointer"
                        >
                          <Check className="w-2.5 h-2.5" /> সংরক্ষণ করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBannerId(null)}
                          className="bg-slate-400 hover:bg-slate-500 text-white font-extrabold px-2 py-0.5 rounded text-[8px] flex items-center gap-0.5 cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" /> বাতিল
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden flex-1 font-sans">
                        {b.url ? (
                          <img 
                            src={b.url} 
                            alt="" 
                            className="w-8 h-8 rounded-md object-cover border border-slate-100 shrink-0" 
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/src/assets/images/logo_1783070912486.jpg";
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-black text-[8px] flex items-center justify-center shrink-0">
                            TXT
                          </div>
                        )}
                        <div className="truncate text-left min-w-0">
                          <span className="font-extrabold text-[10px] text-slate-800 block truncate">{b.title}</span>
                          <span className="text-[8.5px] text-slate-400 block truncate">{b.subtitle}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setEditingBannerId(b.id);
                            setEditingTitle(b.title || '');
                            setEditingSubtitle(b.subtitle || '');
                          }}
                          className="p-1 hover:bg-slate-50 text-slate-500 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
                          title="সম্পাদনা করুন"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id)}
                          className="p-1 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-md transition-colors cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trigger alert logs directly to emulator */}
      <form onSubmit={handleSendNoti} className="space-y-1.5 text-left">
        <label className="block text-slate-500 font-semibold text-[10px] uppercase tracking-wider">
          পুশ নোটিফিকেশন ব্রডকাস্ট করুন
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            required
            value={notiMsg}
            onChange={(e) => setNotiMsg(e.target.value)}
            placeholder="মেসেজ..."
            className="flex-1 border border-slate-200 bg-slate-50 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none"
          />
          <button
            type="submit"
            className="bg-primary-green hover:bg-dark-green text-white font-bold px-3 py-2 rounded-lg"
          >
            পাঠান
          </button>
        </div>
      </form>

      {/* AdMob Configuration Block */}
      <div className="bg-amber-50/20 p-3 rounded-xl border border-amber-500/20 text-left space-y-2.5">
        <div className="flex items-center gap-1.5 text-amber-700">
          <DollarSign className="w-4 h-4 text-amber-600" />
          <span className="font-extrabold text-[11px] uppercase tracking-wider">অ্যাডমব (AdMob) এড সেটিংস</span>
        </div>
        
        <div className="flex items-center justify-between py-1 border-b border-dashed border-amber-100">
          <div>
            <span className="font-bold text-slate-800 text-[11px]">বিজ্ঞাপন দেখান (Ad Enabled)</span>
            <p className="text-[9px] text-slate-450">এপে বিজ্ঞাপন প্রদর্শন সক্রিয় বা নিষ্ক্রিয় করুন</p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setAdmobEnabled(!admobEnabled);
            }}
            className={`px-2.5 py-1 rounded-md text-[10px] font-black transition-all cursor-pointer ${
              admobEnabled ? 'bg-amber-500 text-white shadow-sm hover:bg-amber-600' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
          >
            {admobEnabled ? 'বিজ্ঞাপন: চালু' : 'বিজ্ঞাপন: বন্ধ'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 text-[10px]">
          <div>
            <label className="text-slate-500 font-bold block mb-0.5">AdMob App ID:</label>
            <input 
              type="text" 
              value={admobAppId} 
              onChange={(e) => setAdmobAppId(e.target.value)} 
              placeholder="ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy"
              className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-500 font-bold block mb-0.5">Banner Unit ID:</label>
              <input 
                type="text" 
                value={admobBannerId} 
                onChange={(e) => setAdmobBannerId(e.target.value)} 
                placeholder="ca-app-pub-3940256099942544/6300978111"
                className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
              />
            </div>
            <div>
              <label className="text-slate-500 font-bold block mb-0.5">Interstitial Unit ID:</label>
              <input 
                type="text" 
                value={admobInterstitialId} 
                onChange={(e) => setAdmobInterstitialId(e.target.value)} 
                placeholder="ca-app-pub-3940256099942544/1033173712"
                className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
              />
            </div>
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-0.5">Interstitial ফ্রিকোয়েন্সি (ক্লিক সংখ্যা):</label>
            <input 
              type="number" 
              value={admobInterval} 
              onChange={(e) => setAdmobInterval(Number(e.target.value) || 5)} 
              placeholder="5"
              min="1"
              max="50"
              className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
            />
            <span className="text-[8px] text-slate-400 mt-0.5 block leading-tight">মেনু কতবার পরিবর্তন করলে একটি ফুলস্ক্রিন বিজ্ঞাপন আসবে</span>
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-0.5">হাউস অ্যাড ব্যানার ইমেজ লিঙ্ক (House Ad Banner Image URL):</label>
            <input 
              type="text" 
              value={houseAdImg} 
              onChange={(e) => setHouseAdImg(e.target.value)} 
              placeholder="https://..."
              className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
            />
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-0.5">হাউস অ্যাড রিডাইরেক্ট লিঙ্ক (House Ad Target URL):</label>
            <input 
              type="text" 
              value={houseAdLink} 
              onChange={(e) => setHouseAdLink(e.target.value)} 
              placeholder="https://..."
              className="w-full border border-slate-200 bg-white p-1.5 rounded-md text-slate-800 outline-none focus:border-amber-500 font-mono text-[9px]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveAdmobConfig}
          disabled={savingAdmob}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px] mt-1 shadow-sm shadow-amber-500/10 cursor-pointer disabled:opacity-50"
        >
          {savingAdmob ? 'সংরক্ষণ হচ্ছে...' : 'অ্যাডমব বিজ্ঞাপন সেটিংস সেভ করুন'}
        </button>
      </div>

      {/* VIP access toggle */}
      <div className="text-left space-y-2">
        <span className="text-slate-500 font-semibold text-[10px] uppercase tracking-wider block">
          প্রিমিয়াম ও আপডেট কনফিগার
        </span>
        <div className="flex items-center justify-between bg-emerald-50/50 p-2.5 rounded-xl border border-primary-green/10">
          <div>
            <span className="font-bold text-slate-800 block">ভিআইপি প্রিমিয়াম মেম্বারশিপ</span>
            <p className="text-[10px] text-slate-400">সক্রিয় থাকলে বিজ্ঞাপন দেখাবে না</p>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onToggleVip();
            }}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wide transition-all scale-100 active:scale-95 ${
              isVip
                ? 'bg-primary-green text-white'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            {isVip ? 'ভিআইপি: চালু' : 'নিষ্ক্রিয়'}
          </button>
        </div>
      </div>

      {/* Database control reset */}
      <div className="text-left space-y-1.5 pt-1">
        <button
          onClick={() => {
            playClickSound();
            setShowResetConfirm(true);
          }}
          className="w-full bg-red-50 text-red-650 hover:bg-red-100 border border-red-200 text-[10px] font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          খাতা ও ডাটাবেস সম্পূর্ণ রিসেট করুন
        </button>
      </div>

      {/* -------------------- STATE-BASED INTERACTIVE DIALOG OVERLAYS -------------------- */}

      {/* 1. Custom Toast Notifications */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-bold animate-bounce ${
          toast.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-emerald-100' 
            : 'bg-rose-50 border-rose-200 text-rose-800 shadow-rose-100'
        }`}>
          {toast.type === 'success' ? <Check className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          {toast.message}
        </div>
      )}

      {/* 2. Custom Delete Banner Overlay */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-800 text-sm">বিজ্ঞপ্তি ব্যানারটি মুছুন</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                আপনি কি নিশ্চিত যে এই বিজ্ঞপ্তি ব্যানারটি মুছে ফেলতে চান? এই কাজটি আর ফিরিয়ে আনা যাবে না।
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                না, থাক
              </button>
              <button
                type="button"
                onClick={async () => {
                  const idToDelete = confirmDeleteId;
                  setConfirmDeleteId(null);
                  try {
                    await deleteDoc(doc(db, 'banners', idToDelete));
                    showToast('ব্যানারটি সফলভাবে মুছে ফেলা হয়েছে!', 'success');
                  } catch (err) {
                    console.error(err);
                    showToast('ব্যানার মুছে ফেলতে সমস্যা হয়েছে!', 'error');
                  }
                }}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                হ্যাঁ, মুছুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Custom Database Reset Overlay */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6 animate-spin text-red-650" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-800 text-sm text-red-650">খাতা ও ডাটাবেস সম্পূর্ণ রিসেট করুন</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                আপনি কি নিশ্চিতভাবে এই লেনদেন ডায়েরী রিস্টোর করতে চান? আপনার সকল ডাটা মুছে যাবে!
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                না, থাক
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetDatabase();
                  showToast("ডাটাবেস সফলভাবে রিসেট করা হয়েছে!", "success");
                }}
                className="flex-1 bg-red-650 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                হ্যাঁ, রিসেট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

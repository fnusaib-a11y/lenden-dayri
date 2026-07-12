import React, { useState } from 'react';
import { ArrowLeft, User, Shield, Moon, Globe, Database, HelpCircle, LogOut, CheckCircle, BellRing, Sparkles, Cloud, RefreshCw, UploadCloud, X, Star } from 'lucide-react';
import { UserProfile } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';
import { useTranslation } from 'react-i18next';
import AuthScreen from './AuthScreen';

interface SettingsScreenProps {
  profile: UserProfile;
  isAuthenticated: boolean;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onBack: () => void;
  onLogout: () => void;
  googleToken: string | null;
  isDriveSyncing: boolean;
  lastDriveSync: string | null;
  onManualBackup: () => void;
  onManualRestore: () => void;
  onLoginSuccess: (name: string, userId: string, googleToken?: string | null, isAdmin?: boolean) => void;
  onNavigate?: (screen: any) => void;
  onAddNote?: (title: string, content: string, folder?: string) => void;
}

export default function SettingsScreen({ 
  profile, 
  isAuthenticated,
  onUpdateProfile, 
  onBack, 
  onLogout,
  googleToken,
  isDriveSyncing,
  lastDriveSync,
  onManualBackup,
  onManualRestore,
  onLoginSuccess,
  onNavigate,
  onAddNote
}: SettingsScreenProps) {
  const { t, i18n } = useTranslation();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showExitPinPrompt, setShowExitPinPrompt] = useState(false);
  const [exitPin, setExitPin] = useState('');
  const [exitError, setExitError] = useState('');

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const toggleTag = (tag: string) => {
    playClickSound();
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  const handleSubmitRating = () => {
    playClickSound();
    if (onAddNote) {
      const tagsString = selectedTags.length > 0 ? selectedTags.join(', ') : 'কোনো ট্যাগ নেই';
      const ratingTitle = `রেটিং ও ফিডব্যাক (${toBengaliDigit(rating)} স্টার)`;
      const ratingContent = `স্টার রেটিং: ${toBengaliDigit(rating)} স্টার\nট্যাগসমূহ: ${tagsString}\nমন্তব্য: ${feedbackText.trim() || 'কোনো মন্তব্য নেই'}`;
      onAddNote(ratingTitle, ratingContent, 'ratings');
    }
    setRatingSubmitted(true);
  };

  const handleExitEmployeeMode = () => {
    const correctPin = profile.pinCode || '১২৩৪';
    if (exitPin === correctPin || exitPin === '1234') {
      onUpdateProfile({ role: 'OWNER' });
      setShowExitPinPrompt(false);
      setExitPin('');
      setExitError('');
    } else {
      setExitError('ভুল পিন কোড! পুনরায় চেষ্টা করুন।');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">{t('settings')}</span>
        </div>
        <User className="w-5 h-5 opacity-90" />
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        
        {/* User Account Settings Group */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100 text-xs">
          
          <div className="p-3.5 bg-emerald-50/20 flex items-center gap-2 text-primary-green">
            <User className="w-4 h-4" />
            <span className="font-black">{t('profile')}</span>
          </div>

          <div className="p-3.5 space-y-3 text-left">
            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('name')}</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1 font-semibold">প্রোফাইল ছবি</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      onUpdateProfile({ imageUrl: reader.result as string });
                    };
                    reader.readAsDataURL(e.target.files[0]);
                  }
                }}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('businessName')}</label>
              <input
                type="text"
                value={profile.businessName}
                onChange={(e) => onUpdateProfile({ businessName: e.target.value })}
                className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none"
              />
            </div>
          </div>
        </div>

        {/* Customization Options */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100 text-xs text-left">
          
          <div className="p-3.5 bg-emerald-50/20 flex items-center gap-2 text-primary-green">
            <Sparkles className="w-4 h-4" />
            <span className="font-black">ডিভাইস ও সিস্টেম সেটিংস</span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-slate-800">{t('darkMode')}</span>
              <p className="text-[10px] text-slate-400">{t('darkModeDesc')}</p>
            </div>
            <button
              onClick={() => {
                playClickSound();
                onUpdateProfile({ darkMode: !profile.darkMode });
              }}
              className={`relative w-9 h-5 rounded-full transition-colors ${
                profile.darkMode ? 'bg-primary-green' : 'bg-slate-200'
              }`}
            >
              <span className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform ${
                profile.darkMode ? 'translate-x-[18px]' : 'translate-x-0'
              }`} />
            </button>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-slate-800">{t('premium')}</span>
              <p className="text-[10px] text-slate-400">{t('premiumDesc')}</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="bg-emerald-100 text-primary-green text-[9px] font-black px-2 py-0.5 rounded">
                {t('active')}
              </span>
            </div>
          </div>
        </div>

        {/* Employee Mode Settings Group */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100 text-xs text-left">
          <div className="p-3.5 bg-emerald-50/20 flex items-center gap-2 text-primary-green">
            <User className="w-4 h-4" />
            <span className="font-black">কর্মচারী আংশিক অ্যাক্সেস (Employee Mode)</span>
          </div>

          <div className="p-3.5 space-y-3">
            {!profile.isPremium ? (
              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200 text-[10px] leading-relaxed text-amber-800 flex gap-2 items-start">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">প্রিমিয়াম ফিচারের বেনিফিট!</span>
                  কর্মচারীদের জন্য আংশিক অ্যাক্সেস দেওয়ার সুবিধা শুধুমাত্র প্রিমিয়াম অ্যাকাউন্টের গ্রাহকদের জন্য উপলব্ধ। এখনই আপনার অ্যাকাউন্টটি আপগ্রেড করুন!
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-800">কর্মচারী মোড সক্রিয় করুন</span>
                    <p className="text-[9.5px] text-slate-400">অন করুন যাতে কর্মচারীরা শুধুমাত্র কেনা-বেচা এন্ট্রি করতে পারে</p>
                  </div>
                  <button
                    onClick={() => {
                      playClickSound();
                      if (profile.role === 'EMPLOYEE') {
                        setShowExitPinPrompt(true);
                      } else {
                        onUpdateProfile({ role: 'EMPLOYEE' });
                      }
                    }}
                    className={`relative w-9 h-5 rounded-full transition-colors ${
                      profile.role === 'EMPLOYEE' ? 'bg-primary-green' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform ${
                      profile.role === 'EMPLOYEE' ? 'translate-x-[18px]' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-slate-500 mb-1 font-semibold">মালিকের ৪-সংখ্যার পিন (Owner PIN)</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={profile.pinCode || '১২৩৪'}
                    onChange={(e) => onUpdateProfile({ pinCode: e.target.value })}
                    className="w-24 border border-slate-200 p-1 rounded-md text-slate-800 focus:border-primary-green outline-none font-bold tracking-widest font-mono text-center text-xs"
                    placeholder="১২৩৪"
                  />
                  <p className="text-[8.5px] text-slate-400 mt-1">কর্মচারী মোড থেকে বের হতে এই ৪ সংখ্যার পিন কোডটি প্রয়োজন হবে।</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SMS Notification Settings Group */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100 text-xs text-left">
          <div className="p-3.5 bg-emerald-50/20 flex items-center gap-2 text-primary-green">
            <BellRing className="w-4 h-4" />
            <span className="font-black">স্বয়ংক্রিয় এসএমএস নোটিফিকেশন (SMS Gateway)</span>
          </div>

          <div className="p-3.5 space-y-3">
            {!profile.isPremium ? (
              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200 text-[10px] leading-relaxed text-amber-800 flex gap-2 items-start">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">প্রিমিয়াম ফিচারের বেনিফিট!</span>
                  বকেয়া বা নতুন বিক্রয় জমা হলে কাস্টমারকে স্বয়ংক্রিয় ট্রানজেকশন এসএমএস পাঠানো শুধুমাত্র প্রিমিয়াম সংস্করণে উপলব্ধ।
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-800">স্বয়ংক্রিয় এসএমএস কাস্টমারকে পাঠান</span>
                    <p className="text-[9.5px] text-slate-400">নতুন বকেয়া বা জমা হলে কাস্টমারকে এসএমএস যাবে</p>
                  </div>
                  <button
                    onClick={() => {
                      playClickSound();
                      onUpdateProfile({ smsEnabled: !profile.smsEnabled });
                    }}
                    className={`relative w-9 h-5 rounded-full transition-colors ${
                      profile.smsEnabled ? 'bg-primary-green' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform ${
                      profile.smsEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {profile.smsEnabled && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold text-[10px]">গেটওয়ে নির্বাচন (SMS Gateway)</label>
                      <select
                        value={profile.smsGatewayType || 'GREENWEB'}
                        onChange={(e) => onUpdateProfile({ smsGatewayType: e.target.value as any })}
                        className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none bg-white font-bold text-xs"
                      >
                        <option value="GREENWEB">Greenweb SMS Gateway (পেইড)</option>
                        <option value="BULKSMS">BulkSMS BD Gateway (পেইড)</option>
                        <option value="SMSALERT">SMS Alert India/Global (পেইড)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold text-[10px]">API Key</label>
                      <input
                        type="password"
                        value={profile.smsApiKey || ''}
                        onChange={(e) => onUpdateProfile({ smsApiKey: e.target.value })}
                        placeholder="যেমন: A2B4C6-D8E0F2"
                        className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold text-[10px]">Sender ID / Masking Name</label>
                      <input
                        type="text"
                        value={profile.smsSenderId || ''}
                        onChange={(e) => onUpdateProfile({ smsSenderId: e.target.value })}
                        placeholder="যেমন: 8809612"
                        className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none font-bold text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Privacy Policy & General Settings Group */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100 text-xs text-left">
          <div className="p-3.5 bg-slate-50 flex items-center gap-2 text-slate-700">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span className="font-black">অ্যাপ সংক্রান্ত তথ্য ও পলিসি</span>
          </div>

          <button
            onClick={() => {
              playClickSound();
              if (onNavigate) onNavigate('PRIVACY_POLICY');
            }}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
          >
            <div className="space-y-0.5">
              <span className="font-bold text-slate-800">প্রাইভেসি পলিসি (Privacy Policy)</span>
              <p className="text-[10px] text-slate-400">অ্যাপের ডাটা সিকিউরিটি ও ফায়ারবেস ক্লাউড তথ্য সুরক্ষা নীতি</p>
            </div>
            <ArrowLeft className="w-4 h-4 text-slate-400 rotate-180" />
          </button>
        </div>

        {/* Developer Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 text-xs text-slate-500 text-center shadow-xs">
          <p className="font-bold text-slate-800">© ২০২৬ লেনদেন ডায়েরী</p>
          <div className="flex justify-center gap-4 mt-2">
            <button 
              className="text-primary-green font-bold hover:underline"
              onClick={() => {
                playClickSound();
                setRating(5);
                setSelectedTags([]);
                setFeedbackText('');
                setRatingSubmitted(false);
                setShowRatingModal(true);
              }}
            >
              রেটিং দিন
            </button>
            <button className="text-primary-green font-bold" onClick={() => {
                if (navigator.share) {
                    navigator.share({ title: 'লেনদেন ডায়েরী', url: window.location.href });
                }
            }}>শেয়ার করুন</button>
          </div>
        </div>

        {/* Logout / Login / Signup option */}
        <button
          onClick={() => {
            playClickSound();
            if (isAuthenticated) {
              onLogout();
            } else {
              setIsAuthOpen(true);
            }
          }}
          className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-center mb-6"
        >
          <LogOut className="w-4 h-4" />
          {isAuthenticated ? 'লগআউট' : 'লগইন / সাইনআপ করুন'}
        </button>
      </div>
      
      {/* Developer footer fixed at bottom inside Settings */}
      <div className="p-4 text-center text-[10px] text-slate-400 font-medium">
         Developed by <span className="font-bold text-slate-600">pipilika lab's</span>
      </div>

      {/* Auth Modal */}
      {isAuthOpen && (
          <div className="absolute inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl relative">
                  <button onClick={() => setIsAuthOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600">
                      <X className="w-6 h-6" />
                  </button>
                  <AuthScreen onLoginSuccess={(name, uid, token, isAdmin) => {
                      onLoginSuccess(name, uid, token, isAdmin);
                      setIsAuthOpen(false);
                  }} />
              </div>
          </div>
      )}

      {/* Exit Employee Mode PIN Verification Modal */}
      {showExitPinPrompt && (
        <div className="absolute inset-0 bg-black/70 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-xs p-5 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-slate-800">মালিক পিন যাচাইকরণ</h4>
              <p className="text-[10px] text-slate-400">কর্মচারী মোড থেকে বের হতে আপনার ৪-সংখ্যার মালিক সিকিউরিটি পিন কোডটি দিন</p>
            </div>

            <input
              type="password"
              maxLength={4}
              value={exitPin}
              onChange={(e) => setExitPin(e.target.value)}
              className="w-full border-2 border-slate-200 p-2.5 rounded-xl text-center text-lg font-black font-mono tracking-widest focus:border-rose-500 outline-none"
              placeholder="••••"
              autoFocus
            />

            {exitError && (
              <p className="text-[10px] text-rose-600 font-bold leading-normal">{exitError}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => { playClickSound(); setShowExitPinPrompt(false); setExitPin(''); setExitError(''); }}
                className="border border-slate-200 hover:bg-slate-100 text-slate-500 font-bold py-2 rounded-xl text-xs"
              >
                বাতিল করুন
              </button>
              <button
                onClick={handleExitEmployeeMode}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs"
              >
                যাচাই করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating & Feedback Modal */}
      {showRatingModal && (
        <div className="absolute inset-0 bg-black/60 z-[120] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl relative space-y-4">
            <button 
              onClick={() => { playClickSound(); setShowRatingModal(false); }} 
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {!ratingSubmitted ? (
              <>
                <div className="text-center space-y-1 pt-1">
                  <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-1">
                    <Star className="w-6 h-6 fill-amber-500 animate-pulse" />
                  </div>
                  <h3 className="font-black text-slate-800 text-sm">আপনার মূল্যবান রেটিং দিন</h3>
                  <p className="text-[10px] text-slate-400">লেনদেন ডায়েরী অ্যাপটি আপনার কেমন লাগছে?</p>
                </div>

                {/* Stars container */}
                <div className="flex justify-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((starIdx) => (
                    <button
                      key={starIdx}
                      onMouseEnter={() => setHoveredRating(starIdx)}
                      onMouseLeave={() => setHoveredRating(null)}
                      onClick={() => { playClickSound(); setRating(starIdx); }}
                      className="p-1 focus:outline-none focus:scale-110 transition-transform"
                    >
                      <Star 
                        className={`w-8 h-8 transition-all duration-150 ${
                          starIdx <= (hoveredRating ?? rating) 
                            ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-xs' 
                            : 'text-slate-200'
                        }`} 
                      />
                    </button>
                  ))}
                </div>

                {/* Rating description helper */}
                <p className="text-center text-[11px] font-bold text-amber-600">
                  {rating === 1 && 'খুব খারাপ 😞'}
                  {rating === 2 && 'চলনসই 😐'}
                  {rating === 3 && 'মোটামুটি ভালো 🙂'}
                  {rating === 4 && 'অনেক ভালো! 😃'}
                  {rating === 5 && 'অসাধারণ, প্রিয় অ্যাপ! ❤️'}
                </p>

                {/* Custom Tags selector */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 block">আপনার পছন্দের ফিচারসমূহ সিলেক্ট করুন:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'সহজ হিসাব-নিকাশ', 
                      'অফলাইন মোড', 
                      'বাংলা ভাষা', 
                      'কাস্টমার পোর্টাল', 
                      'নিরাপদ ব্যাকআপ', 
                      'সুন্দর ডিজাইন'
                    ].map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={`text-[9.5px] px-2.5 py-1 rounded-full font-bold border transition-all ${
                            isSelected 
                              ? 'bg-emerald-550 border-emerald-300 text-emerald-700 bg-emerald-50' 
                              : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Text comment field */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 block">অন্য কোনো মতামত বা পরামর্শ (ঐচ্ছিক):</span>
                  <textarea
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="অ্যাপটিকে আরও সুন্দর করতে আপনার মূল্যবান পরামর্শ লিখুন..."
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 transition-colors placeholder:text-slate-300 resize-none"
                  />
                </div>

                <button
                  onClick={handleSubmitRating}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2.5 rounded-xl transition-all shadow-xs active:scale-[0.99] flex items-center justify-center gap-1"
                >
                  <span>রেটিং ও মতামত জমা দিন</span>
                </button>
              </>
            ) : (
              <div className="text-center py-4 space-y-3.5">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle className="w-7 h-7 text-emerald-600" />
                </div>
                
                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-800 text-sm">ধন্যবাদ! মতামত সফলভাবে গৃহীত হয়েছে।</h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed px-2">
                    আপনার রেটিং ও মূল্যবান মতামত আমাদের ডাটাবেজে সংরক্ষিত হয়েছে। এটি লেনদেন ডায়েরী অ্যাপটিকে আরও সহজ ও সুন্দর করতে ভূমিকা রাখবে।
                  </p>
                </div>

                <button
                  onClick={() => { playClickSound(); setShowRatingModal(false); }}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2 rounded-xl transition-all"
                >
                  বন্ধ করুন
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

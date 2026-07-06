import React, { useState } from 'react';
import { ArrowLeft, User, Shield, Moon, Globe, Database, HelpCircle, LogOut, CheckCircle, BellRing, Sparkles, Cloud, RefreshCw, UploadCloud, X } from 'lucide-react';
import { UserProfile } from '../types';
import { playClickSound } from '../utils';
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
  onLoginSuccess
}: SettingsScreenProps) {
  const { t, i18n } = useTranslation();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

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

        {/* Developer Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 text-xs text-slate-500 text-center shadow-xs">
          <p className="font-bold text-slate-800">© ২০২৬ লেনদেন ডায়েরী</p>
          <div className="flex justify-center gap-4 mt-2">
            <button className="text-primary-green font-bold">রেটিং দিন</button>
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
    </div>
  );
}

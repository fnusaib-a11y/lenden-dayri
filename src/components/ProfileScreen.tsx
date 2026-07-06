import React, { useState } from 'react';
import { 
  ArrowLeft, User, Camera, Shield, Phone, Mail, Building2, 
  KeyRound, CloudLightning, BadgeCheck, LogOut, Upload, 
  X, RefreshCw, Eye, EyeOff, ShieldAlert, CheckCircle2
} from 'lucide-react';
import { UserProfile } from '../types';
import { playClickSound } from '../utils';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import AuthScreen from './AuthScreen';

interface ProfileScreenProps {
  profile: UserProfile;
  isAuthenticated: boolean;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onBack: () => void;
  onLogout: () => void;
  onLoginSuccess: (name: string, userId: string, googleToken?: string | null, isAdmin?: boolean) => void;
}

export default function ProfileScreen({
  profile,
  isAuthenticated,
  onUpdateProfile,
  onBack,
  onLogout,
  onLoginSuccess
}: ProfileScreenProps) {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Local edit states
  const [editName, setEditName] = useState(profile.name || '');
  const [editBusiness, setEditBusiness] = useState(profile.businessName || '');
  const [isSaving, setIsSaving] = useState(false);

  const currentUser = auth.currentUser;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateProfile({ imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    playClickSound();
    setIsSaving(true);
    try {
      await onUpdateProfile({
        name: editName,
        businessName: editBusiness
      });
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* Curved AppBar */}
      <div className="bg-primary-green px-4 pt-5 pb-6 text-white rounded-b-[24px] shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">ব্যবহারকারী প্রোফাইল</span>
        </div>
      </div>

      {/* Main Body Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Header Avatar card & status */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-center relative overflow-hidden">
          {/* Top subtle glow badge for VIP/Premium */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-amber-50 text-amber-600 font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-amber-200 shadow-3xs">
            <BadgeCheck className="w-3.5 h-3.5 fill-amber-500 text-white" />
            <span>প্রো সদস্য</span>
          </div>

          {/* User Image Area */}
          <div className="relative group mt-2 mb-3">
            <div className="w-24 h-24 rounded-full ring-4 ring-emerald-50 overflow-hidden shadow-md flex items-center justify-center bg-emerald-50">
              {profile.imageUrl && profile.imageUrl.trim() !== '' ? (
                <img 
                  src={profile.imageUrl} 
                  alt="User profile avatar" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-12 h-12 text-emerald-600 opacity-60" />
              )}
            </div>
            
            {/* Camera Floating Upload Button */}
            <label className="absolute bottom-0 right-0 bg-primary-green hover:bg-emerald-700 text-white p-2 rounded-full shadow-lg border border-white cursor-pointer transition-all active:scale-95">
              <Camera className="w-4 h-4" />
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="hidden" 
              />
            </label>
          </div>

          <div className="text-center space-y-1 w-full px-2">
            <h3 className="font-extrabold text-slate-800 text-base block truncate">
              {profile.name || 'সম্মানিত হিসাবরক্ষক'}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium tracking-tight block truncate">
              {profile.businessName || 'আপনার ব্যবসা প্রতিষ্ঠান'}
            </p>
            
            {/* Sync Cloud status */}
            <div className="pt-2 flex items-center justify-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-bold">
                {isAuthenticated ? 'ক্লাউড সিঙ্ক চালু আছে' : 'অফলাইন সেশন'}
              </span>
            </div>
          </div>
        </div>

        {/* Integration Credentials Section */}
        {isAuthenticated && currentUser ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs text-xs text-left space-y-2.5">
            <div className="flex items-center gap-1.5 text-primary-green font-bold border-b border-slate-100 pb-2 mb-1">
              <CloudLightning className="w-4 h-4" />
              <span>ফায়ারবেস অথেনটিকেশন ডাটা</span>
            </div>
            
            <div className="grid grid-cols-3 gap-y-1.5 text-slate-500 font-medium">
              <div>ইমেইল বা আইডি:</div>
              <div className="col-span-2 text-slate-800 font-bold truncate">
                {currentUser.email || (currentUser.phoneNumber ? currentUser.phoneNumber : 'মোবাইল ব্যবহারকারী')}
              </div>

              <div>ইউজার আইডি (UID):</div>
              <div className="col-span-2 font-mono text-[10px] text-slate-600 select-all truncate">
                {currentUser.uid}
              </div>

              <div>ভেরিফাইড স্ট্যাটাস:</div>
              <div className="col-span-2 text-emerald-600 font-extrabold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-50 text-emerald-600" />
                <span>সফলভাবে যুক্ত</span>
              </div>

              <div>লগইন পদ্ধতি:</div>
              <div className="col-span-2 text-slate-700 font-semibold uppercase">
                {currentUser.providerData[0]?.providerId === 'google.com' ? 'Google Account 🌐' : 'Email/Phone Auth 📧'}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-4 text-xs text-left text-emerald-850 flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <span className="font-black block">ক্লাউড সিঙ্ক ব্যাকআপ নিষ্ক্রিয়!</span>
              <p className="text-[10.5px] leading-relaxed text-slate-600">
                আপনার হিসাব নিরাপদে সুরক্ষিত রাখতে গুগল বা ইমেইল দিয়ে ফায়ারবেস ক্লাউডে যুক্ত হন। এর ফলে ফোন হারালেও হিসাব সুরক্ষিত থাকবে।
              </p>
              <button 
                onClick={() => { playClickSound(); setIsAuthOpen(true); }}
                className="mt-1.5 bg-primary-green text-white px-3 py-1.5 rounded-lg font-bold text-[11px] shadow-xs active:scale-95 transition-all"
              >
                এখনই যুক্ত করুন
              </button>
            </div>
          </div>
        )}

        {/* Profile Edit fields */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs text-xs text-left">
          <div className="p-3.5 bg-emerald-50/20 flex items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-2 text-primary-green">
              <User className="w-4 h-4" />
              <span className="font-black">ব্যক্তিগত ও ব্যবসায়িক বিবরণ</span>
            </div>
            
            <button
              onClick={() => {
                playClickSound();
                if (!isEditing) {
                  // Reset local edit states with latest profile data
                  setEditName(profile.name || '');
                  setEditBusiness(profile.businessName || '');
                }
                setIsEditing(!isEditing);
              }}
              className="text-primary-green hover:text-emerald-700 font-bold px-2 py-1 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-all text-[11px]"
            >
              {isEditing ? 'বাতিল' : 'সম্পাদনা'}
            </button>
          </div>

          <div className="p-4 space-y-3">
            {/* Name Input */}
            <div className="space-y-1">
              <label className="block text-slate-500 font-bold flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                ব্যবহারকারীর নাম
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none"
                  placeholder="আপনার নাম লিখুন"
                />
              ) : (
                <p className="p-2 bg-slate-50 border border-transparent rounded-lg text-slate-800 font-semibold">
                  {profile.name || 'উল্লেখ নেই'}
                </p>
              )}
            </div>

            {/* Business Name Input */}
            <div className="space-y-1">
              <label className="block text-slate-500 font-bold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                ব্যবসার নাম
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editBusiness}
                  onChange={(e) => setEditBusiness(e.target.value)}
                  className="w-full border border-slate-200 p-2 rounded-lg text-slate-800 focus:border-primary-green outline-none"
                  placeholder="ব্যবসার নাম লিখুন"
                />
              ) : (
                <p className="p-2 bg-slate-50 border border-transparent rounded-lg text-slate-800 font-semibold">
                  {profile.businessName || 'উল্লেখ নেই'}
                </p>
              )}
            </div>

            {/* Save Buttons Row */}
            {isEditing && (
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="w-full bg-primary-green hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-center shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-55"
              >
                {isSaving ? 'সংরক্ষণ করা হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
              </button>
            )}
          </div>
        </div>

        {/* Action log out list */}
        {isAuthenticated && (
          <button
            onClick={() => {
              playClickSound();
              onLogout();
              onBack();
            }}
            className="w-full bg-white hover:bg-red-50 border border-red-100 hover:border-red-200 text-red-600 text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-3xs"
          >
            <LogOut className="w-4 h-4" />
            সেশন লগআউট করুন
          </button>
        )}
      </div>

      {/* Developer footer */}
      <div className="p-3 text-center text-[10px] text-slate-400 font-medium">
         Developed by <span className="font-bold text-slate-600">pipilika lab's</span>
      </div>

      {/* Auth Screen Modal (embedded for flawless flow) */}
      {isAuthOpen && (
        <div className="absolute inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl relative overflow-hidden h-[90%] max-h-[500px]">
            <button 
              onClick={() => setIsAuthOpen(false)} 
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 z-[110]"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="h-full overflow-y-auto">
              <AuthScreen onLoginSuccess={(name, uid, token, isAdmin) => {
                onLoginSuccess(name, uid, token, isAdmin);
                setIsAuthOpen(false);
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

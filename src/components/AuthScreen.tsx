import React, { useState } from 'react';
import { ShieldAlert, Landmark, Mail, Lock, Sparkles, UserCheck, LogIn } from 'lucide-react';
import { playClickSound } from '../utils';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';

interface AuthScreenProps {
  onLoginSuccess: (name: string, userId: string, googleToken?: string | null, isAdmin?: boolean) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [authMethod, setAuthMethod] = useState<'PHONE' | 'EMAIL'>('PHONE');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setIsLoading(true);

    try {
      if (authMethod === 'PHONE') {
        if (phone.length < 10) {
          setErrorText('অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।');
          setIsLoading(false);
          return;
        }
        if (pin.length < 4) {
          setErrorText('পিনটি কমপক্ষে ৪ ডিজিটের হতে হবে।');
          setIsLoading(false);
          return;
        }
        playClickSound();
        
        // Map phone & pin to a secure private Firebase account domain mapped via private email structure
        const phoneEmail = `phone_${phone.trim()}@hisebikhata.com`;
        const phonePass = `pin_${pin}_auth`;

        if (isRegister) {
          const cred = await createUserWithEmailAndPassword(auth, phoneEmail, phonePass);
          onLoginSuccess('নতুন হিসাবরক্ষক', cred.user.uid);
        } else {
          const cred = await signInWithEmailAndPassword(auth, phoneEmail, phonePass);
          onLoginSuccess('গ্রাহক (মোবাইল)', cred.user.uid);
        }
      } else {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          setErrorText('অনুগ্রহ করে একটি সঠিক ইমেইল আইডি লিখুন (যেমন: user@example.com)।');
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorText('পাসওয়ার্ডটি কমপক্ষে ৬ ডিজিটের হতে হবে।');
          setIsLoading(false);
          return;
        }
        playClickSound();

        const isAdmin = email.trim() === 'fnusaib@gmail.com' && password === 'bk123456';

        if (isRegister) {
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          onLoginSuccess('নতুন হিসাবরক্ষক', cred.user.uid, null, isAdmin);
        } else {
          const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
          onLoginSuccess(email.split('@')[0].toUpperCase(), cred.user.uid, null, isAdmin);
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorText('ভুল পাসওয়ার্ড, পিন অথবা ইমেইল দেয়া হয়েছে। দয়া করে আবার চেষ্টা করুন।');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorText('এই মোবাইল নম্বর বা ইমেইলটি ইতিপূর্বে ব্যবহৃত হয়েছে। লগইন চেষ্টা করুন।');
      } else if (err.code === 'auth/weak-password') {
        setErrorText('পাসওয়ার্ডটি বেশ দুর্বল। কমপক্ষে ৬ টি ক্যারেক্টার আবশ্যক।');
      } else {
        setErrorText(err.message || 'নেটওয়ার্ক বা ডাটাবেজ সংযোগে ত্রুটি ঘটেছে।');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    playClickSound();
    setErrorText('');
    setUnauthorizedDomain(null);
    setCopied(false);
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/drive.file');
      const cred = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(cred);
      const accessToken = credential?.accessToken || null;
      onLoginSuccess(cred.user.displayName || 'গুগল ব্যবহারকারী', cred.user.uid, accessToken);
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || '';
      if (err.code === 'auth/unauthorized-domain' || errMsg.toLowerCase().includes('unauthorized-domain')) {
        setUnauthorizedDomain(window.location.hostname);
        setErrorText('এই ডোমেনটি আপনার ফায়ারবেস অথেনটিকেশন কনসোলে অনুমোদিত নয় (Unauthorized Domain)।');
      } else if (err.code === 'auth/web-storage-unsupported' || errMsg.toLowerCase().includes('storage') || errMsg.toLowerCase().includes('initial state')) {
        setErrorText('ব্রাউজার সিকিউরিটি পলিসির কারণে আইফ্রেম (iframe) বা সিকিউরড মোবাইল ব্রাউজারে গুগল পপআপ সেশনস্টোরেজ অ্যাক্সেস করতে পারছে না। অনুগ্রহ করে "মোবাইল নম্বর ও পিন" দিয়ে লগইন করুন, এটি শতভাগ নিরাপদ ও নিখুঁত কাজ করে!');
      } else {
        setErrorText(err.message || 'গুগল সাইন-ইন সম্পন্ন করা সম্ভব হয়নি। মোবাইল নম্বর ও পিন ব্যবহার করতে পারেন।');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    playClickSound();
    setErrorText('');
    setIsLoading(true);
    try {
      const cred = await signInAnonymously(auth);
      onLoginSuccess('অতিথি ব্যবহারকারী', cred.user.uid);
    } catch (err: any) {
      console.error(err);
      setErrorText('অজ্ঞাতনামা অতিথি সিস্টেমে লগইন সম্ভব হয়নি। লোকাল ট্র্যাকিং ব্যবহার করছি।');
      onLoginSuccess('অতিথি ব্যবহারকারী', 'guest_local_' + Date.now());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white select-none relative justify-between">
      {/* Top green rounded branding curve */}
      <div className="bg-primary-green px-6 pt-10 pb-7 text-white rounded-b-[40px] text-center shrink-0 space-y-1.5 shadow-md">
        <div className="bg-white/20 inline-flex p-3 rounded-2xl mb-1.5 backdrop-blur-md">
          <Landmark className="w-7 h-7 text-white" />
        </div>
        <h1 className="font-extrabold text-2xl tracking-tight font-sans">লেনদেন ডায়েরী</h1>
        <p className="text-xs text-white/95 leading-relaxed font-medium">
          আপনার ব্যবসার বিশ্বস্ত ও নিখুঁত ক্যাশ খাতা
        </p>
      </div>

      {/* Auth Form and inputs */}
      <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col justify-start space-y-4">
        <div className="flex justify-center gap-4 text-xs font-bold border-b border-slate-100 pb-2">
          <button
            onClick={() => { playClickSound(); setAuthMethod('PHONE'); setErrorText(''); }}
            className={`pb-1 px-3 cursor-pointer ${authMethod === 'PHONE' ? 'text-primary-green border-b-2 border-primary-green' : 'text-slate-400'}`}
          >
            মোবাইল নম্বর দিয়ে
          </button>
          <button
            onClick={() => { playClickSound(); setAuthMethod('EMAIL'); setErrorText(''); }}
            className={`pb-1 px-3 cursor-pointer ${authMethod === 'EMAIL' ? 'text-primary-green border-b-2 border-primary-green' : 'text-slate-400'}`}
          >
            ইমেইল দিয়ে লগইন
          </button>
        </div>

        {/* Helper Tip for Iframe / Mobile Preview Users */}
        <div className="bg-emerald-50/70 border border-emerald-100/80 p-3 rounded-2xl text-[10px] leading-relaxed text-emerald-900 font-medium space-y-1 text-left">
          <div className="flex items-center gap-1 font-bold text-emerald-800 text-[10.5px]">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>স্মার্ট গাইডলাইন (মোবাইল ও প্রিভিউ ইউজারদের জন্য)</span>
          </div>
          <p className="text-slate-600">
            আইফ্রেম (iframe) বা ইন-অ্যাপ ব্রাউজার সিকিউরিটি পলিসির কারণে <strong>গুগল পপআপ লগইন</strong> বাধাগ্রস্ত হতে পারে।
          </p>
          <p className="text-emerald-800 font-semibold font-sans">
            ১০০% নিরাপদ ও সফল ব্যবহারের জন্য "মোবাইল নম্বর ও ৪ ডিজিটের পিন" অথবা "ইমেইল ও পাসওয়ার্ড" ব্যবহার করুন। এটি সম্পূর্ণ সুরক্ষিত এবং অফলাইনেও স্বয়ংক্রিয়ভাবে কাজ করে!
          </p>
        </div>

        {errorText && (
          <div className="bg-red-50 text-red-600 p-2.5 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 leading-snug">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        {unauthorizedDomain && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-[10px] font-medium leading-relaxed space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
              <span>ডোমেন অনুমোদন করার সহজ গাইড</span>
            </div>
            <p className="text-slate-600">
              পপ-আপ ও গুগল অথেনটিকেশন সক্রিয় করতে নিচের ডোমেনটি আপনার ফায়ারবেস প্রোজেক্টে যোগ করুন:
            </p>
            <div className="bg-white border border-amber-200 p-2 rounded-lg flex items-center justify-between font-mono text-[10px] gap-2 select-all">
              <span className="text-slate-800 break-all">{unauthorizedDomain}</span>
              <button 
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(unauthorizedDomain);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="shrink-0 text-[9px] bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded cursor-pointer transition-colors font-bold"
              >
                {copied ? 'কপি হয়েছে' : 'কপি করুন'}
              </button>
            </div>
            <div className="text-[10px] text-slate-600 space-y-1 mt-1 font-sans">
              <div><strong>১.</strong> <strong>Firebase Console</strong>-এ গিয়ে আপনার প্রোজেক্টটি খুলুন।</div>
              <div><strong>২.</strong> বাম পাশের মেনু থেকে <strong>Authentication</strong> সিলেক্ট করে <strong>Settings</strong> ট্যাবে যান।</div>
              <div><strong>৩.</strong> <strong>Authorized domains</strong> সেকশনে গিয়ে <strong>Add domain</strong>-এ ক্লিক করুন।</div>
              <div><strong>৪.</strong> উপরের কপি করা ডোমেনটি পেস্ট করে দিয়ে সেভ করুন।</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs text-left">
          {authMethod === 'PHONE' ? (
            <>
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">মোবাইল নম্বর লিখুন</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 px-1 text-slate-400 font-mono">+৮৮</span>
                  <input
                    type="tel"
                    required
                    placeholder="০১৭১২৩৪৫৬৭৮"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50/50 pl-14 pr-3 py-2 rounded-xl outline-none focus:border-primary-green focus:bg-white text-slate-800 font-mono text-xs"
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">গোপন পিন কোড (PIN)</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    maxLength={6}
                    placeholder="৪ ডিজিটের পিন"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 rounded-xl outline-none focus:border-primary-green focus:bg-white text-slate-800 font-mono text-xs"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">ইমেইল আইডি</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="user@hisebikhata.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 rounded-xl outline-none focus:border-primary-green focus:bg-white text-slate-800 text-xs"
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="পাসওয়ার্ড লিখুন"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 rounded-xl outline-none focus:border-primary-green focus:bg-white text-slate-800 text-xs"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-green hover:bg-dark-green text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 hover:brightness-95 active:scale-95 transition-all shadow-sm cursor-pointer disabled:opacity-60"
            >
              <UserCheck className="w-4 h-4" />
              {isLoading ? 'লোড হচ্ছে...' : isRegister ? 'নতুন হিসাব চালু করুন' : 'লগইন করুন'}
            </button>
          </div>
        </form>

        <div className="text-center text-[10px]">
          <button 
            onClick={() => { playClickSound(); setIsRegister(!isRegister); setErrorText(''); }}
            className="text-primary-green font-black hover:underline cursor-pointer"
          >
            {isRegister ? 'ইতিমধ্যে খাতা খুলেছেন? লগইন করুন' : 'নতুন খাতা খুলবেন? রেজিস্ট্রেশন করুন'}
          </button>
        </div>

        {/* Google Popup login option */}
        <div className="pt-1">
          <button 
            onClick={handleGoogleLogin} 
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 py-2 rounded-xl text-[11px] font-bold text-slate-700 transition-all cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-red-500" />
            গুগল (Google) দিয়ে সরাসরি লগইন
          </button>
        </div>
      </div>
    </div>
  );
}

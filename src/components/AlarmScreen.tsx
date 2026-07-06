import React, { useState } from 'react';
import { ArrowLeft, Bell, BellOff, Trash2, Plus, Clock, HelpCircle } from 'lucide-react';
import { Alarm } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';

interface AlarmScreenProps {
  alarms: Alarm[];
  onAddAlarm: (time: string, note: string, repeat: string[]) => void;
  onToggleAlarm: (id: string) => void;
  onDeleteAlarm: (id: string) => void;
  onBack: () => void;
}

export default function AlarmScreen({
  alarms,
  onAddAlarm,
  onToggleAlarm,
  onDeleteAlarm,
  onBack,
}: AlarmScreenProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [time, setTime] = useState('09:00');
  const [note, setNote] = useState('');
  const [repeat, setRepeat] = useState<string[]>(['প্রতিদিন']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!time) return;

    // Convert 24h to 12h formatted English AM/PM string
    const [hStr, mStr] = time.split(':');
    let h = parseInt(hStr);
    const m = mStr;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // first hour is 12
    const hFormatted = h < 10 ? '0' + h : String(h);
    const timeFormatted = `${hFormatted}:${m} ${ampm}`;

    onAddAlarm(timeFormatted, note || 'ঋণ পরিশোধ তাগিদ', repeat);
    setNote('');
    setTime('09:00');
    setIsAddOpen(false);
    playClickSound();
  };

  const handleDayToggle = (day: string) => {
    if (repeat.includes(day)) {
      setRepeat(repeat.filter((d) => d !== day));
    } else {
      if (repeat.includes('প্রতিদিন')) {
        setRepeat([day]);
      } else {
        setRepeat([...repeat, day]);
      }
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
          <span className="font-semibold text-lg tracking-wide">পেমেন্ট এলার্ম</span>
        </div>
        <Bell className="w-5 h-5 opacity-90 animate-swing" />
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20">
        {/* Banner Explainer */}
        <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-xs text-primary-green flex items-start gap-2 leading-relaxed">
          <Clock className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold">সময়মতো তাগাদা পাঠান:</span> দেনাদার ব্যক্তিদের বা কোনো বাকির কিস্তি পরিশোধের সময় স্মরণ করতে এলার্ম রিমাইন্ডার সেট করে রাখুন।
          </div>
        </div>

        {/* Alarms list */}
        <div className="space-y-3">
          {alarms.map((al) => (
            <div 
              key={al.id} 
              className={`bg-white border rounded-2xl p-4 shadow-xs relative flex items-center justify-between transition-all ${
                al.enabled ? 'border-primary-green/30' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${
                  al.enabled ? 'bg-emerald-50 text-primary-green' : 'bg-slate-50 text-slate-400'
                }`}>
                  {al.enabled ? <Bell className="w-5 h-5 animate-pulse" /> : <BellOff className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-mono font-black text-slate-800 text-sm">{toBengaliDigit(al.time)}</h4>
                  <p className="text-xs text-slate-600 font-semibold">{al.note}</p>
                  <span className="text-[10px] text-slate-400 font-medium">রিপিট: {al.repeat.join(', ')}</span>
                </div>
              </div>

              {/* Toggle slider and trash */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { playClickSound(); onToggleAlarm(al.id); }}
                  className={`relative w-9 h-5 rounded-full transition-colors ${
                    al.enabled ? 'bg-primary-green' : 'bg-slate-300'
                  }`}
                >
                  <span className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform ${
                    al.enabled ? 'translate-x-[18px]' : 'translate-x-0'
                  }`} />
                </button>
                <button
                  onClick={() => { playClickSound(); onDeleteAlarm(al.id); }}
                  className="p-1 px-1.5 text-slate-300 hover:text-red-500 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Add Alarm */}
      <div className="absolute bottom-4 left-0 right-0 px-4 shrink-0 transition-all z-20">
        <button
          onClick={() => { playClickSound(); setIsAddOpen(true); }}
          className="w-full bg-primary-green hover:bg-dark-green text-white font-medium py-3 rounded-full shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
        >
          <Plus className="w-5 h-5" />
          রিমাইন্ডার সেট করুন
        </button>
      </div>

      {/* Add Alarm Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-primary-green text-white px-4 py-3.5 flex justify-between items-center">
              <span className="font-semibold text-sm">নতুন পেমেন্ট রিমাইন্ডার</span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">সময় নির্বাচন করুন</label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">এলার্ম বিবরণ / রিমার্ক</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মনিরের থেকে বাকির তাগাদা বা কিস্তি পরিশোধ"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">রিপিট নির্ধারণ</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['প্রতিদিন', 'শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'].map((day) => {
                    const active = repeat.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => handleDayToggle(day)}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition-all ${
                          active
                            ? 'bg-light-green border-primary-green text-primary-green'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg transition-all"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-dark-green text-white font-semibold py-2 rounded-lg transition-all"
                >
                  নির্ধারণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Trash2, Edit2, Plus, X, Search, CloudLightning, FileText, MoreVertical, Mic, MicOff, Calendar, Folder, Copy, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { Note } from '../types';
import { playClickSound } from '../utils';
import { useFormBackup } from '../hooks/useFormBackup';

interface NotebookScreenProps {
  notes: Note[];
  onAddNote: (title: string, content: string, folder?: string) => void;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onBack: () => void;
}

export default function NotebookScreen({ notes, onAddNote, onUpdateNote, onDeleteNote, onBack }: NotebookScreenProps) {
  const [activeTab, setActiveTab] = useState<'notes' | 'calendar' | 'folders'>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  
  // Persistent draft form backup using custom hook
  const [draft, setDraft, clearDraft] = useFormBackup<{ title: string; content: string }>(
    'hisebi_note_draft',
    { title: '', content: '' }
  );

  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => (new Date(year, month, 1).getDay() + 1) % 7;

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const paddingDays = Array.from({ length: firstDay }, (_, i) => i);

  const [isListening, setIsListening] = useState(false);

  React.useEffect(() => {
    return () => {
      // Cleanup recognition on unmount
      if ((window as any).hisebi_recognition) {
        try {
          (window as any).hisebi_recognition.stop();
        } catch (e) {}
      }
    };
  }, []);

  const toggleListening = () => {
    playClickSound();
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("দুঃখিত, আপনার ব্রাউজারটি ভয়েস রেকর্ডিং বা স্পিচ রিকগনিশন সমর্থন করে না। গুগল ক্রোম বা মাইক্রোসফট এজ ব্রাউজার ব্যবহার করুন।");
      return;
    }

    if (isListening) {
      if ((window as any).hisebi_recognition) {
        try {
          (window as any).hisebi_recognition.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListening(false);
    } else {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'bn-BD'; // Default to Bengali transcription

        rec.onstart = () => {
          setIsListening(true);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[event.results.length - 1][0].transcript;
          if (transcript) {
            setDraft(prev => ({
              ...prev,
              content: prev.content ? `${prev.content.trim()} ${transcript.trim()}` : transcript.trim()
            }));
          }
        };

        rec.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        (window as any).hisebi_recognition = rec;
        rec.start();
      } catch (err) {
        console.error('Speech recognition failed to start', err);
        setIsListening(false);
      }
    }
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    if ((window as any).hisebi_recognition && isListening) {
      try {
        (window as any).hisebi_recognition.stop();
      } catch (e) {}
      setIsListening(false);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.content.trim()) return;
    onAddNote(draft.title, draft.content, selectedFolder || undefined);
    clearDraft();
    closeAddModal();
    playClickSound();
  };

  const filteredNotes = [...notes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter(note => 
    (selectedFolder ? note.folder === selectedFolder : true) &&
    (note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    note.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-1 hover:bg-emerald-700/50 rounded-full transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">নোট বুক</span>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex bg-white shadow-sm border-b border-slate-100">
        {[
          { id: 'notes', label: 'নোটসমূহ', icon: BookOpen },
          { id: 'calendar', label: 'ক্যালেন্ডার', icon: Calendar },
          { id: 'folders', label: 'ফোল্ডার', icon: Folder },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { 
                playClickSound(); 
                setActiveTab(tab.id as any); 
                if(tab.id !== 'notes') setSelectedFolder(null); 
            }}
            className={`flex-1 py-3 flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${activeTab === tab.id ? 'text-primary-green border-b-2 border-primary-green' : 'text-slate-500'}`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'notes' && (
          <>
            <div className="px-3.5 pt-3 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="নোট খুঁজুন..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white text-slate-700 text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-200 outline-none focus:border-primary-green focus:ring-1 focus:ring-primary-green"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pb-20 p-3.5 bg-light-green">
              {filteredNotes.length === 0 ? (
                <div className="col-span-2 flex flex-col items-center justify-center py-20 text-slate-400">
                  <BookOpen className="w-12 h-12 text-slate-200 mb-2" />
                  <p className="text-xs">কোনো নোট পাওয়া যায়নি</p>
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div 
                    key={note.id}
                    onClick={() => { setSelectedNote(note); setIsEditing(false); setEditTitle(note.title); setEditContent(note.content); }}
                    className="bg-white rounded-lg p-3 shadow-sm border border-primary-green/20 flex flex-col gap-2 cursor-pointer hover:border-primary-green transition-all"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="font-semibold text-sm text-slate-800 truncate">{note.title}</h4>
                      <span className="text-[9px] text-slate-400 whitespace-nowrap">{note.date.split(' ')[0]}</span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-3 flex-1">{note.content}</p>
                    
                    <div className="flex items-center justify-between text-slate-400 pt-2 border-t border-primary-green/20">
                      <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(note.content); alert("কপি করা হয়েছে"); }}><Copy className="w-3.5 h-3.5" /></button>
                      <button onClick={(e) => { e.stopPropagation(); setSelectedNote(note); setIsEditing(true); setEditTitle(note.title); setEditContent(note.content); }} className="text-blue-500"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }} className="text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
        
        {activeTab === 'calendar' && (
          <div className="p-4 bg-emerald-50 min-h-full">
            <div className="flex justify-between items-center mb-4">
              <select 
                value={currentDate.getFullYear()}
                onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value), currentDate.getMonth(), 1))}
                className="bg-white p-2 rounded-lg text-sm border-primary-green border">
                {Array.from({length: 75}, (_, i) => 2026 + i).map(year => <option key={year} value={year}>{year}</option>)}
              </select>
              <select 
                value={currentDate.getMonth()}
                onChange={(e) => setCurrentDate(new Date(currentDate.getFullYear(), parseInt(e.target.value), 1))}
                className="bg-white p-2 rounded-lg text-sm border-primary-green border">
                {['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'].map((month, i) => <option key={i} value={i}>{month}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2 font-semibold bg-white p-2 rounded-lg">
                {['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {paddingDays.map((_, i) => <div key={`p-${i}`}></div>)}
                {days.map((day) => (
                    <button key={day} onClick={() => setIsAddModalOpen(true)} className="aspect-square flex items-center justify-center bg-white border border-primary-green/20 rounded-lg text-xs hover:border-primary-green hover:bg-white">{day}</button>
                ))}
            </div>
          </div>
        )}
        
        {activeTab === 'folders' && (
          <div className="p-4 space-y-2 bg-emerald-50 min-h-full">
            {['ব্যক্তিগত', 'কাজের হিসাব', 'পছন্দনীয়'].map(folder => (
                <div 
                  key={folder} 
                  onClick={() => { setSelectedFolder(folder); setActiveTab('notes'); }}
                  className="bg-white p-4 rounded-xl border border-primary-green/20 flex items-center gap-3 text-sm text-slate-700 cursor-pointer hover:bg-emerald-50"
                >
                    <Folder className="w-5 h-5 text-primary-green" />
                    {folder}
                </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Add Note Actionbar - ONLY on notes tab */}
      {activeTab === 'notes' && (
        <button
          onClick={() => { playClickSound(); setIsAddModalOpen(true); }}
          className="fixed bottom-6 right-6 bg-[#0E7490] hover:bg-[#0D687D] text-white p-4 rounded-full shadow-lg z-40 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Add Note Modal */}
      {isAddModalOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-primary-green text-white px-4 py-3.5 flex justify-between items-center">
              <span className="font-semibold text-sm">নতুন নোট যোগ করুন</span>
              <button 
                onClick={closeAddModal}
                className="p-1 hover:bg-white/20 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">নোটের বিষয় / শিরোনাম</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: হিসাবের বিবরণ বা কবিতা"
                  value={draft.title}
                  onChange={(e) => setDraft(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-600 font-medium">বিস্তারিত বিবরণ</label>
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer active:scale-95 ${
                      isListening 
                        ? 'bg-rose-50 text-rose-650 border-rose-250 animate-pulse' 
                        : 'bg-emerald-50 border-emerald-100 text-primary-green hover:bg-emerald-100'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        রেকর্ডিং বন্ধ করুন
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        কণ্ঠস্বর দিয়ে লিখুন
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="এখানে আপনার হিসাব বা প্রয়োজনীয় কাজের বিবরণ লিখুন..."
                  value={draft.content}
                  onChange={(e) => setDraft(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 ml-1 rounded-lg transition-all"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-dark-green text-white font-medium py-2 rounded-lg transition-all"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Note Detail Modal */}
      {selectedNote && (
        <div className="absolute inset-0 bg-emerald-50 z-50 flex flex-col">
          <div className="px-4 py-3 flex justify-between items-center shrink-0 border-b border-emerald-200">
            <button onClick={() => setSelectedNote(null)} className="p-1"><ArrowLeft className="w-5 h-5 text-slate-700" /></button>
            {isEditing ? (
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="font-semibold text-sm bg-transparent border-b border-slate-400 text-slate-800" />
            ) : (
              <span className="font-semibold text-sm truncate text-slate-800">{selectedNote.title}</span>
            )}
            <div className="flex gap-2">
                {isEditing ? (
                    <button onClick={() => { onUpdateNote({ ...selectedNote, title: editTitle, content: editContent }); setIsEditing(false); setSelectedNote({ ...selectedNote, title: editTitle, content: editContent }); }} className="p-1"><Save className="w-5 h-5 text-slate-700" /></button>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="p-1"><Edit2 className="w-5 h-5 text-slate-700" /></button>
                )}
            </div>
          </div>
          
          {/* Lined Paper Background */}
          <div className="flex-1 overflow-y-auto p-4 bg-emerald-50" style={{ backgroundImage: 'linear-gradient(#a7f3d0 1px, transparent 1px)', backgroundSize: '100% 24px' }}>
            {isEditing ? (
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full h-full bg-transparent text-sm text-slate-800 outline-none resize-none" />
            ) : (
              <div className="text-sm text-slate-800 whitespace-pre-wrap">{selectedNote.content}</div>
            )}
          </div>
          
          {/* Navigation */}
          <div className="flex justify-between p-4 border-t border-emerald-200">
            <button disabled={filteredNotes.indexOf(selectedNote) === 0} onClick={() => { const idx = filteredNotes.indexOf(selectedNote); if (idx > 0) setSelectedNote(filteredNotes[idx - 1]); }}><ChevronLeft /></button>
            <button disabled={filteredNotes.indexOf(selectedNote) === filteredNotes.length - 1} onClick={() => { const idx = filteredNotes.indexOf(selectedNote); if (idx < filteredNotes.length - 1) setSelectedNote(filteredNotes[idx + 1]); }}><ChevronRight /></button>
          </div>
        </div>
      )}
    </div>
  );
}

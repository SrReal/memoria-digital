import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Printer, 
  Trash2, 
  Edit2, 
  Search, 
  Shield, 
  Info,
  Download,
  Upload,
  X,
  Eye,
  EyeOff,
  User,
  Key,
  Lock,
  MessageSquare,
  Send,
  Loader2,
  Sparkles,
  Link as LinkIcon,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { 
  Category, 
  LegacyEntry, 
  CATEGORIES, 
  ICON_MAP 
} from './types';
import { translations, Language } from './i18n';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('memoria-lang') as Language) || 'es';
    }
    return 'es';
  });

  const t = translations[language];

  const [entries, setEntries] = useState<LegacyEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LegacyEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'Todos'>('Todos');
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [isIconDropdownOpen, setIsIconDropdownOpen] = useState(false);
  
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string | null>(null);
  const [legacyNote, setLegacyNote] = useState('');
  const [legacyNoteDraft, setLegacyNoteDraft] = useState('');
  const [isLegacySaving, setIsLegacySaving] = useState(false);

  const ICON_COLORS = [
    { name: 'Zinc', value: 'text-zinc-900', bg: 'bg-zinc-900' },
    { name: 'Azul', value: 'text-blue-600', bg: 'bg-blue-600' },
    { name: 'Rojo', value: 'text-red-600', bg: 'bg-red-600' },
    { name: 'Verde', value: 'text-emerald-600', bg: 'bg-emerald-600' },
    { name: 'Púrpura', value: 'text-purple-600', bg: 'bg-purple-600' },
    { name: 'Ámbar', value: 'text-amber-600', bg: 'bg-amber-600' },
    { name: 'Índigo', value: 'text-indigo-600', bg: 'bg-indigo-600' },
  ];

  const [formData, setFormData] = useState<Partial<LegacyEntry>>({
    category: 'Bancos',
    iconName: 'Banknote',
    iconColor: 'text-zinc-900',
    title: '',
    username: '',
    password: '',
    route: '',
    url: '',
    notes: ''
  });

  useEffect(() => {
    fetchEntries();
    fetchLegacyNote();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!sessionIdRef.current) {
      const storedId = window.localStorage.getItem('memoria-chat-session-id');
      if (storedId) {
        sessionIdRef.current = storedId;
      } else {
        const newId = crypto.randomUUID();
        sessionIdRef.current = newId;
        window.localStorage.setItem('memoria-chat-session-id', newId);
      }
    }
  }, []);

  const toggleLanguage = () => {
    const newLang = language === 'es' ? 'en' : 'es';
    setLanguage(newLang);
    localStorage.setItem('memoria-lang', newLang);
  };

  const fetchEntries = async () => {
    try {
      const res = await fetch('/api/entries');
      const data = await res.json();
      if (Array.isArray(data)) {
        setEntries(
          data.map((entry: LegacyEntry) => ({
            ...entry,
            route: entry.route ?? ''
          }))
        );
      } else {
        setEntries([]);
      }
    } catch (err) {
      console.error('Error al cargar entradas:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLegacyNote = async () => {
    try {
      const res = await fetch('/api/legacy-note', {
        headers: { Accept: 'application/json' },
      });
      const raw = await res.text();
      if (!res.ok) {
        throw new Error(raw || 'Respuesta no satisfactoria');
      }
      if (!raw) {
        setLegacyNote('');
        setLegacyNoteDraft('');
        return;
      }
      const data = JSON.parse(raw);
      const note = typeof data?.note === 'string' ? data.note : '';
      setLegacyNote(note);
      setLegacyNoteDraft(note);
    } catch (err) {
      console.error('Error al cargar nota de legado:', err);
      setLegacyNote('');
      setLegacyNoteDraft('');
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesSearch = entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          entry.notes?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'Todos' || entry.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [entries, searchQuery, activeCategory]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    const entryData = {
      ...formData,
      route: formData.route?.trim() ? formData.route.trim() : undefined,
      updatedAt: Date.now()
    };

    try {
      if (editingEntry) {
        await fetch(`/api/entries/${editingEntry.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entryData)
        });
      } else {
        const newEntry = {
          ...entryData,
          id: crypto.randomUUID()
        };
        await fetch('/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newEntry)
        });
      }
      fetchEntries();
      closeForm();
    } catch (err) {
      console.error('Error al guardar:', err);
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
    setIsIconDropdownOpen(false);
    setFormData({
      category: 'Bancos',
      iconName: 'Banknote',
      iconColor: 'text-zinc-900',
      title: '',
      username: '',
      password: '',
      route: '',
      url: '',
      notes: ''
    });
  };

  const startEdit = (entry: LegacyEntry) => {
    setEditingEntry(entry);
    setFormData({
      ...entry,
      route: entry.route ?? '',
    });
    setIsFormOpen(true);
  };

  const deleteEntry = async (id: string) => {
    if (confirm(t.confirmDelete)) {
      try {
        await fetch(`/api/entries/${id}`, { method: 'DELETE' });
        fetchEntries();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const exportData = () => {
    const payload = {
      legacyNote,
      entries,
    };
    const dataStr = JSON.stringify(payload, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `memoria-legado-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);

        const entriesToImport: any[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.entries) ? parsed.entries : null;
        if (!Array.isArray(entriesToImport)) throw new Error('Formato inválido');

        // Importar uno a uno al servidor
        for (const entry of entriesToImport) {
          await fetch('/api/entries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...entry,
              route: entry.route ?? '',
              id: entry.id || crypto.randomUUID(),
            })
          });
        }

        if (!Array.isArray(parsed) && typeof parsed?.legacyNote === 'string') {
          await fetch('/api/legacy-note', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ note: parsed.legacyNote })
          });
          setLegacyNote(parsed.legacyNote);
          setLegacyNoteDraft(parsed.legacyNote);
        }
        fetchEntries();
        alert(t.importSuccess);
      } catch (err) {
        console.error('Error al importar:', err);
        alert(t.importError);
      }
    };
    reader.readAsText(file);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isAiLoading) return;

    const userMsg = chatInput.trim();
    const sessionId = sessionIdRef.current;

    if (!sessionId) {
      console.error('Chat session sin sessionId');
      setChatMessages(prev => [...prev, { role: 'ai', text: t.chatSessionError }]);
      return;
    }

    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsAiLoading(true);

    try {
      const context = entries
        .map(e => `- ${e.title} (${e.category}):\n  Usuario: ${e.username || 'n/a'}\n  Ruta: ${e.route || 'n/a'}\n  Notas: ${(e.notes || 'Sin notas').split('\n').join(' ')}`)
        .join('\n');
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, context, sessionId, language })
      });
      const data = await res.json();

      if (data.error) throw new Error(data.error);
      if (Array.isArray(data.history)) {
        setChatMessages(
          data.history.map((turn: { role: 'user' | 'assistant'; text: string }) => ({
            role: turn.role === 'assistant' ? 'ai' : 'user',
            text: turn.text,
          }))
        );
      } else {
        setChatMessages(prev => [...prev, { role: 'ai', text: data.text }]);
      }
    } catch (err) {
      console.error('Error AI:', err);
      setChatMessages(prev => [...prev, { role: 'ai', text: t.chatError }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleLegacyNoteSave = async () => {
    setIsLegacySaving(true);
    try {
      const res = await fetch('/api/legacy-note', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ note: legacyNoteDraft }),
      });
      const raw = await res.text();
      if (!res.ok) {
        throw new Error(raw || 'Respuesta no satisfactoria');
      }
      const data = raw ? JSON.parse(raw) : {};
      const note = typeof data?.note === 'string' ? data.note : legacyNoteDraft;
      setLegacyNote(note);
      setLegacyNoteDraft(note);
    } catch (err) {
      console.error('Error al guardar nota de legado:', err);
      alert('No se pudo guardar la nota de legado. Intenta nuevamente.');
    } finally {
      setIsLegacySaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* --- DASHBOARD VIEW (no-print) --- */}
      <div className="flex-1 flex flex-col no-print">
        <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center">
                <img src="/icon.png" alt="Memoria" className="w-10 h-10" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">{t.title}</h1>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{t.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 mr-2">
                <span className={cn("text-xs font-bold", language === 'es' ? "text-zinc-900" : "text-zinc-400")}>ES</span>
                <button 
                  onClick={toggleLanguage}
                  className="w-10 h-5 bg-zinc-200 rounded-full relative transition-colors duration-200 focus:outline-none"
                >
                  <div className={cn(
                    "absolute top-1 left-1 w-3 h-3 rounded-full bg-white transition-transform duration-200",
                    language === 'en' ? "translate-x-5 bg-zinc-900" : "bg-zinc-600"
                  )} />
                </button>
                <span className={cn("text-xs font-bold", language === 'en' ? "text-zinc-900" : "text-zinc-400")}>EN</span>
              </div>

              <button 
                onClick={() => {
                  window.scrollTo(0,0);
                  setTimeout(() => window.print(), 100);
                }} 
                className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors" 
                title={t.printLegacy}
              >
                <Printer className="w-5 h-5" />
              </button>
              <button 
                onClick={exportData} 
                className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors" 
                title={t.exportJson}
              >
                <Download className="w-5 h-5" />
              </button>
              <label className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer" title={t.importJson}>
                <Upload className="w-5 h-5" />
                <input type="file" accept=".json" onChange={importData} className="hidden" />
              </label>
              <div className="w-px h-6 bg-zinc-200 mx-2" />
              <button 
                onClick={() => setIsFormOpen(true)}
                className="bg-zinc-900 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-zinc-800 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                {t.newEntry}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-zinc-900 mb-2">{language === 'es' ? 'Tu Legado Digital' : 'Your Digital Legacy'}</h2>
            <p className="text-zinc-500 max-w-2xl">
              {language === 'es' 
                ? 'Organiza tu información vital. Los datos se guardan de forma segura en una base de datos local (SQLite).'
                : 'Organize your vital information. Data is stored securely in a local database (SQLite).'}
            </p>
          </div>

          <div className="mb-10 bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900">{t.legacyNoteTitle}</h3>
                <p className="text-sm text-zinc-500">{t.legacyNoteDesc}</p>
              </div>
            </div>
            <textarea
              rows={4}
              value={legacyNoteDraft}
              onChange={(e) => setLegacyNoteDraft(e.target.value)}
              placeholder={t.legacyNotePlaceholder}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-900 resize-y"
            />
            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={handleLegacyNoteSave}
                disabled={isLegacySaving}
                className="px-5 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 disabled:opacity-60"
              >
                {isLegacySaving ? t.saving : t.saveNote}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
              <button 
                onClick={() => setActiveCategory('Todos')}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
                  activeCategory === 'Todos' ? "bg-zinc-900 text-white shadow-md" : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-300"
                )}
              >
                {t.all}
              </button>
              {CATEGORIES.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
                    activeCategory === cat ? "bg-zinc-900 text-white shadow-md" : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-300"
                  )}
                >
                  {t.categories[cat as keyof typeof t.categories] || cat}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-zinc-300" />
            </div>
          ) : filteredEntries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredEntries.map((entry) => {
                  const Icon = ICON_MAP[entry.iconName] || Lock;
                  const noteLines = entry.notes ? entry.notes.split(/\r?\n/) : [];
                  const noteFirstLine = noteLines[0] ?? '';
                  const noteHasMore = noteLines.length > 1;
                  const isRouteLink = entry.route?.startsWith('http://') || entry.route?.startsWith('https://');
                  return (
                    <motion.div
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group bg-white border border-zinc-200 rounded-2xl p-5 hover:shadow-xl hover:shadow-zinc-200/50 transition-all duration-300 relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300",
                          // Mapeo explícito para que Tailwind detecte las clases
                          entry.iconColor === 'text-blue-600' ? 'bg-blue-100' :
                          entry.iconColor === 'text-red-600' ? 'bg-red-100' :
                          entry.iconColor === 'text-emerald-600' ? 'bg-emerald-100' :
                          entry.iconColor === 'text-purple-600' ? 'bg-purple-100' :
                          entry.iconColor === 'text-amber-600' ? 'bg-amber-100' :
                          entry.iconColor === 'text-indigo-600' ? 'bg-indigo-100' :
                          'bg-zinc-100',
                          // Hover dinámico
                          entry.iconColor === 'text-blue-600' ? 'group-hover:bg-blue-600' :
                          entry.iconColor === 'text-red-600' ? 'group-hover:bg-red-600' :
                          entry.iconColor === 'text-emerald-600' ? 'group-hover:bg-emerald-600' :
                          entry.iconColor === 'text-purple-600' ? 'group-hover:bg-purple-600' :
                          entry.iconColor === 'text-amber-600' ? 'group-hover:bg-amber-600' :
                          entry.iconColor === 'text-indigo-600' ? 'group-hover:bg-indigo-600' :
                          'group-hover:bg-zinc-900',
                          "group-hover:text-white"
                        )}>
                          <Icon className={cn("w-6 h-6 transition-colors duration-300", entry.iconColor || "text-zinc-900", "group-hover:text-white")} />
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => startEdit(entry)} className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteEntry(entry.id)} className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1 mb-4">
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                          {t.categories[entry.category as keyof typeof t.categories] || entry.category}
                        </p>
                        <h3 className="text-lg font-bold text-zinc-900 truncate">{entry.title}</h3>
                      </div>

                      <div className="space-y-3">
                        {entry.username && (
                          <div className="flex items-center gap-2 text-sm">
                            <User className="w-3.5 h-3.5 text-zinc-400" />
                            <span className="text-zinc-600 font-medium truncate">{entry.username}</span>
                          </div>
                        )}
                        {entry.password && (
                          <div className="flex items-center justify-between bg-zinc-50 rounded-lg px-3 py-2 border border-zinc-100">
                            <div className="flex items-center gap-2 text-sm">
                              <Key className="w-3.5 h-3.5 text-zinc-400" />
                              <span className="font-mono text-zinc-600">
                                {showPasswords[entry.id] ? entry.password : '••••••••'}
                              </span>
                            </div>
                            <button onClick={() => setShowPasswords(p => ({...p, [entry.id]: !p[entry.id]}))} className="text-zinc-400 hover:text-zinc-900">
                              {showPasswords[entry.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        )}
                        {entry.route && (
                          <div className="pt-3 border-t border-zinc-100">
                            <p className="text-xs uppercase text-zinc-400 font-semibold mb-1">{t.route}</p>
                            <div className="text-sm text-zinc-600 break-all">
                              {isRouteLink ? (
                                <a
                                  href={entry.route}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  {entry.route}
                                </a>
                              ) : (
                                <span className="font-medium">{entry.route}</span>
                              )}
                            </div>
                          </div>
                        )}
                        {entry.notes && (
                          <div className="pt-3 border-t border-zinc-100">
                            <p className="text-xs uppercase text-zinc-400 font-semibold mb-1">{t.notes}</p>
                            <p className="text-xs text-zinc-500 italic">
                              “{noteFirstLine}{noteHasMore ? '…' : ''}”
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white border-2 border-dashed border-zinc-200 rounded-3xl">
              <Shield className="text-zinc-200 w-12 h-12 mb-4" />
              <h3 className="text-lg font-bold text-zinc-900">{t.noEntries}</h3>
              <p className="text-zinc-500 mb-6">{t.noEntriesDesc}</p>
              <button onClick={() => setIsFormOpen(true)} className="bg-zinc-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-zinc-800 transition-all">
                {t.addFirstEntry}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* --- CHAT WIDGET --- */}
      <div className="fixed bottom-6 right-6 z-40 no-print">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute bottom-16 right-0 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col h-[500px]"
            >
              <div className="p-4 bg-zinc-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="font-bold">{t.aiAssistant}</span>
                </div>
                <button onClick={() => setIsChatOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {chatMessages.length === 0 && (
                  <div className="text-center py-10 text-zinc-400">
                    <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">{t.chatWelcome}</p>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[80%] p-3 rounded-2xl text-sm",
                      msg.role === 'user' ? "bg-zinc-900 text-white rounded-tr-none" : "bg-zinc-100 text-zinc-800 rounded-tl-none"
                    )}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-100 p-3 rounded-2xl rounded-tl-none">
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-4 border-t border-zinc-100 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={t.chatPlaceholder}
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-zinc-900"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isAiLoading}
                  className="bg-zinc-900 text-white p-2 rounded-xl hover:bg-zinc-800 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 bg-zinc-900 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      {/* --- FORM MODAL --- */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeForm} className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between gap-3">
                <button
                  type="submit"
                  form="entry-form"
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-emerald-600 border border-emerald-200 rounded-xl bg-emerald-50/60 hover:bg-emerald-100 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {t.save}
                </button>
                <h2 className="text-xl font-bold flex-1 text-center">{editingEntry ? t.editEntry : t.newEntry}</h2>
                <button onClick={closeForm} className="p-2 hover:bg-zinc-100 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              </div>

              <form id="entry-form" onSubmit={handleSave} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.category}</label>
                    <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value as Category})} className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 focus:outline-none focus:border-zinc-900">
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{t.categories[cat as keyof typeof t.categories] || cat}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2 relative">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.icon}</label>
                    <button type="button" onClick={() => setIsIconDropdownOpen(!isIconDropdownOpen)} className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {(() => { const Icon = ICON_MAP[formData.iconName || 'Lock'] || Lock; return <Icon className={cn("w-5 h-5", formData.iconColor)} />; })()}
                        <span className="text-sm text-zinc-600">{formData.iconName}</span>
                      </div>
                    </button>
                    {isIconDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-zinc-200 rounded-xl shadow-xl z-50 p-2 grid grid-cols-5 gap-1 max-h-48 overflow-y-auto">
                        {Object.keys(ICON_MAP).map(name => {
                          const Icon = ICON_MAP[name];
                          return <button key={name} type="button" onClick={() => { setFormData({...formData, iconName: name}); setIsIconDropdownOpen(false); }} className={cn("w-10 h-10 rounded-lg flex items-center justify-center", formData.iconName === name ? "bg-zinc-900 text-white" : "hover:bg-zinc-100 text-zinc-500")}><Icon className="w-5 h-5" /></button>
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.color}</label>
                  <div className="flex gap-3 flex-wrap">
                    {ICON_COLORS.map(color => (
                      <button key={color.value} type="button" onClick={() => setFormData({...formData, iconColor: color.value})} className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2", formData.iconColor === color.value ? "border-zinc-900 scale-110" : "border-transparent")}>
                        <div className={cn("w-5 h-5 rounded-full", color.bg, color.value)} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.entryTitle}</label>
                  <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 focus:outline-none focus:border-zinc-900" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.username}</label>
                    <input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 focus:outline-none focus:border-zinc-900" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.password}</label>
                    <input type="text" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 focus:outline-none focus:border-zinc-900" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.route}</label>
                  <input
                    type="text"
                    value={formData.route || ''}
                    onChange={(e) => setFormData({...formData, route: e.target.value})}
                    placeholder={t.routePlaceholder}
                    className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{t.notes}</label>
                  <textarea rows={3} value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-zinc-900 resize-none" />
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- PRINT VIEW --- */}
      <div className="hidden print:block p-10 bg-white text-zinc-900 text-[11px] leading-snug">
        <div className="max-w-4xl mx-auto">
          <header className="mb-6 pb-3 border-b border-zinc-200">
            <h1 className="text-2xl font-semibold tracking-wide text-zinc-800">{t.printTitle}</h1>
            <p className="text-[9px] text-zinc-500 mt-1">{t.printConfidential}</p>
          </header>

          <section className="mb-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-500 mb-2">{t.printGeneralNote}</h2>
            <div className="border border-zinc-200 rounded-lg p-3 whitespace-pre-wrap bg-zinc-50 text-[11px] leading-snug">
              {legacyNote.trim() ? legacyNote : t.printNoNote}
            </div>
          </section>

          {CATEGORIES.map(cat => {
            const catEntries = entries.filter(e => e.category === cat);
            if (catEntries.length === 0) return null;
            return (
              <section key={cat} className="mb-8 break-inside-avoid">
                <h2 className="text-[9px] font-semibold uppercase tracking-[0.35em] text-zinc-500 mb-2">
                  {t.categories[cat as keyof typeof t.categories] || cat}
                </h2>
                <div className="space-y-3">
                  {catEntries.map(entry => {
                    const Icon = ICON_MAP[entry.iconName] || Lock;
                    const route = entry.route?.trim();
                    const username = entry.username?.trim();
                    const password = entry.password?.trim();
                    const notes = entry.notes?.trim();

                    return (
                      <article key={entry.id} className="border border-zinc-200 rounded-lg p-3 bg-white">
                        <header className="flex items-center gap-2 mb-2">
                          <div className={cn('w-8 h-8 rounded-md flex items-center justify-center text-white', entry.iconColor)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-[12px] font-semibold text-zinc-800">{entry.title}</h3>
                            <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-400">
                              {t.categories[entry.category as keyof typeof t.categories] || entry.category}
                            </p>
                          </div>
                        </header>
                        {route && (
                          <div className="mb-1">
                            <span className="font-semibold text-zinc-600">{t.route}:</span>{' '}
                            <span className="text-zinc-700 break-all">{route}</span>
                          </div>
                        )}
                        {(username || password) && (
                          <div className="flex justify-between gap-6 mb-1">
                            {username && (
                              <div>
                                <span className="font-semibold text-zinc-600">{t.username}:</span>{' '}
                                <span className="text-zinc-700">{username}</span>
                              </div>
                            )}
                            {password && (
                              <div>
                                <span className="font-semibold text-zinc-600">{t.password}:</span>{' '}
                                <span className="font-mono text-[11px] text-zinc-800">{password}</span>
                              </div>
                            )}
                          </div>
                        )}
                        {notes && (
                          <div>
                            <span className="block font-semibold text-zinc-600 mb-1">{t.notes}:</span>
                            <div className="text-zinc-700 whitespace-pre-wrap">{notes}</div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

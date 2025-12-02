import React, { useState, useEffect, useRef } from 'react';
import { 
  HomeIcon, QuestIcon, ChartIcon, UserIcon, PlusIcon, 
  SwordIcon, ShieldIcon, FlameIcon, TrophyIcon, 
  CheckIcon, SparklesIcon, SkullIcon, HeartIcon, ZapIcon, CrossIcon 
} from './components/Icons';
import { Habit, UserStats, GameState, INITIAL_STATS, View, Achievement } from './types';
import { getAICoachResponse, generateQuest } from './services/geminiService';
import { playSound } from './utils/audio';

const STORAGE_KEY = 'levelup_life_data';

// --- Sub-Component: Add Habit Modal ---
interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (title: string, diff: 'easy'|'medium'|'hard', cat: 'health'|'intellect'|'social'|'spirit') => void;
}

const AddHabitModal = ({ isOpen, onClose, onAdd }: AddHabitModalProps) => {
  const [title, setTitle] = useState('');
  const [diff, setDiff] = useState<'easy'|'medium'|'hard'>('easy');
  const [cat, setCat] = useState<'health'|'intellect'|'social'|'spirit'>('health');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      playSound('open');
      setTitle('');
      setDiff('easy');
      setCat('health');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    playSound('success'); 
    
    setTimeout(() => {
        onAdd(title, diff, cat);
        onClose();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-cyber-darker border border-gray-700 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-float safe-area-bottom">
        <h2 className="text-xl font-bold mb-4 text-white">New Quest</h2>
        
        <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Quest Title</label>
              <input 
                autoFocus
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:outline-none transition-colors text-base"
                placeholder="e.g. Meditate for 10 min"
                value={title}
                onChange={e => setTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
                <select 
                  value={diff}
                  onChange={(e: any) => setDiff(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:outline-none text-base"
                  disabled={isSubmitting}
                >
                    <option value="easy">Easy (10 XP)</option>
                    <option value="medium">Medium (20 XP)</option>
                    <option value="hard">Hard (30 XP)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Attribute</label>
                <select 
                  value={cat}
                  onChange={(e: any) => setCat(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-cyber-primary focus:outline-none text-base"
                  disabled={isSubmitting}
                >
                    <option value="health">Health</option>
                    <option value="intellect">Intellect</option>
                    <option value="social">Social</option>
                    <option value="spirit">Spirit</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 font-bold active:scale-95 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`flex-1 py-3 rounded-lg font-bold shadow-[0_0_15px_#8b5cf6] flex items-center justify-center gap-2 transition-all ${isSubmitting ? 'bg-cyber-primary/50 cursor-not-allowed' : 'bg-cyber-primary text-white hover:bg-violet-600 active:scale-95'}`}
              >
                {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Summoning...
                    </>
                ) : (
                    'Create Quest'
                )}
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};

// --- Sub-Component: Launcher / Splash Screen ---
const Launcher = () => {
  return (
    <div className="min-h-screen bg-cyber-darker flex flex-col items-center justify-center relative overflow-hidden">
       {/* Ambient Background */}
       <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-cyber-primary/20 rounded-full blur-[120px] animate-pulse-fast"></div>
       <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-cyber-secondary/20 rounded-full blur-[120px] animate-pulse-fast" style={{animationDelay: '1s'}}></div>
       
       <div className="z-10 flex flex-col items-center">
          <div className="w-24 h-24 mb-6 bg-gradient-to-br from-cyber-primary to-cyber-secondary rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.5)] animate-float">
             <SwordIcon className="w-14 h-14 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-8 uppercase font-mono">
            QUEST
          </h1>
          
          <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden relative border border-gray-700">
             <div className="absolute top-0 left-0 h-full bg-cyber-primary animate-[shimmer_1.5s_infinite] w-full origin-left scale-x-0 animate-[grow_2s_ease-out_forwards]"></div>
             <style>{`
               @keyframes grow {
                 0% { transform: scaleX(0); }
                 100% { transform: scaleX(1); }
               }
             `}</style>
          </div>
          <p className="text-cyber-primary/60 text-xs mt-4 font-mono animate-pulse">
            LOADING ASSETS...
          </p>
       </div>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('HOME');
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [history, setHistory] = useState<{ date: string; completedCount: number }[]>([]);
  
  // AI State
  const [dailyQuest, setDailyQuest] = useState<{title: string, xp: number, description: string} | null>(null);
  const [aiChat, setAiChat] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Modal State
  const [isAddingHabit, setIsAddingHabit] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // --- Persistence & Initialization ---
  useEffect(() => {
    // Artificial delay for the launcher to be seen (feels more like a game)
    const initTimer = setTimeout(() => {
        const loadData = async () => {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            const parsed: GameState = JSON.parse(savedData);
            
            // --- Daily Reset Logic ---
            const lastDate = localStorage.getItem('last_login_date');
            const today = new Date().toISOString().split('T')[0];
            
            if (lastDate && lastDate !== today) {
            let damage = 0;
            let missedCount = 0;
            parsed.habits.forEach(h => {
                if (!h.completedToday) {
                damage += h.difficulty === 'hard' ? 15 : h.difficulty === 'medium' ? 10 : 5;
                missedCount++;
                h.streak = 0;
                }
                h.completedToday = false;
            });

            if (damage > 0) {
                parsed.stats.hp = Math.max(0, parsed.stats.hp - damage);
                setTimeout(() => {
                    playSound('damage');
                    alert(`New Day! You took ${damage} damage from ${missedCount} missed tasks.`);
                }, 1000);
            }
            }
            
            localStorage.setItem('last_login_date', today);
            setStats(parsed.stats);
            setHabits(parsed.habits);
            setAchievements(parsed.achievements);
            setHistory(parsed.history);
        } else {
            localStorage.setItem('last_login_date', new Date().toISOString().split('T')[0]);
            setHabits([
            { id: '1', title: 'Drink Water', difficulty: 'easy', streak: 0, completedToday: false, totalCompletions: 0, category: 'health' },
            { id: '2', title: 'Read 10 Pages', difficulty: 'medium', streak: 0, completedToday: false, totalCompletions: 0, category: 'intellect' },
            ]);
        }
        setLoading(false);
        };
        loadData();
    }, 2000); // 2 second Launcher screen
    return () => clearTimeout(initTimer);
  }, []);

  useEffect(() => {
    if (loading) return;
    const state: GameState = { stats, habits, achievements, history, inventory: [] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [stats, habits, achievements, history, loading]);

  useEffect(() => {
    if (!loading && !dailyQuest && habits.length > 0) {
      generateQuest(habits).then(setDailyQuest);
    }
  }, [loading, habits, dailyQuest]);

  // --- Game Logic ---
  const addXP = (amount: number) => {
    setStats(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let newHp = prev.hp;
      let newMaxHp = prev.maxHp;
      let newNextLevelXp = prev.xpToNextLevel;

      if (newXp >= prev.xpToNextLevel) {
        newLevel += 1;
        newXp = newXp - prev.xpToNextLevel;
        newNextLevelXp = Math.floor(prev.xpToNextLevel * 1.2);
        newMaxHp += 10;
        newHp = newMaxHp;
        
        setTimeout(() => {
            playSound('levelUp');
            alert(`LEVEL UP! You are now level ${newLevel}`);
        }, 300);
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        hp: newHp,
        maxHp: newMaxHp,
        xpToNextLevel: newNextLevelXp,
        gold: prev.gold + Math.floor(amount / 2)
      };
    });
  };

  const takeDamage = (amount: number) => {
    playSound('damage');
    setStats(prev => {
      const newHp = Math.max(0, prev.hp - amount);
      if (newHp === 0 && prev.hp > 0) {
        setTimeout(() => alert("YOU DIED. You lost a level and your gold."), 100);
        return {
          ...prev,
          hp: prev.maxHp,
          level: Math.max(1, prev.level - 1),
          gold: 0,
          xp: 0
        };
      }
      return { ...prev, hp: newHp };
    });
  };

  const toggleHabit = (id: string) => {
    const habit = habits.find(h => h.id === id);
    if (!habit) return;

    if (!habit.completedToday) {
      playSound('success');
      const xpGain = habit.difficulty === 'hard' ? 30 : habit.difficulty === 'medium' ? 20 : 10;
      addXP(xpGain);
      setStats(prev => ({ ...prev, streak: prev.streak + 1 }));
      
      setHabits(prev => prev.map(h => 
        h.id === id ? { ...h, completedToday: true, streak: h.streak + 1, totalCompletions: h.totalCompletions + 1, lastCompletedDate: new Date().toISOString() } : h
      ));
    } else {
      playSound('undo');
      setHabits(prev => prev.map(h => 
        h.id === id ? { ...h, completedToday: false, streak: Math.max(0, h.streak - 1), totalCompletions: Math.max(0, h.totalCompletions - 1) } : h
      ));
    }
  };

  const deleteHabit = (id: string) => {
    playSound('click');
    if(window.confirm('Delete this habit?')) {
        playSound('delete');
        setHabits(prev => prev.filter(h => h.id !== id));
    }
  };

  const triggerBadHabit = (habit: Habit) => {
    playSound('click');
    if(window.confirm(`Trigger bad habit penalty for ${habit.title}? -10 HP`)) {
        takeDamage(10);
    }
  };

  const createHabit = (title: string, diff: 'easy'|'medium'|'hard', cat: 'health'|'intellect'|'social'|'spirit') => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      title: title,
      difficulty: diff,
      category: cat,
      streak: 0,
      completedToday: false,
      totalCompletions: 0
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const handleAiMessage = async (mode: 'motivate' | 'roast' | 'suggest' = 'motivate') => {
    playSound('click');
    setIsAiThinking(true);
    const userMsg = aiInput || (mode === 'roast' ? "Roast me!" : "I need motivation.");
    
    setAiChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiInput('');

    setTimeout(() => chatContainerRef.current?.scrollTo(0, 9999), 100);

    const response = await getAICoachResponse(stats, habits, userMsg, mode);
    
    setAiChat(prev => [...prev, { role: 'model', text: response }]);
    setIsAiThinking(false);
    playSound('success'); 
    setTimeout(() => chatContainerRef.current?.scrollTo(0, 9999), 100);
  };

  const handleViewChange = (newView: View) => {
    playSound('click');
    setView(newView);
  };

  const getDifficultyColor = (diff: string) => {
    switch(diff) {
      case 'hard': return 'text-cyber-accent border-cyber-accent';
      case 'medium': return 'text-cyber-warning border-cyber-warning';
      default: return 'text-cyber-success border-cyber-success';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'health': return <HeartIcon className="w-4 h-4" />;
      case 'intellect': return <ZapIcon className="w-4 h-4" />;
      case 'social': return <UserIcon className="w-4 h-4" />;
      default: return <SparklesIcon className="w-4 h-4" />;
    }
  };

  if (loading) return <Launcher />;

  return (
    // select-none prevents text highlighting (native feel)
    // pt-safe handles notches on iOS/Android
    <div className="min-h-screen bg-cyber-dark text-white pb-24 relative overflow-hidden select-none pt-safe">
      
      {/* Background Ambience */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 opacity-10">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyber-primary rounded-full blur-[100px] animate-pulse-fast" style={{willChange: 'transform'}}></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyber-secondary rounded-full blur-[100px] animate-float" style={{willChange: 'transform'}}></div>
      </div>

      {/* --- Header --- */}
      <header className="sticky top-0 z-20 bg-cyber-darker/80 backdrop-blur-md border-b border-white/10 p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2">
           <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyber-primary to-cyber-secondary p-[2px]">
                 <div className="w-full h-full rounded-full bg-cyber-dark flex items-center justify-center overflow-hidden">
                    <UserIcon className="w-6 h-6 text-gray-400" />
                 </div>
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">Player 1</h1>
                <div className="flex items-center text-xs text-gray-400 gap-2">
                   <span className="text-cyber-warning">Lvl {stats.level}</span>
                   <span className="text-yellow-500 flex items-center gap-1"><div className="w-2 h-2 bg-yellow-500 rounded-full" /> {stats.gold} G</span>
                </div>
              </div>
           </div>
           <div className="text-right">
              <div className="text-xs font-mono text-cyber-accent animate-pulse-fast">HP {stats.hp}/{stats.maxHp}</div>
              <div className="w-32 h-3 bg-gray-800 rounded-full mt-1 overflow-hidden border border-gray-700">
                  <div 
                    className="h-full bg-gradient-to-r from-red-600 to-cyber-accent transition-all duration-500"
                    style={{ width: `${(stats.hp / stats.maxHp) * 100}%` }}
                  ></div>
              </div>
           </div>
        </div>
        
        {/* XP Bar */}
        <div className="relative w-full h-2 bg-gray-800 rounded-full overflow-hidden mt-1">
           <div 
              className="absolute top-0 left-0 h-full bg-cyber-primary shadow-[0_0_10px_#8b5cf6] transition-all duration-700"
              style={{ width: `${(stats.xp / stats.xpToNextLevel) * 100}%` }}
           ></div>
        </div>
        <div className="text-[10px] text-center text-cyber-primary mt-1 font-mono">
          XP: {stats.xp} / {stats.xpToNextLevel}
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="p-4 z-10 relative">
        
        {/* VIEW: HOME */}
        {view === 'HOME' && (
          <div className="space-y-4">
             {dailyQuest && (
               <div className="bg-gradient-to-r from-cyber-darker to-indigo-900/40 border border-cyber-primary/30 rounded-xl p-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-40 transition-opacity">
                    <QuestIcon className="w-12 h-12" />
                  </div>
                  <h3 className="text-cyber-secondary font-bold text-sm uppercase tracking-wider mb-1">Daily Quest</h3>
                  <h2 className="text-xl font-bold text-white mb-2">{dailyQuest.title}</h2>
                  <p className="text-xs text-gray-300 mb-3">{dailyQuest.description}</p>
                  <span className="inline-block bg-cyber-primary/20 text-cyber-primary text-xs px-2 py-1 rounded border border-cyber-primary/30">
                    Reward: {dailyQuest.xp} XP
                  </span>
               </div>
             )}

             <div className="flex justify-between items-center mt-6 mb-2">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <SwordIcon className="w-5 h-5 text-cyber-accent" /> Active Habits
                </h2>
                <div className="text-xs text-gray-500">Streak: {stats.streak} days</div>
             </div>

             {habits.length === 0 && (
               <div className="text-center py-10 text-gray-500">
                  <p>No habits yet. Start your journey!</p>
               </div>
             )}

             {habits.map(habit => (
               <div 
                  key={habit.id} 
                  className={`relative group bg-gray-900/80 backdrop-blur-sm border ${habit.completedToday ? 'border-cyber-success/50 bg-cyber-success/5' : 'border-gray-700'} rounded-xl p-4 transition-all duration-300 hover:border-gray-500`}
               >
                  <div className="flex justify-between items-start">
                     <div className="flex-1 pr-12">
                        <div className="flex items-center gap-2 mb-1">
                           <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase ${getDifficultyColor(habit.difficulty)}`}>
                             {habit.difficulty}
                           </span>
                           <span className="text-gray-400 flex items-center gap-1 text-xs uppercase">
                              {getCategoryIcon(habit.category)} {habit.category}
                           </span>
                        </div>
                        <h3 className={`font-bold text-lg ${habit.completedToday ? 'line-through text-gray-500' : 'text-white'}`}>
                          {habit.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-2">
                           <span className="text-xs text-gray-400 flex items-center gap-1">
                             <FlameIcon className={`w-3 h-3 ${habit.streak > 2 ? 'text-orange-500' : 'text-gray-600'}`} /> 
                             {habit.streak}
                           </span>
                        </div>
                     </div>

                     <div className="flex flex-col gap-2">
                        <button 
                          onClick={() => toggleHabit(habit.id)}
                          className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all active:scale-95 ${
                            habit.completedToday 
                            ? 'bg-cyber-success text-black border-cyber-success shadow-[0_0_15px_rgba(34,197,94,0.5)]' 
                            : 'bg-gray-800 border-gray-600 hover:bg-gray-700'
                          }`}
                        >
                          {habit.completedToday ? <CheckIcon className="w-8 h-8" /> : <div className="w-4 h-4 rounded-sm border-2 border-gray-500" />}
                        </button>
                     </div>
                  </div>
                  
                  <div className="absolute top-2 right-2 flex gap-1">
                     <button onClick={() => triggerBadHabit(habit)} className="p-1.5 text-gray-600 hover:text-red-500 transition-colors" title="Punish"><SkullIcon className="w-4 h-4" /></button>
                     <button onClick={() => deleteHabit(habit.id)} className="p-1.5 text-gray-600 hover:text-gray-300 transition-colors" title="Delete"><CrossIcon className="w-4 h-4" /></button>
                  </div>
               </div>
             ))}

             <button 
               onClick={() => {
                   playSound('open');
                   setIsAddingHabit(true);
               }}
               className="fixed bottom-24 right-4 w-14 h-14 bg-cyber-primary text-white rounded-full shadow-[0_0_20px_#8b5cf6] flex items-center justify-center active:scale-90 transition-transform z-30"
             >
               <PlusIcon className="w-8 h-8" />
             </button>
          </div>
        )}

        {/* VIEW: QUESTS (AI) */}
        {view === 'QUESTS' && (
          <div className="h-[calc(100vh-200px)] flex flex-col">
             <div className="bg-gray-900/90 border border-gray-700 rounded-2xl flex-1 flex flex-col overflow-hidden">
                <div className="p-4 bg-gray-800 border-b border-gray-700 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <SparklesIcon className="w-5 h-5 text-cyber-secondary" />
                      <h2 className="font-bold">The Oracle</h2>
                   </div>
                   <div className="text-xs text-gray-400">Gemini 2.5 Flash</div>
                </div>
                
                <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                   {aiChat.length === 0 && (
                     <div className="text-center text-gray-500 mt-10 text-sm">
                       Seek guidance, warrior. The Oracle awaits.
                     </div>
                   )}
                   {aiChat.map((msg, i) => (
                     <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${
                          msg.role === 'user' 
                          ? 'bg-cyber-primary text-white rounded-br-none' 
                          : 'bg-gray-700 text-gray-100 rounded-bl-none border border-gray-600'
                        }`}>
                          {msg.text}
                        </div>
                     </div>
                   ))}
                   {isAiThinking && (
                     <div className="flex justify-start">
                        <div className="bg-gray-700 rounded-2xl p-3 text-xs text-gray-400 animate-pulse">
                           Consulting the stars...
                        </div>
                     </div>
                   )}
                </div>

                <div className="p-3 bg-gray-800 border-t border-gray-700">
                   <div className="flex gap-2 mb-3 overflow-x-auto pb-2 scrollbar-hide">
                      <button onClick={() => handleAiMessage('motivate')} className="px-3 py-1.5 bg-indigo-900/50 border border-indigo-500/50 rounded-full text-xs text-indigo-300 hover:bg-indigo-900 whitespace-nowrap">
                        ⚔️ Motivate Me
                      </button>
                      <button onClick={() => handleAiMessage('roast')} className="px-3 py-1.5 bg-red-900/50 border border-red-500/50 rounded-full text-xs text-red-300 hover:bg-red-900 whitespace-nowrap">
                         🔥 Roast Me
                      </button>
                      <button onClick={() => handleAiMessage('suggest')} className="px-3 py-1.5 bg-green-900/50 border border-green-500/50 rounded-full text-xs text-green-300 hover:bg-green-900 whitespace-nowrap">
                         🌱 Suggest Quest
                      </button>
                   </div>
                   
                   <div className="flex gap-2">
                      <input 
                        className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:border-cyber-primary focus:outline-none text-base"
                        placeholder="Ask for guidance..."
                        value={aiInput}
                        onChange={e => setAiInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAiMessage()}
                      />
                      <button 
                        onClick={() => handleAiMessage()}
                        disabled={isAiThinking}
                        className="bg-cyber-primary text-white p-2 rounded-lg hover:bg-violet-600 disabled:opacity-50"
                      >
                         <QuestIcon className="w-5 h-5" />
                      </button>
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* VIEW: STATS */}
        {view === 'STATS' && (
           <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-6 text-center">
                 <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-cyber-primary to-cyber-secondary rounded-full p-[3px] mb-3">
                    <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center">
                       <TrophyIcon className="w-10 h-10 text-yellow-500" />
                    </div>
                 </div>
                 <h2 className="text-2xl font-bold">Level {stats.level} Warrior</h2>
                 <p className="text-gray-400 text-sm">Total XP: {stats.xp}</p>
                 <div className="mt-4 grid grid-cols-3 gap-4 border-t border-gray-800 pt-4">
                    <div>
                       <div className="text-2xl font-bold text-cyber-primary">{habits.filter(h => h.completedToday).length}</div>
                       <div className="text-xs text-gray-500 uppercase tracking-wider">Today</div>
                    </div>
                    <div>
                       <div className="text-2xl font-bold text-cyber-secondary">{stats.streak}</div>
                       <div className="text-xs text-gray-500 uppercase tracking-wider">Streak</div>
                    </div>
                    <div>
                       <div className="text-2xl font-bold text-yellow-500">{stats.gold}</div>
                       <div className="text-xs text-gray-500 uppercase tracking-wider">Gold</div>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 {['health', 'intellect', 'social', 'spirit'].map(cat => {
                   const count = habits.filter(h => h.category === cat).reduce((acc, h) => acc + h.totalCompletions, 0);
                   const color = cat === 'health' ? 'text-red-400' : cat === 'intellect' ? 'text-blue-400' : cat === 'social' ? 'text-yellow-400' : 'text-purple-400';
                   return (
                     <div key={cat} className="bg-gray-900/50 border border-gray-700 rounded-xl p-4 flex flex-col items-center">
                        <div className={`p-3 rounded-full bg-gray-800 mb-2 ${color}`}>
                           {getCategoryIcon(cat)}
                        </div>
                        <h3 className="capitalize font-bold text-gray-300">{cat}</h3>
                        <div className="text-2xl font-bold">{count}</div>
                        <div className="text-[10px] text-gray-500">Points</div>
                     </div>
                   );
                 })}
              </div>
           </div>
        )}

      </main>

      {/* --- Bottom Navigation --- */}
      <nav className="fixed bottom-0 left-0 w-full bg-cyber-darker/90 backdrop-blur-md border-t border-white/5 pb-safe z-40">
         <div className="flex justify-around items-center h-16 max-w-md mx-auto">
            <button 
              onClick={() => handleViewChange('HOME')}
              className={`flex flex-col items-center gap-1 transition-all ${view === 'HOME' ? 'text-cyber-primary scale-110' : 'text-gray-500 hover:text-gray-300'}`}
            >
               <HomeIcon className="w-6 h-6" />
               <span className="text-[10px] font-bold">Home</span>
            </button>
            
            <button 
              onClick={() => handleViewChange('QUESTS')}
              className={`flex flex-col items-center gap-1 transition-all ${view === 'QUESTS' ? 'text-cyber-secondary scale-110' : 'text-gray-500 hover:text-gray-300'}`}
            >
               <QuestIcon className="w-6 h-6" />
               <span className="text-[10px] font-bold">Oracle</span>
            </button>

            <button 
              onClick={() => handleViewChange('STATS')}
              className={`flex flex-col items-center gap-1 transition-all ${view === 'STATS' ? 'text-cyber-accent scale-110' : 'text-gray-500 hover:text-gray-300'}`}
            >
               <ChartIcon className="w-6 h-6" />
               <span className="text-[10px] font-bold">Stats</span>
            </button>
         </div>
      </nav>

      {/* --- Add Habit Modal Component --- */}
      <AddHabitModal 
        isOpen={isAddingHabit} 
        onClose={() => setIsAddingHabit(false)} 
        onAdd={createHabit}
      />

    </div>
  );
}
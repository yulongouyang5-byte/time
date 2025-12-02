import React, { useState, useEffect, useRef } from 'react';
import { ViewState, DiaryEntry, EntryType } from './types';
import { NAV_ITEMS, INITIAL_ENTRIES } from './constants';
import { NoiseBackground } from './components/NoiseBackground';
import { TimelineView } from './views/TimelineView';
import { ComposeView } from './views/ComposeView';
import { StatusView } from './views/StatusView';
import { predictNextEntry } from './services/geminiService';
import { initAudio, playSound } from './services/audioService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.TIMELINE);
  const [entries, setEntries] = useState<DiaryEntry[]>(INITIAL_ENTRIES);
  const [isLoading, setIsLoading] = useState(false);
  const [showBootScreen, setShowBootScreen] = useState(true);
  
  // Refs to track state inside the interval closure
  const entriesRef = useRef(entries);
  const lastProcessedMinuteRef = useRef<number | null>(null);

  // Update ref when entries change
  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  // Audio Context Initialization on first interaction
  useEffect(() => {
    const handleInteract = () => {
        initAudio();
        window.removeEventListener('click', handleInteract);
        window.removeEventListener('touchstart', handleInteract);
        window.removeEventListener('keydown', handleInteract);
    };
    window.addEventListener('click', handleInteract);
    window.addEventListener('touchstart', handleInteract);
    window.addEventListener('keydown', handleInteract);
    return () => {
        window.removeEventListener('click', handleInteract);
        window.removeEventListener('touchstart', handleInteract);
        window.removeEventListener('keydown', handleInteract);
    };
  }, []);

  // Boot sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowBootScreen(false);
      playSound('BOOT');
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // CORE LOGIC: Real-time Minute Ticker
  useEffect(() => {
    if (showBootScreen) return;

    const checkTime = async () => {
      const now = new Date();
      const currentMinute = now.getMinutes();

      // Initialize the last processed minute on first run
      if (lastProcessedMinuteRef.current === null) {
        lastProcessedMinuteRef.current = currentMinute;
        
        // Immediate First Prediction on Load (Now + 5 mins)
        // Only if we don't have future entries yet (excluding init)
        // This ensures the user sees something immediately
        if (entriesRef.current.length <= 1) {
           const targetTime = now.getTime() + 5 * 60 * 1000;
           triggerPrediction(targetTime);
        }
        return;
      }

      // If minute changed (Real-time update)
      if (currentMinute !== lastProcessedMinuteRef.current) {
        console.log(`Time update detected: ${lastProcessedMinuteRef.current} -> ${currentMinute}`);
        lastProcessedMinuteRef.current = currentMinute;
        
        // Play Sync Sound
        playSound('TICK');

        // Calculate strictly 5 minutes from NOW
        // This maintains the "Realtime + 5min" gap perfectly
        const targetTime = now.getTime() + 5 * 60 * 1000;
        
        // Trigger prediction
        await triggerPrediction(targetTime);
      }
    };

    // Check every second to be precise
    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [showBootScreen]);

  const triggerPrediction = async (targetTimestamp: number) => {
    setIsLoading(true);
    // Use the REF to get the absolute latest entries for context (including user inputs)
    const currentHistory = entriesRef.current;
    
    const newEntry = await predictNextEntry(targetTimestamp, currentHistory);
    
    setEntries(prev => {
      // Avoid duplicates just in case strictly same time entry exists
      if (prev.some(e => e.timeString === newEntry.timeString)) return prev;
      return [...prev, newEntry];
    });

    // Play impact sound based on entry type
    if (newEntry.type === EntryType.DEAD_END) {
        playSound('DEAD_END');
    } else {
        playSound('NEW_ENTRY');
    }

    setIsLoading(false);
  };

  // Handle manual user entry (Observation)
  const handleNewEntry = async (content: string) => {
    playSound('USER_SUBMIT');
    
    const now = new Date();
    const userEntry: DiaryEntry = {
      id: `user-${Date.now()}`,
      timestamp: now.getTime(),
      timeString: now.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      content: content,
      type: EntryType.USER,
      isNew: true
    };

    setEntries(prev => [...prev, userEntry]);
    setCurrentView(ViewState.TIMELINE);
    
    // Note: We do NOT immediately trigger a new future prediction here.
    // We wait for the next minute tick to maintain the strict time-based rhythm.
    // The next tick will automatically see this user entry in 'currentHistory' and use it for causality.
  };

  if (showBootScreen) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <div className="text-4xl font-display font-bold text-white mb-4 tracking-widest animate-pulse">
          未来日記
        </div>
        <div className="font-mono text-purple-500 text-xs tracking-widest">
          SYSTEM INITIALIZING...
        </div>
        <div className="mt-8 w-48 h-1 bg-gray-900 rounded overflow-hidden">
          <div className="h-full bg-purple-600 animate-[width_2s_ease-in-out_forwards]" style={{width: '0%'}}/>
        </div>
        <div className="absolute bottom-10 text-xs text-gray-600 font-mono">
          CONNECTING TO DEUS EX MACHINA
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full text-white overflow-hidden relative selection:bg-purple-500 selection:text-white">
      <NoiseBackground />
      
      {/* Header Bar */}
      <header className="fixed top-0 left-0 w-full h-16 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 z-40 flex items-center px-6 justify-between">
        <div className="font-display font-bold text-lg tracking-wider text-white flex items-center gap-2">
          <span>FUTURE DIARY</span>
          <span className="text-[10px] text-purple-500 border border-purple-500 px-1 rounded">V3.0</span>
        </div>
        <div className="flex gap-2">
          <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-purple-400 animate-ping' : 'bg-green-500'} shadow-[0_0_8px_rgba(34,197,94,0.8)]`}></div>
          <div className="w-2 h-2 rounded-full bg-purple-500/50"></div>
          <div className="w-2 h-2 rounded-full bg-cyan-500/50"></div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full h-full">
        {currentView === ViewState.TIMELINE && <TimelineView entries={entries} />}
        {currentView === ViewState.COMPOSE && <ComposeView onSubmit={handleNewEntry} isLoading={isLoading} />}
        {currentView === ViewState.PROFILE && <StatusView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full h-20 bg-[#050505]/90 backdrop-blur-xl border-t border-white/10 z-40 px-6 pb-2">
        <div className="flex justify-around items-center h-full max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as ViewState)}
                className={`flex flex-col items-center justify-center w-16 h-16 transition-all duration-300 relative group
                  ${isActive ? '-translate-y-2' : 'text-gray-500 hover:text-gray-300'}
                `}
              >
                 {isActive && (
                    <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full"></div>
                 )}
                <svg 
                  className={`w-6 h-6 mb-1 z-10 transition-colors duration-300 ${isActive ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]' : 'text-current'}`} 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  strokeWidth={isActive ? 2.5 : 2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                <span className={`text-[10px] font-bold z-10 transition-colors duration-300 ${isActive ? 'text-white' : 'text-current'}`}>
                  {item.label}
                </span>
                <div className={`absolute -bottom-2 w-12 h-1 bg-gradient-to-r from-purple-500 to-cyan-500 transition-all duration-300 transform
                  ${isActive ? 'scale-x-100 opacity-100 shadow-[0_0_10px_rgba(139,0,255,0.5)]' : 'scale-x-0 opacity-0'}
                `}></div>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
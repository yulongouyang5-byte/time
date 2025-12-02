import React, { useRef, useEffect, useState } from 'react';
import { DiaryEntry } from '../types';
import { EntryCard } from '../components/EntryCard';
import { DigitalClock } from '../components/DigitalClock';

interface TimelineViewProps {
  entries: DiaryEntry[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ entries }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [targetTimeStr, setTargetTimeStr] = useState<string>('');
  const [flashIntensity, setFlashIntensity] = useState(0);

  // Auto-scroll to bottom when entries update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  // Real-time calculation of the "Ghost" Target Time (Now + 5 minutes)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // Calculate strictly 5 minutes ahead
      const future = new Date(now.getTime() + 5 * 60000);
      setTargetTimeStr(future.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' }));

      // Pulse animation effect
      const pulse = (Math.sin(now.getTime() / 400) + 1) / 2; 
      const jitter = Math.random() > 0.95 ? 0.2 : 0;
      setFlashIntensity(pulse * 0.4 + jitter);

    }, 200);
    return () => clearInterval(timer);
  }, []);

  // Sort entries by timestamp
  const sortedEntries = [...entries].sort((a, b) => a.timestamp - b.timestamp);

  // Generate random glitch text for the ghost card
  const glitchChars = "未来書き換え中...Wait...5min...Offset...Loading...Causality...Sync...";
  const getRandomGlitch = () => {
    const len = Math.floor(Math.random() * 20) + 10;
    let str = "";
    for(let i=0; i<len; i++) {
        str += glitchChars[Math.floor(Math.random() * glitchChars.length)];
    }
    return str;
  }

  return (
    <div className="w-full max-w-lg mx-auto pb-28 pt-4 px-4 min-h-screen relative flex flex-col">
      
      {/* Real-time Clock Sticky Header */}
      <div className="mb-6 sticky top-16 z-30 pt-4 bg-gradient-to-b from-[#050505] via-[#050505] to-transparent">
        <DigitalClock />
      </div>

      <div className="space-y-4 relative z-20">
        {sortedEntries.map((entry, idx) => (
          <EntryCard key={entry.id} entry={entry} index={idx} />
        ))}
      </div>

      {/* Ghost Entry (Next Prediction Placeholder) */}
      <div 
        className="relative mt-8 mb-4 p-4 border border-dashed border-purple-500/30 rounded-lg overflow-hidden transition-all duration-100"
        style={{
          opacity: 0.5 + (flashIntensity * 0.3),
          borderColor: `rgba(139, 0, 255, ${0.3 + flashIntensity * 0.5})`,
          transform: `scale(${0.98 + flashIntensity * 0.01})`
        }}
      >
        <div className="absolute inset-0 bg-purple-900/10" style={{ opacity: flashIntensity }}></div>
        <div className="absolute top-0 left-0 w-full h-[1px] bg-purple-400/50 animate-[scan_1.5s_linear_infinite]"></div>

        <div className="flex justify-between items-center mb-2 relative z-10">
           <span className="font-display text-xl font-bold text-purple-400/90 tracking-widest">{targetTimeStr}</span>
           <span className="text-[10px] uppercase tracking-widest text-purple-400/70 border border-purple-500/30 px-2 py-0.5 rounded animate-pulse">
             写入中...
           </span>
        </div>
        <div className="font-mono text-xs text-purple-300/60 break-all relative z-10 h-6 overflow-hidden flex items-center">
           <span>{getRandomGlitch()}</span>
        </div>
      </div>
      
      <div ref={bottomRef} className="h-4"/>
    </div>
  );
};
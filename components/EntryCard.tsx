import React, { useEffect, useState, useMemo } from 'react';
import { DiaryEntry, EntryType } from '../types';

interface EntryCardProps {
  entry: DiaryEntry;
  index: number;
}

export const EntryCard: React.FC<EntryCardProps> = ({ entry, index }) => {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Sync animation phase with global time for a more "organic" feel
  // This ensures that if multiple FUTURE cards exist, they pulse in sync (or in a controlled wave),
  // rather than randomly based on when they were rendered.
  const pulseDelay = useMemo(() => {
    const cycleLength = 8000; // 8 seconds breathing cycle
    const timeOffset = Date.now() % cycleLength;
    return `-${timeOffset}ms`;
  }, []);

  useEffect(() => {
    // Optimized stagger animation:
    // - Fast entrance for new real-time entries (isNew=true)
    // - Cascading stagger for initial list, capped to avoid long waits
    const delay = entry.isNew ? 50 : Math.min(index * 60, 1000);

    const timer = setTimeout(() => {
      setVisible(true);
    }, delay);
    return () => clearTimeout(timer);
  }, [index, entry.isNew]);

  const isDeadEnd = entry.type === EntryType.DEAD_END;
  const isFuture = entry.type === EntryType.FUTURE;
  const isUser = entry.type === EntryType.USER;

  // Translation/Mapping for labels
  const getLabel = () => {
    switch(entry.type) {
      case EntryType.USER: return '观测记录';
      case EntryType.FUTURE: return '未来预知';
      case EntryType.DEAD_END: return 'DEAD END';
      default: return 'LOG';
    }
  };

  const getIcon = () => {
    if (isUser) {
      return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      );
    }
    if (isFuture) {
      return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    }
    if (isDeadEnd) {
      return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
    }
    return null;
  };

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className={`
        relative mb-5 p-5 border-l-[3px] backdrop-blur-sm transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] transform cursor-pointer group select-none
        ${visible 
          ? 'opacity-100 translate-x-0 translate-y-0 scale-100' 
          : 'opacity-0 -translate-x-4 translate-y-8 scale-95'}
        ${isDeadEnd ? 'border-red-600 bg-red-950/30 hover:bg-red-900/40' : ''}
        ${isFuture ? 'border-purple-500 bg-purple-900/10 hover:bg-purple-900/20' : ''}
        ${isUser ? 'border-cyan-400 bg-cyan-900/10 hover:bg-cyan-900/20' : ''}
        ${expanded ? 'scale-[1.02] shadow-2xl z-10 my-8' : 'hover:scale-[1.01] hover:shadow-lg'}
        overflow-hidden rounded-r-lg ring-1 ring-white/0 hover:ring-white/5
      `}
    >
      {/* Background Noise Texture specific to card */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]"></div>

      {/* FUTURE SPECIFIC ANIMATION: Subtle Pulsing Glow */}
      {isFuture && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-r-lg">
           {/* Deep atmospheric glow, synced with time */}
           <div 
             className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.06),transparent_70%)] animate-[pulse_8s_ease-in-out_infinite]"
             style={{ animationDelay: pulseDelay }}
           ></div>
           
           {/* Bottom energy line, slightly faster but still slow */}
           <div 
             className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/15 to-transparent animate-[pulse_4s_ease-in-out_infinite]"
             style={{ animationDelay: pulseDelay }}
           ></div>
        </div>
      )}

      {/* Hover/Active highlight glow */}
      <div className={`absolute inset-0 transition-opacity duration-500 pointer-events-none
        ${isDeadEnd ? 'bg-gradient-to-r from-red-600/10 to-transparent' : ''}
        ${isFuture ? 'bg-gradient-to-r from-purple-600/10 to-transparent' : ''}
        ${isUser ? 'bg-gradient-to-r from-cyan-600/10 to-transparent' : ''}
        ${expanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}
      `}></div>

      {/* Content Wrapper */}
      <div className="relative z-10">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3">
              {/* New Icon Indicator */}
              <div className={`
                flex items-center justify-center w-6 h-6 rounded-full border shadow-[0_0_10px_rgba(0,0,0,0.3)]
                ${isDeadEnd ? 'border-red-500/50 bg-red-500/10 text-red-400' : ''}
                ${isFuture ? 'border-purple-500/50 bg-purple-500/10 text-purple-400' : ''}
                ${isUser ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400' : ''}
              `}>
                {getIcon()}
              </div>

              <span className={`font-display text-2xl font-bold tracking-widest transition-all duration-300
                ${isDeadEnd ? 'text-red-500 animate-pulse' : ''}
                ${isFuture ? 'text-purple-400 group-hover:text-purple-300' : ''}
                ${isUser ? 'text-cyan-400 group-hover:text-cyan-300' : ''}
                ${expanded ? 'text-3xl' : ''}
              `}>
                {entry.timeString}
              </span>
            </div>

            <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded transition-colors
                  ${isDeadEnd ? 'border-red-500 text-red-500' : ''}
                  ${isFuture ? 'border-purple-500/30 text-purple-400/80 group-hover:border-purple-400 group-hover:text-purple-300' : ''}
                  ${isUser ? 'border-cyan-500/30 text-cyan-400/80 group-hover:border-cyan-400 group-hover:text-cyan-300' : ''}
                `}>
                  {getLabel()}
                </span>
                {/* Expand Indicator Icon */}
                <div className={`transition-transform duration-500 text-white/30 group-hover:text-white/70 ${expanded ? 'rotate-180' : ''}`}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 9l6 6 6-6"/>
                    </svg>
                </div>
            </div>
          </div>

          <div className={`
            text-base leading-relaxed tracking-wide font-sans transition-all duration-300 pl-9
            ${isDeadEnd ? 'text-red-200 font-bold' : 'text-gray-200'}
          `} style={{ textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>
            {entry.content}
          </div>

          {/* Details Section (Expanded) - Using grid trick for height animation */}
          <div className={`
              grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden pl-9
              ${expanded ? 'grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-white/10' : 'grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0 border-transparent'}
          `}>
             <div className="min-h-0 overflow-hidden">
                <div className="grid grid-cols-2 gap-4 text-xs font-mono opacity-70">
                    <div className="space-y-1">
                        <div className="text-gray-500 text-[10px] tracking-widest uppercase">Entry ID</div>
                        <div className="text-white/80 font-display">{entry.id.split('-').slice(-2).join('-').toUpperCase()}</div>
                    </div>
                     <div className="space-y-1">
                        <div className="text-gray-500 text-[10px] tracking-widest uppercase">Probability</div>
                        <div className="flex items-center gap-2">
                            <div className="w-16 h-1 bg-gray-800 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full ${isDeadEnd ? 'bg-red-500' : isUser ? 'bg-cyan-500' : 'bg-purple-500'}`} 
                                  style={{ width: `${isUser ? 100 : Math.floor(Math.random() * 30 + 70)}%` }}
                                ></div>
                            </div>
                            <span className={isUser ? 'text-cyan-400' : isFuture ? 'text-purple-400' : 'text-red-400'}>
                              {isUser ? '100%' : `${Math.floor(Math.random() * 20 + 80)}%`}
                            </span>
                        </div>
                    </div>
                     <div className="col-span-2 space-y-1 mt-2">
                        <div className="text-gray-500 text-[10px] tracking-widest uppercase">System Analysis</div>
                        <div className="text-white/60 leading-tight">
                             {isUser ? '> 用户主观测数据已归档。时间线变动率：0.0001%。' : 
                              isDeadEnd ? '> 警告：检测到致命的时间线收束。因果律完全崩溃。回避建议：不可用。' :
                              '> 监测到未来时间线波动。事件发生概率稳定，建议保持当前行动模式。'}
                        </div>
                    </div>
                </div>
             </div>
          </div>

          {isDeadEnd && (
            <div className="mt-4 relative h-10 flex items-center justify-center bg-red-600/20 border-t border-b border-red-500/50 w-[110%] -ml-[5%] overflow-hidden">
               <div className="absolute inset-0 bg-red-500/5 animate-glitch"></div>
               <div className="absolute top-0 left-0 w-full h-[1px] bg-red-500/50 animate-[scan_0.5s_linear_infinite]"></div>
               <span className="font-display font-black text-red-500 tracking-[0.5em] z-10 text-xl animate-pulse">DEAD END</span>
            </div>
          )}
      </div>
    </div>
  );
};

export default EntryCard;
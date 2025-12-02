import React, { useState, useEffect } from 'react';

export const DigitalClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const frameId = requestAnimationFrame(update);
    function update() {
      setTime(new Date());
      requestAnimationFrame(update);
    }
    return () => cancelAnimationFrame(frameId);
  }, []);

  const format = (n: number) => n.toString().padStart(2, '0');
  const ms = time.getMilliseconds().toString().padStart(3, '0').substring(0, 2);

  return (
    <div className="flex flex-col items-center justify-center p-4 select-none">
      <div className="flex items-baseline space-x-2 font-display text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
        <span className="text-5xl font-bold tracking-wider">{format(time.getHours())}</span>
        <span className="text-2xl opacity-50 animate-pulse">:</span>
        <span className="text-5xl font-bold tracking-wider">{format(time.getMinutes())}</span>
        <span className="text-2xl opacity-50 animate-pulse">:</span>
        <span className="text-5xl font-bold tracking-wider text-cyan-400">{format(time.getSeconds())}</span>
        <span className="text-lg font-mono text-purple-500 ml-1">.{ms}</span>
      </div>
      <div className="flex justify-between w-full max-w-[200px] mt-1">
        <div className="text-[10px] tracking-[0.3em] text-purple-500/60 font-mono">REALTIME</div>
        <div className="text-[10px] tracking-[0.3em] text-cyan-500/60 font-mono">SYNCED</div>
      </div>
    </div>
  );
};
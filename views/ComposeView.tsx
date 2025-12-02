import React, { useState } from 'react';

interface ComposeViewProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

export const ComposeView: React.FC<ComposeViewProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSubmit(text);
      setText('');
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6 pt-20 pb-32">
      <div className="w-full max-w-md relative">
        {/* Holographic Circle Background */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/20 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute top-20 -right-20 w-64 h-64 bg-cyan-600/20 rounded-full blur-[80px] pointer-events-none"></div>

        <h2 className="text-3xl font-display font-bold mb-8 text-center text-white tracking-widest" style={{ textShadow: '0 0 20px rgba(255,255,255,0.3)' }}>
          观测输入
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg blur opacity-30 group-hover:opacity-80 transition duration-1000 group-hover:duration-200"></div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="现在发生了什么？"
              className="relative w-full h-40 bg-[#0a0a0a] text-gray-200 p-4 rounded-lg border border-white/10 focus:border-purple-500/50 outline-none resize-none font-sans text-lg leading-relaxed shadow-2xl placeholder-gray-700 transition-all"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className={`
              w-full py-4 px-6 rounded-lg font-display font-bold text-lg tracking-[0.2em] uppercase
              transition-all duration-300 relative overflow-hidden group border border-white/10
              ${isLoading 
                ? 'bg-gray-900 text-gray-600 cursor-wait' 
                : 'bg-white/5 text-cyan-400 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:border-cyan-500/50'
              }
            `}
          >
            {isLoading ? (
              <span className="animate-pulse">推演中...</span>
            ) : (
              <>
                <span className="relative z-10">更新日记</span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </>
            )}
          </button>
        </form>

        <div className="mt-12 text-center">
          <p className="text-xs text-red-500/50 font-mono animate-pulse">
            警告：观测行为可能导致因果律变动。<br/>
            未来将根据此输入重写。
          </p>
        </div>
      </div>
    </div>
  );
};
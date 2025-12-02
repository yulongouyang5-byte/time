import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const data = [
  { subject: '运气', A: 120, fullMark: 150 },
  { subject: '健康', A: 98, fullMark: 150 },
  { subject: '未来', A: 86, fullMark: 150 },
  { subject: '社交', A: 99, fullMark: 150 },
  { subject: '财力', A: 85, fullMark: 150 },
  { subject: '危险', A: 65, fullMark: 150 },
];

export const StatusView: React.FC = () => {
  return (
    <div className="w-full h-screen pt-20 pb-32 px-4 flex flex-col items-center overflow-y-auto">
       <h2 className="text-2xl font-display font-bold mb-2 text-center text-cyan-400 tracking-[0.2em]">
          持有者状态
        </h2>
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent mb-8 opacity-50"></div>

        <div className="w-full h-64 max-w-sm relative mb-8">
           <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="#333" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 12, fontFamily: 'Zen Kaku Gothic New' }} />
              <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
              <Radar
                name="Status"
                dataKey="A"
                stroke="#8b00ff"
                strokeWidth={2}
                fill="#8b00ff"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
          {/* Decorative spinning ring */}
          <div className="absolute inset-0 border border-dashed border-cyan-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
        </div>

        <div className="w-full max-w-sm space-y-4">
           <div className="bg-white/5 border border-white/10 p-4 rounded backdrop-blur-sm">
              <div className="flex justify-between items-center mb-2">
                 <span className="font-mono text-xs text-white/50">生存率</span>
                 <span className="font-display text-xl text-green-400">89.4%</span>
              </div>
              <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                 <div className="h-full bg-green-500 w-[89%] shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
              </div>
           </div>

           <div className="bg-white/5 border border-white/10 p-4 rounded backdrop-blur-sm">
              <div className="flex justify-between items-center mb-2">
                 <span className="font-mono text-xs text-white/50">噪音干扰等级</span>
                 <span className="font-display text-xl text-purple-400">LOW</span>
              </div>
              <div className="flex gap-1 h-4 items-end">
                 {[...Array(20)].map((_, i) => (
                    <div 
                      key={i} 
                      className="flex-1 bg-purple-500/50 transition-all duration-300"
                      style={{ height: `${Math.random() * 100}%`}}
                    ></div>
                 ))}
              </div>
           </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded backdrop-blur-sm flex items-center justify-between">
              <div>
                 <div className="font-mono text-xs text-white/50">日记持有者 ID</div>
                 <div className="font-display text-lg text-white">1st (Yukiteru)</div>
              </div>
               <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center animate-pulse border border-cyan-500/50">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#06b6d4]"></div>
               </div>
           </div>
        </div>
    </div>
  );
};
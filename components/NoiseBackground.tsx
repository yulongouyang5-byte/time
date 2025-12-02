import React from 'react';

export const NoiseBackground: React.FC = () => {
  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#020205]" />
      
      {/* Fractal Noise */}
      <div 
        className="fixed inset-0 pointer-events-none z-[1] opacity-[0.05]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Scanline Overlay */}
      <div className="scanline" />
      
      {/* Decorative Grid - Hexagons */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-10"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='104' viewBox='0 0 60 104' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill-opacity='0' stroke='%238b00ff' stroke-width='1'/%3E%3Cpath d='M30 52l25.98 15v30L30 112 4.02 97V67z' fill-opacity='0' stroke='%2306b6d4' stroke-width='1'/%3E%3C/svg%3E")`,
             backgroundSize: '60px 104px'
           }}
      />
      
      {/* Vignette */}
      <div className="fixed inset-0 pointer-events-none z-[2] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />

      {/* Moving scan bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-cyan-500/20 z-[3] animate-scan blur-sm pointer-events-none"></div>
    </>
  );
};
export default function Watermark() {
  return (
    <>
      {/* Elegant Corner Stamp */}
      <div className="fixed bottom-6 right-6 z-50 pointer-events-none select-none">
        <div className="relative">
          {/* Subtle Glow */}
          <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-2xl opacity-60 animate-pulse-slow"></div>
          
          {/* Main Badge */}
          <div className="relative backdrop-blur-md bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-black/70 border border-white/10 rounded-2xl px-5 py-3 shadow-2xl">
            <div className="flex flex-col items-end space-y-1">
              {/* Brand Mark */}
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 animate-pulse"></div>
                <span className="text-white/90 text-sm font-semibold tracking-[0.2em] uppercase" style={{ fontFamily: "'Inter', sans-serif" }}>
                  Priyadharshini R
                </span>
              </div>
              {/* Tagline */}
              <span className="text-white/50 text-[10px] tracking-wider uppercase" style={{ fontFamily: "'Inter', sans-serif" }}>
                The Founder
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Grid Watermark Pattern */}
      <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden opacity-[0.015]">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px'
        }}>
          {/* Scattered Brand Marks */}
          <div className="absolute top-[10%] left-[15%] text-white/[0.02] text-xs font-bold transform rotate-12">
            Priyadharshini R
          </div>
          <div className="absolute top-[25%] right-[20%] text-white/[0.02] text-xs font-bold transform -rotate-12">
            Priyadharshini R
          </div>
          <div className="absolute top-[45%] left-[25%] text-white/[0.02] text-xs font-bold transform rotate-6">
            Priyadharshini R
          </div>
          <div className="absolute top-[60%] right-[15%] text-white/[0.02] text-xs font-bold transform -rotate-6">
            Priyadharshini R
          </div>
          <div className="absolute top-[80%] left-[40%] text-white/[0.02] text-xs font-bold transform rotate-12">
            Priyadharshini R
          </div>
        </div>
      </div>

      {/* Top Corner Monogram */}
      <div className="fixed top-6 left-6 z-50 pointer-events-none select-none">
        <div className="relative group">
          
          {/* Tooltip on Hover */}
          <div className="absolute left-14 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
            <div className="bg-black/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
              <span className="text-white/90 text-xs font-medium">Priyadharshini R © 2024</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Metadata Bar */}
      <div className="fixed bottom-6 left-6 z-50 pointer-events-none select-none">
        <div className="backdrop-blur-md bg-slate-900/40 border border-white/10 rounded-full px-4 py-2 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <div className="w-1 h-1 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-white/60 text-[10px] uppercase tracking-wider">Secure</span>
            </div>
            <div className="w-px h-3 bg-white/10"></div>
            <span className="text-white/40 text-[10px] tracking-wider">
              {new Date().getFullYear()}
            </span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 0.3;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </>
  );
}
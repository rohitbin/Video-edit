import { useState } from 'react'
import { Scissors, Type, Sparkles, Layout } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import VideoCutTool from './VideoCutTool'
import TypographyTool from './TypographyTool'

export default function App() {
  const [activeTool, setActiveTool] = useState('splicer') // 'splicer' or 'typography'

  return (
    <div className="min-h-screen bg-[#050608] text-white selection:bg-primary/30 antialiased overflow-x-hidden">
      {/* Unified Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/10 glass-morphism backdrop-blur-3xl">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
             <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setActiveTool('splicer')}>
               <div className={`p-2.5 rounded-xl transition-all duration-500 ${activeTool === 'splicer' ? 'bg-primary/20 scale-110' : 'bg-white/5 group-hover:bg-white/10'}`}>
                  <Scissors className={`w-6 h-6 transition-colors duration-500 ${activeTool === 'splicer' ? 'text-primary' : 'text-white/40 group-hover:text-white/60'}`} />
               </div>
               <div className="flex flex-col">
                  <span className={`text-lg font-bold tracking-tight transition-all duration-500 ${activeTool === 'splicer' ? 'text-white' : 'text-white/40 group-hover:text-white/60'}`}>
                    Video <span className="text-primary italic">Splicer</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-black text-white/20">Pro Studio</span>
               </div>
             </div>

             <div className="w-px h-8 bg-white/10 hidden md:block" />

             <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setActiveTool('typography')}>
               <div className={`p-2.5 rounded-xl transition-all duration-500 ${activeTool === 'typography' ? 'bg-blue-500/20 scale-110 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'bg-white/5 group-hover:bg-white/10'}`}>
                  <Type className={`w-6 h-6 transition-colors duration-500 ${activeTool === 'typography' ? 'text-blue-400' : 'text-white/40 group-hover:text-white/60'}`} />
               </div>
               <div className="flex flex-col">
                  <span className={`text-lg font-bold tracking-tight transition-all duration-500 ${activeTool === 'typography' ? 'text-white' : 'text-white/40 group-hover:text-white/60'}`}>
                    AI <span className="text-blue-400 italic">AutoCaption</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-black text-white/20">Motion Engine</span>
               </div>
             </div>
          </div>

          <div className="hidden lg:flex items-center gap-6">
             <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white/60">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                <span>Unified Video Intelligence</span>
             </div>
             <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050608] bg-gradient-to-br from-primary/40 to-blue-500/40 backdrop-blur-md flex items-center justify-center text-[10px] font-bold">
                    V{i}
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Dynamic Indicator Bar */}
        <div className="absolute bottom-0 left-0 h-[2px] bg-primary transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]" 
             style={{ 
               width: activeTool === 'splicer' ? '180px' : '180px',
               transform: activeTool === 'splicer' ? 'translateX(24px)' : 'translateX(224px)',
               backgroundColor: activeTool === 'splicer' ? '#6366f1' : '#3b82f6',
               boxShadow: activeTool === 'splicer' ? '0 0 10px #6366f1' : '0 0 10px #3b82f6'
             }} 
        />
      </nav>

      {/* Main Content Area */}
      <div className="relative pt-20">
        <AnimatePresence mode="wait">
          {activeTool === 'splicer' ? (
            <motion.div
              key="splicer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <VideoCutTool />
            </motion.div>
          ) : (
            <motion.div
              key="typography"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <TypographyTool />
            </motion.div>
          )
          }
        </AnimatePresence>
      </div>

      {/* Floating Background Effects */}
      <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden">
         <div className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] blur-[120px] rounded-full transition-all duration-1000 ${activeTool === 'splicer' ? 'bg-primary/20 rotate-0' : 'bg-blue-600/10 rotate-90'}`} />
         <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] blur-[100px] rounded-full transition-all duration-1000 ${activeTool === 'splicer' ? 'bg-primary/10' : 'bg-blue-400/20 shadow-[0_0_100px_rgba(59,130,246,0.2)]'}`} />
      </div>
    </div>
  )
}

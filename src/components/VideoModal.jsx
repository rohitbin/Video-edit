import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Play, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react'

export default function VideoModal({ isOpen, onClose, clip, index, totalClips, onNext, onPrev }) {
  if (!clip) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-5xl bg-[#121212] rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Previewing Segment #{index + 1}</span>
                <h3 className="text-xl font-bold text-white truncate max-w-md">{clip.name}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all border border-white/5"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Video Container */}
            <div className="relative aspect-video bg-black flex items-center justify-center group/video">
              <video
                key={clip.url}
                src={clip.url}
                className="w-full h-full max-h-[70vh] rounded-none md:rounded-xl"
                controls
                autoPlay
              />

              {/* Navigation Arrows */}
              {totalClips > 1 && (
                <>
                  <button 
                    onClick={onPrev}
                    disabled={index === 0}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-4 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white opacity-0 group-hover/video:opacity-100 disabled:opacity-0 hover:bg-black/60 hover:scale-110 transition-all z-10"
                  >
                    <ChevronLeft className="w-8 h-8" />
                  </button>
                  <button 
                    onClick={onNext}
                    disabled={index === totalClips - 1}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-4 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white opacity-0 group-hover/video:opacity-100 disabled:opacity-0 hover:bg-black/60 hover:scale-110 transition-all z-10"
                  >
                    <ChevronRight className="w-8 h-8" />
                  </button>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6 bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 text-primary">
                    <Maximize2 className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-white">Full Resolution Preview</span>
                    <span className="text-xs text-muted-foreground">Check your cut before exporting</span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                 <button
                    onClick={() => {
                        const link = document.createElement('a');
                        link.href = clip.url;
                        link.download = `clip_${index + 1}.mp4`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }}
                    className="flex-1 md:flex-none px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/80 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                 >
                    <Download className="w-5 h-5" /> Download Segment
                 </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

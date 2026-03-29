import { Download, Play, Save } from 'lucide-react'
import { motion } from 'framer-motion'
import { downloadFile } from '../utils/download'

export default function ClipCard({ clip, index, onPreview }) {
  const handleDownload = (e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = clip.url;
    link.download = `clip_${index + 1}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative flex flex-col items-stretch overflow-hidden rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all hover:border-primary/40 hover:scale-[1.02] shadow-sm hover:shadow-2xl cursor-pointer"
      onClick={onPreview}
    >
      <div className="relative aspect-video overflow-hidden group">
        <video 
          src={clip.url} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
          muted 
          onMouseEnter={(e) => e.target.play()}
          onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
               <Play className="w-4 h-4 text-white fill-white ml-0.5" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Review Segment</span>
          </div>
        </div>
        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase border border-white/20">
          Clip #{index + 1}
        </div>
      </div>
      <div className="p-5 flex items-center justify-between border-t border-white/5 gap-4">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-white truncate">{clip.name}</span>
          <span className="text-xs text-muted-foreground">Preview Segment</span>
        </div>
        <button 
          onClick={handleDownload}
          className="flex-shrink-0 p-2.5 rounded-xl bg-primary text-white hover:bg-primary/80 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-primary/20"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}

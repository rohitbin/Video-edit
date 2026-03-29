import { useState, useCallback, useEffect } from 'react'
import UploadArea from './components/UploadArea'
import ProgressBar from './components/ProgressBar'
import ClipCard from './components/ClipCard'
import { splitVideo, loadFFmpeg } from './utils/ffmpeg'
import { downloadAllAsZip } from './utils/download'
import { Download, Play, Rocket, Settings2, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import VideoModal from './components/VideoModal'

export default function VideoCutTool() {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [clips, setClips] = useState([]);
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const [duration, setDuration] = useState(56);
  const [selectedClip, setSelectedClip] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    loadFFmpeg().then(() => setFfmpegLoaded(true));
  }, []);

  const handleFile = useCallback((selectedFile) => {
    setFile(selectedFile);
    setClips([]);
  }, []);

  const processVideo = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    try {
      const result = await splitVideo(file, duration, (p) => setProgress(p));
      setClips(result);
    } catch (err) {
      console.error(err);
      alert('Error processing video. Make sure the file is a valid video and your browser supports WebAssembly.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAll = () => {
     downloadAllAsZip(clips, 'my_clips.zip');
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] selection:bg-primary/30 selection:text-white">
      <main className="container mx-auto px-6 pt-32 pb-40">
        <div className="flex flex-col items-center gap-12 max-w-6xl mx-auto">
          
          <div className="text-center space-y-4 max-w-2xl">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-4"
             >
                <Rocket className="w-3 h-3" /> Powered by ffmpeg.wasm
             </motion.div>
             <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
                Split Videos <span className="text-primary italic">Instantly</span>
             </h2>
             <p className="text-xl text-muted-foreground font-light leading-relaxed">
                Automatically split your long videos into perfect segments for Reels, Shorts, or TikTok with a single click.
             </p>
          </div>

          {!ffmpegLoaded && (
            <div className="flex items-center gap-3 glass-morphism p-4 rounded-2xl border-white/5 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-yellow-400" />
                <span className="text-sm font-medium text-white/60">Initializing AI Processing Engine...</span>
            </div>
          )}

          <div className="w-full flex flex-col items-center gap-8">
            <UploadArea onFileSelected={handleFile} />

            {file && !isProcessing && clips.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl flex flex-col items-stretch gap-6"
              >
                 <div className="bg-white/5 rounded-3xl p-6 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 group">
                        <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-muted-foreground group-hover:text-primary transition-colors">
                           <Settings2 className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Segment Length</span>
                            <div className="flex items-center gap-2">
                               <input 
                                  type="number" 
                                  value={duration}
                                  onChange={(e) => setDuration(Number(e.target.value))}
                                  className="w-16 bg-transparent text-2xl font-bold focus:outline-none border-b-2 border-primary/40 focus:border-primary transition-all"
                               />
                               <span className="text-lg font-medium text-white/80 select-none">seconds</span>
                            </div>
                        </div>
                    </div>
                    <button 
                      onClick={processVideo}
                      disabled={!ffmpegLoaded}
                      className="w-full md:w-auto px-8 py-5 bg-primary text-white font-bold rounded-2xl hover:bg-primary/80 transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-primary/40 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                      Process & Create Clips 
                      <Rocket className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                 </div>
              </motion.div>
            )}

            <AnimatePresence>
                {isProcessing && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="w-full flex-shrink-0"
                  >
                    <ProgressBar progress={progress} label="Slicing your video into pieces..." />
                  </motion.div>
                )}
            </AnimatePresence>

            {clips.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full space-y-12"
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-white/10 pb-12">
                   <div>
                      <h3 className="text-3xl font-extrabold text-white">Generated segments</h3>
                      <p className="text-muted-foreground mt-1 font-medium">We've split your video into {clips.length} perfectly timed clips.</p>
                   </div>
                   <div className="flex items-center gap-4">
                      <button 
                         onClick={() => { setFile(null); setClips([]); }}
                         className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 flex items-center gap-2 transition-all"
                      >
                         <Trash2 className="w-5 h-5" /> Start Over
                      </button>
                      <button 
                         onClick={handleDownloadAll}
                         className="px-8 py-4 rounded-2xl bg-primary text-white font-bold hover:bg-primary/80 shadow-xl shadow-primary/20 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                      >
                         <Download className="w-5 h-5" /> Download All (.zip)
                      </button>
                   </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                   {clips.map((clip, index) => (
                      <ClipCard 
                        key={clip.id} 
                        clip={clip} 
                        index={index} 
                        onPreview={() => {
                          setSelectedClip({ ...clip, index });
                          setIsPreviewOpen(true);
                        }}
                      />
                   ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      <VideoModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        clip={selectedClip}
        index={selectedClip?.index}
        totalClips={clips.length}
        onNext={() => {
          const nextIndex = (selectedClip?.index + 1) % clips.length;
          setSelectedClip({ ...clips[nextIndex], index: nextIndex });
        }}
        onPrev={() => {
          const prevIndex = (selectedClip?.index - 1 + clips.length) % clips.length;
          setSelectedClip({ ...clips[prevIndex], index: prevIndex });
        }}
      />

      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full rotate-45 animate-pulse" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-primary/10 blur-[100px] rounded-full" />
      </div>
    </div>
  )
}

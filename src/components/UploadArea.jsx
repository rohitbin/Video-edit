import { useCallback, useState } from 'react'
import { Upload, Video, X } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function UploadArea({ onFileSelected }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFile = (file) => {
    if (file && file.type.startsWith('video/')) {
        onFileSelected(file);
        setPreview(URL.createObjectURL(file));
    }
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, []);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const clearPreview = () => {
    setPreview(null);
    onFileSelected(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {!preview ? (
        <label
          className={cn(
            "relative group flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-3xl transition-all duration-300 cursor-pointer overflow-hidden",
            isDragOver ? "border-primary bg-primary/5" : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
          )}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
        >
          <input 
            type="file" 
            className="hidden" 
            accept="video/*" 
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className={cn(
                "p-4 rounded-2xl bg-white/5 border border-white/10 mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                isDragOver && "scale-110 bg-primary/20 border-primary/20 rotate-0"
            )}>
              <Upload className={cn("w-10 h-10", isDragOver ? "text-primary" : "text-white/40")} />
            </div>
            <p className="text-xl font-semibold mb-2">Upload your video</p>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Drag and drop your MP4, MOV, or AVI video here to start splitting it automatically.
            </p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </label>
      ) : (
        <div className="relative group overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-2xl">
           <video 
              src={preview} 
              className="w-full aspect-video object-contain"
              controls
           />
           <button 
              onClick={clearPreview}
              className="absolute top-4 right-4 p-2 bg-black/60 backdrop-blur-md rounded-full text-white hover:bg-red-500 transition-colors z-10"
           >
              <X className="w-5 h-5" />
           </button>
        </div>
      )}
    </div>
  )
}

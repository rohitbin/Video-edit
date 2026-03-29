import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function ProgressBar({ progress, label }) {
  return (
    <div className="w-full max-w-lg mx-auto p-8 rounded-3xl glass-morphism border border-white/10 shadow-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-white/80">{label || 'Processing video...'}</span>
        <span className="text-primary font-mono">{progress}%</span>
      </div>
      <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div 
          className="absolute inset-y-0 left-0 bg-primary/80" 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50 animate-shimmer pointer-events-none" />
      </div>
      <p className="text-xs text-center text-muted-foreground italic">
        Keep this window open while processing. Larger videos take longer.
      </p>
    </div>
  )
}

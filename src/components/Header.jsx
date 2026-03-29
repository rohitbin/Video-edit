import { Scissors, Video } from 'lucide-react'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-morphism py-4 border-b border-white/10">
      <div className="container mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-xl">
             <Scissors className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70 tracking-tight">
            Antigravity <span className="text-primary">Splicer</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Video Processing Studio</span>
        </div>
      </div>
    </header>
  )
}

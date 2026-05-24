import { useState, useEffect } from "react"

interface LoadingScreenProps {
  progress: number
}

const funnyMessages = [
  { text: "Polishing pixels...", emoji: "✨" },
  { text: "Arranging memories...", emoji: "🧩" },
  { text: "Sprinkling magic dust...", emoji: "🌟" },
  { text: "Brewing nostalgia...", emoji: "☕" },
  { text: "Warming up the sphere...", emoji: "🔮" },
  { text: "Tying heartstrings...", emoji: "💝" },
  { text: "Compressing smiles...", emoji: "😊" },
  { text: "Charging good vibes...", emoji: "⚡" },
  { text: "Loading awesomeness...", emoji: "🚀" },
  { text: "Almost there...", emoji: "🎉" },
]

export function LoadingScreen({ progress }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0)
  const [dots, setDots] = useState("")

  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % funnyMessages.length)
    }, 2200)
    const dotInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."))
    }, 450)
    return () => {
      clearInterval(msgInterval)
      clearInterval(dotInterval)
    }
  }, [])

  const timeRemaining = Math.max(0, Math.ceil((100 - progress) / 10))
  const currentMsg = funnyMessages[messageIndex]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#12082a] to-[#0a1628]" />
      
      {/* Animated bg orbs */}
      <div className="absolute top-1/4 left-1/3 w-72 h-72 rounded-full bg-violet-600/10 blur-[100px] animate-breathe" />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-fuchsia-600/8 blur-[120px] animate-breathe" style={{ animationDelay: "-2s" }} />

      <div className="relative flex flex-col items-center gap-10 max-w-md w-full mx-4">
        {/* Spinner with orbitting rings */}
        <div className="relative flex items-center justify-center w-44 h-44">
          {/* Outer glow */}
          <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-3xl animate-pulse-glow" />
          
          {/* Orbiting ring 1 */}
          <div className="absolute inset-0 animate-orbit">
            <div className="w-3 h-3 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.8)]" />
          </div>
          {/* Orbiting ring 2 */}
          <div className="absolute inset-0 animate-orbit-reverse">
            <div className="w-2 h-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(217,70,239,0.8)]" />
          </div>

          {/* Main rings */}
          <div className="absolute inset-3 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
          <div className="absolute inset-5 rounded-full border-2 border-fuchsia-500/25 border-t-fuchsia-400 animate-spin" style={{ animationDuration: "1.8s", animationDirection: "reverse" }} />
          <div className="absolute inset-7 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" style={{ animationDuration: "2.5s" }} />

          {/* Center emoji */}
          <span className="text-5xl animate-sparkle">🔮</span>
        </div>

        {/* Messages */}
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              {currentMsg.text}{dots}
            </span>
            <span className="ml-1">{currentMsg.emoji}</span>
          </h2>
          <p className="text-sm text-white/35">Creating your 3D memory sphere...</p>
        </div>

        {/* Progress */}
        <div className="w-full space-y-3">
          <div className="relative h-2 w-full rounded-full overflow-hidden bg-white/5">
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 transition-all duration-300 ease-out" style={{ width: `${progress}%` }}>
              <div className="absolute inset-0 bg-white/15 animate-shimmer rounded-full" />
            </div>
            {/* Glow at leading edge */}
            <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-violet-400/40 blur-md transition-all duration-300 ease-out" style={{ left: `calc(${progress}% - 8px)` }} />
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-white/40">{Math.round(progress)}% complete</span>
            <span className="text-violet-300/60">
              {timeRemaining > 0 ? `~${timeRemaining}s remaining` : "Finalizing..."}
            </span>
          </div>
        </div>

        {/* Photo count */}
        <div className="flex items-center gap-2 text-xs text-white/20 animate-pulse">
          <span className="w-1 h-1 rounded-full bg-violet-400/50" />
          <span>Processing your memories into a magical sphere</span>
          <span className="w-1 h-1 rounded-full bg-fuchsia-400/50" />
        </div>
      </div>
    </div>
  )
}

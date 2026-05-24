import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from "react"

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
  totalCount: number
}

function generateDragParticles() {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i,
    left: `${20 + Math.random() * 60}%`,
    top: `${20 + Math.random() * 60}%`,
    duration: `${2 + Math.random() * 2}s`,
    delay: `${i * 0.3}s`,
  }))
}

export function DropZone({ onFilesSelected, disabled, totalCount }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragParticles, setDragParticles] = useState<{ id: number; left: string; top: string; duration: string; delay: string }[]>([])
  const dragEnterCountRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback((files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) => f.type.startsWith("image/"))
    if (validFiles.length === 0) return
    onFilesSelected(validFiles)
  }, [onFilesSelected])

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    setDragParticles([])
    dragEnterCountRef.current = 0
    if (disabled) return
    handleFiles(e.dataTransfer.files)
  }, [disabled, handleFiles])

  const onDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const onDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragEnterCountRef.current += 1
    if (dragEnterCountRef.current === 1) {
      setIsDragging(true)
      setDragParticles(generateDragParticles())
    }
  }, [])

  const onDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragEnterCountRef.current -= 1
    if (dragEnterCountRef.current <= 0) {
      dragEnterCountRef.current = 0
      setIsDragging(false)
      setDragParticles([])
    }
  }, [])

  const onClick = useCallback(() => {
    if (!disabled) inputRef.current?.click()
  }, [disabled])

  const onInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files)
  }, [handleFiles])

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onClick={onClick}
        className={`
          relative w-full cursor-pointer overflow-hidden
          rounded-2xl border-2 border-dashed
          p-12 text-center transition-all duration-500
          ${isDragging
            ? "border-violet-400 bg-violet-500/15 scale-[1.02]"
            : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
          }
          ${disabled ? "pointer-events-none opacity-50" : ""}
          group
        `}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={onInputChange} className="hidden" />

        {/* Animated bg glow on hover */}
        <div className={`absolute -inset-20 bg-gradient-to-r from-violet-600/0 via-violet-600/5 to-fuchsia-600/0 blur-3xl transition-opacity duration-700 ${isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`} />

        {/* Drag particles */}
        {isDragging && (
          <div className="absolute inset-0 pointer-events-none">
            {dragParticles.map((p) => (
              <div
                key={p.id}
                className="absolute w-2 h-2 rounded-full bg-violet-400/60"
                style={{
                  left: p.left,
                  top: p.top,
                  animation: `float ${p.duration} ease-in-out infinite`,
                  animationDelay: p.delay,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center gap-5">
          <div className={`text-6xl transition-all duration-500 ${isDragging ? 'scale-110 -translate-y-1' : ''}`}>
            {isDragging ? "📸" : "🖼️"}
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white tracking-tight">
              {isDragging ? "Release to add photos!" : "Drop your photos here"}
            </h3>
            <p className="text-sm text-white/40 leading-relaxed max-w-sm mx-auto">
              Drag & drop your favorite memories, or{" "}
              <span className="text-violet-300 underline underline-offset-2 decoration-violet-500/30 hover:decoration-violet-400/60 transition-all cursor-pointer">
                browse files
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/30">
            <span>📸</span>
            <span>JPEG, PNG, WebP — at least 50 photos</span>
          </div>
        </div>
      </div>

      {/* Count badge */}
      {totalCount > 0 && (
        <div className={`flex items-center gap-3 px-5 py-2.5 rounded-full glass-strong transition-all duration-500 animate-fade-in-up ${totalCount >= 50 ? 'border-emerald-500/30' : 'border-amber-500/20'}`}>
          <div className="flex -space-x-2">
            {Array.from({ length: Math.min(totalCount, 4) }).map((_, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full border-2 border-[#050510] bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-[10px]"
              >
                🖼️
              </div>
            ))}
          </div>
          <span className="text-sm text-white/80 font-medium">
            {totalCount} photo{totalCount !== 1 ? "s" : ""}
          </span>
          {totalCount >= 50 ? (
            <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full">Ready</span>
          ) : (
            <span className="text-xs text-amber-400/70 ml-1">
              {50 - totalCount} more
            </span>
          )}
        </div>
      )}
    </div>
  )
}

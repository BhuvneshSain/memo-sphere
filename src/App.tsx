import { useState, useCallback, useEffect, lazy, Suspense } from "react"
import type { PhotoData, AppPhase } from "./types"
import { generateSpherePosition } from "./utils/sphereGeometry"
import { createThumbnail, createObjectURL, revokeObjectURL } from "./utils/thumbnail"
import { DropZone } from "./components/DropZone"
import { LoadingScreen } from "./components/LoadingScreen"
const MemorySphere = lazy(() => import("./components/MemorySphere"))
import { ErrorBoundary } from "./components/ErrorBoundary"

const SPHERE_RADIUS = 15
const MIN_PHOTOS = 50

const STARS = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 100,
  size: 1 + Math.random() * 2,
  duration: 2 + Math.random() * 4,
  delay: Math.random() * 4,
}))

const ORBS = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  size: 150 + Math.random() * 250,
  left: Math.random() * 100,
  top: Math.random() * 100,
  delay: Math.random() * 5,
  duration: 6 + Math.random() * 6,
  from: ["#8b5cf6", "#d946ef", "#06b6d4", "#f59e0b", "#10b981", "#f472b6"][i],
}))

function Starfield() {
  return (
    <div className="starfield">
      {STARS.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
function FloatingOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {ORBS.map((o) => (
        <div
          key={o.id}
          className="floating-orb"
          style={{
            width: o.size,
            height: o.size,
            left: `${o.left}%`,
            top: `${o.top}%`,
            animationDelay: `${o.delay}s`,
            animationDuration: `${o.duration}s`,
            background: `radial-gradient(circle at 30% 30%, ${o.from}, transparent)`,
          }}
        />
      ))}
    </div>
  )
}
export default function App() {
  const [phase, setPhase] = useState<AppPhase>("upload")
  const [allFiles, setAllFiles] = useState<File[]>([])
  const [photoData, setPhotoData] = useState<PhotoData[]>([])
  const [progress, setProgress] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleFilesSelected = useCallback((files: File[]) => {
    setAllFiles((prev) => [...prev, ...files])
  }, [])

  const totalSelected = allFiles.length

  const handleProcess = useCallback(async () => {
    setPhase("processing")
    setProgress(0)

    const processed: PhotoData[] = []
    const total = allFiles.length
    const BATCH_SIZE = 5

    for (let i = 0; i < total; i++) {
      const file = allFiles[i]
      const src = createObjectURL(file)
      const thumbnail = await createThumbnail(file)
      const position = generateSpherePosition(i, total, SPHERE_RADIUS)

      processed.push({
        id: i,
        name: file.name,
        src,
        thumbnail,
        position,
      })

      setProgress(Math.round(((i + 1) / total) * 100))

      // Yield to the browser every batch so the progress bar repaints
      // and the UI stays responsive during processing
      if ((i + 1) % BATCH_SIZE === 0 || i === total - 1) {
        await new Promise<void>((resolve) => setTimeout(resolve, 0))
      }
    }

    setPhotoData(processed)
    setPhase("sphere")
  }, [allFiles])

  // Revoke old blob URLs whenever photoData changes (e.g. on reset) or on unmount.
  // The cleanup runs before the new photoData is applied, so old URLs are freed
  // automatically — no need to manually revoke in handleReset.
  useEffect(() => {
    return () => {
      photoData.forEach((p) => revokeObjectURL(p.src))
    }
  }, [photoData])

  const handleReset = useCallback(() => {
    setPhotoData([])
    setAllFiles([])
    setProgress(0)
    setShowConfirm(false)
    setPhase("upload")
  }, [])

  return (
    <div className="relative w-full h-full overflow-hidden">
      {phase === "upload" && (
        <div className="phase-enter absolute inset-0">
          <Starfield />
          <FloatingOrbs />
          <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-[#050510] to-transparent z-10 pointer-events-none" />
          <header className="relative z-20 pt-12 pb-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-xs text-violet-300/70 tracking-widest uppercase font-medium">
                Create Your Memory Sphere
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent leading-tight">
              Memo Sphere
            </h1>
            <p className="mt-4 text-lg text-white/50 max-w-md mx-auto">
              Upload your favorite photos and watch them come alive in a magical 3D memory sphere.
            </p>
          </header>
          <main className="relative z-20 flex flex-col items-center px-6" style={{ height: "calc(100vh - 280px)" }}>
            <div className="w-full max-w-lg flex-1 flex flex-col items-center justify-center gap-6">
              <DropZone
                onFilesSelected={handleFilesSelected}
                totalCount={totalSelected}
              />
              {totalSelected > 0 && totalSelected < MIN_PHOTOS && (
                <div className="slide-up text-center">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <div className="flex -space-x-2">
                      {Array.from({ length: Math.min(totalSelected, 5) }, (_, i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050510] bg-gradient-to-br from-violet-500/80 to-fuchsia-500/80 flex items-center justify-center text-xs">🖼️</div>
                      ))}
                    </div>
                    <span className="text-white/60 text-lg">
                      <span className="text-white font-semibold">{totalSelected}</span> photo{totalSelected !== 1 ? "s" : ""} added
                    </span>
                  </div>
                  <p className="text-white/40 text-sm">
                    Need <span className="text-violet-400 font-medium">{MIN_PHOTOS - totalSelected}</span> more to create your sphere
                  </p>
                  <div className="mt-3 w-48 mx-auto h-1 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500" style={{ width: `${(totalSelected / MIN_PHOTOS) * 100}%` }} />
                  </div>
                </div>
              )}

              {totalSelected >= MIN_PHOTOS && !showConfirm && (
                <div className="slide-up flex flex-col items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {Array.from({ length: Math.min(totalSelected, 5) }, (_, i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-[#050510] bg-gradient-to-br from-violet-500/80 to-fuchsia-500/80 flex items-center justify-center text-xs">🖼️</div>
                      ))}
                    </div>
                    <span className="text-white/80">
                      <span className="text-white font-bold text-lg">{totalSelected}</span> photos ready
                    </span>
                  </div>
                  <p className="text-emerald-400/80 text-sm flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Minimum 50 photos reached!
                  </p>
                  <button onClick={() => setShowConfirm(true)} className="group relative px-8 py-3.5 rounded-2xl font-semibold text-base overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95">
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                    <span className="relative flex items-center gap-2">
                      ✨ Create My Sphere
                      <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  </button>
                </div>
              )}
              {showConfirm && (
                <div className="slide-up">
                  <div className="glass-strong rounded-2xl p-6 max-w-sm text-center">
                    <div className="text-3xl mb-3">🔮</div>
                    <h3 className="text-lg font-semibold text-white mb-1">Ready to build your sphere?</h3>
                    <p className="text-sm text-white/50 mb-5">
                      We will process {totalSelected} photos and arrange them into a beautiful 3D memory sphere.
                    </p>
                    <div className="flex gap-3">
                      <button onClick={() => setShowConfirm(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-all">Cancel</button>
                      <button onClick={handleProcess} className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all">Let us Go!</button>
                    </div>
                    <button onClick={handleReset} className="mt-3 text-xs text-white/30 hover:text-red-400 transition-colors">Clear all and start over</button>
                  </div>
                </div>
              )}
            </div>
          </main>
          <footer className="absolute bottom-0 left-0 right-0 z-20 pb-6">
            <div className="flex items-center justify-center gap-6 text-xs text-white/20">
              <span>Drop images to begin</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>Minimum 50 photos</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>All processing is local</span>
            </div>
          </footer>
        </div>
      )}
      {phase === "processing" && (
        <div className="phase-enter absolute inset-0">
          <LoadingScreen progress={progress} />
        </div>
      )}

      {phase === "sphere" && (
        <div className="phase-enter absolute inset-0">
          <ErrorBoundary>
            <Suspense fallback={
              <div className="fixed inset-0 flex items-center justify-center bg-[#050510]">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
                  <p className="text-sm text-white/40">Loading 3D sphere...</p>
                </div>
              </div>
            }>
              <MemorySphere photos={photoData} />
            </Suspense>
          </ErrorBoundary>
          <button onClick={handleReset} className="fixed top-6 left-6 z-50 px-4 py-2 rounded-xl glass-strong text-white/60 hover:text-white transition-all hover:scale-105 active:scale-95 flex items-center gap-2 text-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full glass-strong text-white/50 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            {photoData.length} memories in this sphere
          </div>
        </div>
      )}
    </div>
  )
}

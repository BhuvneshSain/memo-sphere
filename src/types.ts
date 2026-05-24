export interface PhotoData {
  id: number
  name: string
  src: string
  thumbnail: string
  position: [number, number, number]
}

export type AppPhase = "upload" | "processing" | "sphere"

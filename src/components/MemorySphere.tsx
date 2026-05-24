import { useRef, Suspense } from "react"
import { Canvas, useFrame, useLoader } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import * as THREE from "three"
import type { PhotoData } from "../types"

interface MemorySphereProps {
  photos: PhotoData[]
}

function MemorySphere({ photos }: MemorySphereProps) {
  return (
    <div className="fixed inset-0">
      <Canvas
        camera={{ position: [0, 0, 30], fov: 70 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
        }}
        style={{
          height: "100vh",
          background:
            "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a1a 50%, #050510 100%)",
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#050510")
        }}
      >
        <Suspense
          fallback={
            <mesh>
              <sphereGeometry args={[1, 32, 32]} />
              <meshStandardMaterial color="#8b5cf6" wireframe />
            </mesh>
          }
        >
          <OrbitControls
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
            minDistance={12}
            maxDistance={50}
            autoRotate={true}
            autoRotateSpeed={0.4}
          />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1.2} />
          <pointLight position={[-10, -10, -10]} intensity={0.6} color="#8b5cf6" />
          <pointLight position={[0, 15, 0]} intensity={0.4} color="#06b6d4" />
          <PhotoParticles photos={photos} />
        </Suspense>
      </Canvas>

      <div className="absolute top-6 right-6 z-10 rounded-full bg-black/60 backdrop-blur-md px-4 py-2 text-sm text-white/70 border border-white/10">
        {photos.length} memories
      </div>
    </div>
  )
}

function PhotoParticles({ photos }: { photos: PhotoData[] }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.06
    }
  })

  return (
    <group ref={groupRef}>
      {photos.map((photo) => (
        <PhotoParticle key={photo.id} photo={photo} />
      ))}
    </group>
  )
}

function PhotoParticle({ photo }: { photo: PhotoData }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  const texture = useLoader(THREE.TextureLoader, photo.thumbnail, undefined, (error) => {
    console.error(`Failed to load texture for ${photo.name}:`, error)
  })

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const floatOffset = Math.sin(clock.getElapsedTime() * 0.5 + photo.id * 0.1) * 0.3
      meshRef.current.position.y = photo.position[1] + floatOffset
      meshRef.current.rotation.y += 0.003
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3 + photo.id * 0.05) * 0.05
    }
    if (glowRef.current && meshRef.current) {
      glowRef.current.position.copy(meshRef.current.position)
      glowRef.current.rotation.copy(meshRef.current.rotation)
    }
  })

  if (!texture) return null

  return (
    <>
      {/* Glow ring behind the photo */}
      <mesh ref={glowRef} position={photo.position}>
        <planeGeometry args={[1.7, 1.7]} />
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Photo tile */}
      <mesh ref={meshRef} position={photo.position}>
        <planeGeometry args={[1.4, 1.4]} />
        <meshStandardMaterial
          map={texture}
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
          emissive="#8b5cf6"
          emissiveIntensity={0.08}
        />
      </mesh>
    </>
  )
}

export default MemorySphere
export { MemorySphere }

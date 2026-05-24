# Memo Sphere 🔮

Upload your favorite photos and watch them come alive in a magical 3D memory sphere.

## Tech Stack

- **React 19** — UI framework
- **TypeScript 6** — Type safety
- **Vite 8** — Build tool
- **Tailwind CSS 4** — Styling
- **Three.js / React Three Fiber / Drei** — 3D rendering
- **Vitest** — Unit testing

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint
npm run lint
```

## How It Works

1. **Upload** — Drag & drop 50+ photos (JPEG, PNG, WebP). All processing happens locally in your browser.
2. **Processing** — Photos are thumbnailed and positioned using a Fibonacci sphere algorithm for even distribution.
3. **Sphere** — Explore your 3D memory sphere: orbit, zoom, and pan around your photos floating in space.

## Project Structure

```
src/
├── App.tsx                   # Main app with phase routing (upload → processing → sphere)
├── components/
│   ├── DropZone.tsx          # Drag & drop file uploader
│   ├── LoadingScreen.tsx     # Animated progress screen
│   ├── MemorySphere.tsx      # 3D Three.js scene with photo particles
│   └── ErrorBoundary.tsx     # Error boundary for the 3D canvas
├── utils/
│   ├── sphereGeometry.ts     # Fibonacci sphere point generation
│   └── thumbnail.ts          # Image thumbnail creation
├── types.ts                  # TypeScript type definitions
├── index.css                 # Animations, glassmorphism, utilities
└── main.tsx                  # Entry point
```

## Features

- 🖼️ Drag & drop upload with animated particle feedback
- 🔮 3D memory sphere with orbiting photos
- ✨ Smooth animations and glassmorphic UI
- 🧩 Lazy-loaded Three.js (897 KB chunk loaded on demand)
- 📦 Batch photo processing with responsive progress bar
- 🛡️ Error boundary protection for the 3D canvas

## License

MIT

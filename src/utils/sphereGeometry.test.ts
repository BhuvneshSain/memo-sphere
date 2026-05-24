import { describe, it, expect } from "vitest"
import { generateSpherePosition } from "./sphereGeometry"

describe("generateSpherePosition", () => {
  it("returns a tuple of three numbers", () => {
    const result = generateSpherePosition(0, 10, 15)
    expect(result).toHaveLength(3)
    expect(result.every((v) => typeof v === "number")).toBe(true)
  })

  it("places points at the correct distance from origin (on sphere surface)", () => {
    const radius = 15
    const total = 50

    for (let i = 0; i < total; i++) {
      const [x, y, z] = generateSpherePosition(i, total, radius)
      const distance = Math.sqrt(x * x + y * y + z * z)
      expect(distance).toBeCloseTo(radius, 5)
    }
  })

  it("produces different positions for different indices", () => {
    const total = 50
    const radius = 15
    const positions = Array.from({ length: total }, (_, i) =>
      generateSpherePosition(i, total, radius),
    )

    // Check that no two positions are identical
    for (let i = 0; i < total; i++) {
      for (let j = i + 1; j < total; j++) {
        const same =
          positions[i][0] === positions[j][0] &&
          positions[i][1] === positions[j][1] &&
          positions[i][2] === positions[j][2]
        expect(same).toBe(false)
      }
    }
  })

  it("handles single point correctly", () => {
    const [x, y, z] = generateSpherePosition(0, 1, 10)
    // With 1 point, it should be at (0, 0, -radius) since phi = acos(-1 + 0) = PI
    expect(x).toBeCloseTo(0, 5)
    expect(y).toBeCloseTo(0, 5)
    expect(z).toBeCloseTo(-10, 5)
  })

  it("handles the first index at a pole", () => {
    const [x, y, z] = generateSpherePosition(0, 100, 10)
    // idx=0 => phi = acos(-1) = PI, so z = cos(PI) * radius = -radius
    // x and y should be 0 (sin(PI) = 0)
    expect(x).toBeCloseTo(0, 5)
    expect(y).toBeCloseTo(0, 5)
    expect(z).toBeCloseTo(-10, 5)
  })

  it("produces a roughly symmetric distribution", () => {
    const total = 100
    const radius = 10
    const positions = Array.from({ length: total }, (_, i) =>
      generateSpherePosition(i, total, radius),
    )

    // Center of mass should be near origin for a uniform distribution
    const center = positions.reduce(
      ([ax, ay, az], [x, y, z]) => [ax + x, ay + y, az + z],
      [0, 0, 0],
    )
    // Fibonacci sphere isn't perfectly uniform, so use loose tolerance
    expect(Math.abs(center[0] / total)).toBeLessThan(2)
    expect(Math.abs(center[1] / total)).toBeLessThan(2)
    expect(Math.abs(center[2] / total)).toBeLessThan(2)
  })

  it("scales positions by the given radius", () => {
    const small = generateSpherePosition(25, 100, 5)
    const large = generateSpherePosition(25, 100, 15)

    const smallDist = Math.sqrt(small[0] ** 2 + small[1] ** 2 + small[2] ** 2)
    const largeDist = Math.sqrt(large[0] ** 2 + large[1] ** 2 + large[2] ** 2)

    expect(largeDist / smallDist).toBeCloseTo(3, 5) // 15/5 = 3
  })
})

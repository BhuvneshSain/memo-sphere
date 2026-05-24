import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { createThumbnail, createObjectURL, revokeObjectURL } from "./thumbnail"

describe("createObjectURL", () => {
  it("calls URL.createObjectURL with the file", () => {
    const createSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock")
    const file = new File([""], "test.jpg", { type: "image/jpeg" })

    const result = createObjectURL(file)
    expect(createSpy).toHaveBeenCalledWith(file)
    expect(result).toBe("blob:mock")
    createSpy.mockRestore()
  })
})

describe("revokeObjectURL", () => {
  it("calls URL.revokeObjectURL with the url", () => {
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
    revokeObjectURL("blob:test")
    expect(revokeSpy).toHaveBeenCalledWith("blob:test")
    revokeSpy.mockRestore()
  })
})

describe("createThumbnail", () => {
  // Shared mock instances — reassigned in beforeEach
  let mockFileReader: {
    readAsDataURL: ReturnType<typeof vi.fn>
    onload: ((e: Event) => void) | null
    onerror: (() => void) | null
    result: string | null
  }

  let mockImage: {
    onload: (() => void) | null
    onerror: (() => void) | null
    width: number
    height: number
    src: string
  }

  let mockCanvas: {
    width: number
    height: number
    getContext: ReturnType<typeof vi.fn>
    toDataURL: ReturnType<typeof vi.fn>
  }

  let createElementSpy: ReturnType<typeof vi.spyOn> | null

  beforeEach(() => {
    createElementSpy = null

    mockFileReader = {
      readAsDataURL: vi.fn(),
      onload: null,
      onerror: null,
      result: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
    }

    mockImage = {
      onload: null,
      onerror: null,
      width: 200,
      height: 100,
      src: "",
    }

    mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({ drawImage: vi.fn() }) as unknown as CanvasRenderingContext2D),
      toDataURL: vi.fn(() => "data:image/jpeg;base64,thumbdata"),
    }

    // Use function keyword (not arrow) so `new` works as a constructor.
    // When called with `new`, returning an object overrides the default `this`.
    vi.stubGlobal("FileReader", vi.fn().mockImplementation(function () {
      return mockFileReader
    }))
    vi.stubGlobal("Image", vi.fn().mockImplementation(function () {
      return mockImage
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    createElementSpy?.mockRestore()
  })

  /** Make FileReader readAsDataURL trigger onload asynchronously. */
  function setupFileReaderLoad(): void {
    mockFileReader.readAsDataURL = vi.fn(function () {
      setTimeout(() => {
        if (mockFileReader.onload) mockFileReader.onload(new Event("load"))
      }, 0)
    })
  }

  /** Make FileReader readAsDataURL trigger onerror asynchronously. */
  function setupFileReaderError(): void {
    mockFileReader.readAsDataURL = vi.fn(function () {
      setTimeout(() => {
        if (mockFileReader.onerror) mockFileReader.onerror()
      }, 0)
    })
  }

  /** Make setting Image.src trigger onload asynchronously. */
  function setupImageLoad(): void {
    Object.defineProperty(mockImage, "src", {
      set(_: string) {
        setTimeout(() => {
          if (mockImage.onload) mockImage.onload()
        }, 0)
      },
      configurable: true,
    })
  }

  /** Make setting Image.src trigger onerror asynchronously. */
  function setupImageError(): void {
    Object.defineProperty(mockImage, "src", {
      set(_: string) {
        setTimeout(() => {
          if (mockImage.onerror) mockImage.onerror()
        }, 0)
      },
      configurable: true,
    })
  }

  /** Mock document.createElement to return our fake canvas. */
  function mockCanvasCreate(): void {
    const orig = document.createElement.bind(document)
    createElementSpy = vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      if (tag === "canvas") return mockCanvas as unknown as HTMLCanvasElement
      return orig(tag)
    })
  }

  it("rejects when FileReader fails", async () => {
    setupFileReaderError()
    const file = new File([""], "test.txt", { type: "text/plain" })
    await expect(createThumbnail(file)).rejects.toThrow("Failed to read file")
  })

  it("rejects when the image fails to load", async () => {
    setupFileReaderLoad()
    setupImageError()
    const file = new File([""], "broken.jpg", { type: "image/jpeg" })
    await expect(createThumbnail(file)).rejects.toThrow("Failed to load image")
  })

  it("processes a valid image and returns a data URL", async () => {
    setupFileReaderLoad()
    setupImageLoad()
    mockCanvasCreate()

    const file = new File([""], "photo.jpg", { type: "image/jpeg" })
    const result = await createThumbnail(file)
    expect(result).toBe("data:image/jpeg;base64,thumbdata")
    expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/jpeg", 0.7)
  })

  it("resizes a landscape image to fit maxSize", async () => {
    setupFileReaderLoad()
    mockImage.width = 800
    mockImage.height = 600
    setupImageLoad()
    mockCanvasCreate()

    const file = new File([""], "wide.jpg", { type: "image/jpeg" })
    await createThumbnail(file, 150)
    expect(mockCanvas.width).toBe(150)
    expect(mockCanvas.height).toBe(113)
  })

  it("resizes a portrait image to fit maxSize", async () => {
    setupFileReaderLoad()
    mockImage.width = 600
    mockImage.height = 800
    setupImageLoad()
    mockCanvasCreate()

    const file = new File([""], "tall.jpg", { type: "image/jpeg" })
    await createThumbnail(file, 150)
    expect(mockCanvas.width).toBe(113)
    expect(mockCanvas.height).toBe(150)
  })

  it("does not upsample images smaller than maxSize", async () => {
    setupFileReaderLoad()
    mockImage.width = 50
    mockImage.height = 50
    setupImageLoad()
    mockCanvasCreate()

    const file = new File([""], "small.jpg", { type: "image/jpeg" })
    await createThumbnail(file, 150)
    expect(mockCanvas.width).toBe(50)
    expect(mockCanvas.height).toBe(50)
  })
})

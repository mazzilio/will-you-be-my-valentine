'use client'

import { useState, useEffect, useRef } from 'react'

interface ScrapbookImage {
  id: string
  src: string
  x: number
  y: number
  rotation: number
  scale: number
}

interface Sticker {
  id: string
  src: string
  x: number
  y: number
  rotation: number
  scale: number
}

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1518764222651-44a8bd0df309?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1523889052226-36bda360fada?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1508748593623-7fc7a38a0c45?w=300&h=300&fit=crop',
]

const DECORATIVE_STICKERS = [
  { id: 'd1', src: 'https://via.placeholder.com/100x100/FF69B4/ffffff?text=%E2%9D%A4', x: 8, y: 12, rotation: -15, scale: 1 },
  { id: 'd2', src: 'https://via.placeholder.com/100x100/FFB6C1/ffffff?text=%E2%98%85', x: 85, y: 10, rotation: 20, scale: 0.9 },
  { id: 'd3', src: 'https://via.placeholder.com/100x100/98FF98/ffffff?text=%F0%9F%8D%93', x: 12, y: 75, rotation: -10, scale: 1.1 },
  { id: 'd4', src: 'https://via.placeholder.com/100x100/FFD700/ffffff?text=%E2%98%80', x: 82, y: 80, rotation: 15, scale: 1 },
  { id: 'd5', src: 'https://via.placeholder.com/100x100/ADD8E6/ffffff?text=%E2%9C%A8', x: 50, y: 8, rotation: -5, scale: 0.8 },
  { id: 'd6', src: 'https://via.placeholder.com/100x100/DDA0DD/ffffff?text=%F0%9F%90%B1', x: 18, y: 45, rotation: 12, scale: 1 },
  { id: 'd7', src: 'https://via.placeholder.com/100x100/FFDAB9/ffffff?text=%F0%9F%8C%B8', x: 75, y: 50, rotation: -8, scale: 0.9 },
  { id: 'd8', src: 'https://via.placeholder.com/100x100/E6E6FA/ffffff?text=%F0%9F%8C%9F', x: 40, y: 85, rotation: 5, scale: 1 },
]

const playfulTexts = ['are you sure?', '>:(', 'no u', 'come on...', 'pretty please?']

interface Heart {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  opacity: number
  scale: number
}

const FloatingHearts = ({ hearts }: { hearts: Heart[] }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {hearts.map((heart) => (
        <div
          key={heart.id}
          style={{
            position: 'fixed',
            left: `${heart.x}px`,
            top: `${heart.y}px`,
            opacity: heart.opacity,
            transform: `scale(${heart.scale})`,
            transition: 'all 0.05s linear',
          }}
          className="text-pink-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </div>
      ))}
    </div>
  )
}

export default function Page() {
  const [showIntro, setShowIntro] = useState(true)
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [images, setImages] = useState<ScrapbookImage[]>([])
  const [stickers] = useState<Sticker[]>(DECORATIVE_STICKERS)
  const [draggedImageId, setDraggedImageId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [noButtonPos, setNoButtonPos] = useState({ x: 0, y: 0 })
  const [yesScale, setYesScale] = useState(1)
  const [playfulText, setPlayfulText] = useState('')
  const [textIndex, setTextIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [noClickCount, setNoClickCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [lastHeartTime, setLastHeartTime] = useState(0)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const yesButtonRef = useRef<HTMLButtonElement>(null)
  const heartIdRef = useRef(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load images from localStorage on mount
  useEffect(() => {
    const savedImages = localStorage.getItem('valentineImages')
    const hasSeenIntro = localStorage.getItem('hasSeenIntro')
    
    if (hasSeenIntro === 'true') {
      setShowIntro(false)
    }
    
    if (savedImages) {
      try {
        const parsed = JSON.parse(savedImages)
        setUploadedImages(parsed)
        initializeImages(parsed)
      } catch (e) {
        console.error('Failed to parse saved images', e)
      }
    }
  }, [])

  const initializeImages = (imageSrcs: string[]) => {
    const positions = [
      { x: 15, y: 20 },
      { x: 45, y: 15 },
      { x: 70, y: 25 },
      { x: 25, y: 55 },
      { x: 65, y: 60 },
    ]
    
    const newImages: ScrapbookImage[] = imageSrcs.slice(0, 5).map((src, index) => ({
      id: `img-${index}`,
      src,
      x: positions[index]?.x || 20 + (index % 3) * 30,
      y: positions[index]?.y || 20 + Math.floor(index / 3) * 40,
      rotation: (Math.random() - 0.5) * 20,
      scale: 0.85 + Math.random() * 0.3,
    }))
    setImages(newImages)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const readers: Promise<string>[] = []
    Array.from(files).slice(0, 5).forEach((file) => {
      const reader = new FileReader()
      const promise = new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string)
      })
      readers.push(promise)
      reader.readAsDataURL(file)
    })

    Promise.all(readers).then((results) => {
      setUploadedImages(results)
      localStorage.setItem('valentineImages', JSON.stringify(results))
      initializeImages(results)
    })
  }

  const handleSkipUpload = () => {
    setUploadedImages(DEFAULT_IMAGES)
    localStorage.setItem('valentineImages', JSON.stringify(DEFAULT_IMAGES))
    localStorage.setItem('hasSeenIntro', 'true')
    initializeImages(DEFAULT_IMAGES)
    setShowIntro(false)
  }

  const handleContinueWithUploaded = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    setShowIntro(false)
  }

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => window.innerWidth < 768
    setIsMobile(checkMobile())
    const handleResize = () => setIsMobile(checkMobile())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Heart animation loop
  useEffect(() => {
    const animationInterval = setInterval(() => {
      setHearts((prevHearts) =>
        prevHearts
          .map((heart) => ({
            ...heart,
            y: heart.y - heart.vy,
            x: heart.x + heart.vx,
            vy: heart.vy + 0.03,
            opacity: heart.opacity - 0.012,
            scale: heart.scale + 0.004,
          }))
          .filter((heart) => heart.opacity > 0)
      )
    }, 50)
    return () => clearInterval(animationInterval)
  }, [])

  const createHeart = (x: number, y: number) => {
    setHearts((prev) => [
      ...prev,
      {
        id: heartIdRef.current++,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.8,
        vy: Math.random() * 0.8 + 0.3,
        opacity: 1,
        scale: 1,
      },
    ])
  }

  // Handle image dragging
  const handleImageMouseDown = (e: React.MouseEvent, imageId: string) => {
    if (answered) return
    e.stopPropagation()
    setDraggedImageId(imageId)
    const image = images.find((img) => img.id === imageId)
    if (image) {
      setDragOffset({
        x: e.clientX - (window.innerWidth * image.x) / 100,
        y: e.clientY - (window.innerHeight * image.y) / 100,
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedImageId && !answered) {
      setImages(
        images.map((img) =>
          img.id === draggedImageId
            ? {
                ...img,
                x: Math.max(0, Math.min(((e.clientX - dragOffset.x) / window.innerWidth) * 100, 88)),
                y: Math.max(0, Math.min(((e.clientY - dragOffset.y) / window.innerHeight) * 100, 88)),
              }
            : img
        )
      )
    }
  }

  const handleMouseUp = () => {
    setDraggedImageId(null)
  }

  // Mouse move tracking for desktop
  useEffect(() => {
    if (isMobile || showIntro) return

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastHeartTime > 30) {
        createHeart(e.clientX, e.clientY)
        setLastHeartTime(now)
      }

      // No button runs away with boundary checking
      if (noButtonRef.current) {
        const buttonRect = noButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2
        const distance = Math.sqrt((e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2)

        if (distance < 150) {
          const angle = Math.atan2(buttonCenterY - e.clientY, buttonCenterX - e.clientX)
          let newX = Math.cos(angle) * 150
          let newY = Math.sin(angle) * 150

          const futureX = buttonCenterX + newX
          const futureY = buttonCenterY + newY

          if (futureX < 80 || futureX > window.innerWidth - 80 || futureY < 80 || futureY > window.innerHeight - 80) {
            newX = (Math.random() - 0.5) * 300
            newY = (Math.random() - 0.5) * 300
          }

          setNoButtonPos({ x: newX, y: newY })
        }
      }

      // Yes button grows
      if (yesButtonRef.current) {
        const buttonRect = yesButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2
        const distance = Math.sqrt((e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2)
        const scale = Math.max(1, Math.min(2, 2 - distance / 200))
        setYesScale(scale)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [isMobile, lastHeartTime, showIntro])

  const handleNoClick = () => {
    if (isMobile) {
      setNoClickCount((prev) => prev + 1)
      setYesScale(1.5 + noClickCount * 0.3)
      if (yesButtonRef.current) {
        const rect = yesButtonRef.current.getBoundingClientRect()
        for (let i = 0; i < 5; i++) {
          setTimeout(() => createHeart(rect.left + rect.width / 2, rect.top + rect.height / 2), i * 50)
        }
      }
    } else {
      setPlayfulText(playfulTexts[textIndex])
      setTextIndex((prev) => (prev + 1) % playfulTexts.length)
    }
  }

  const handleYesClick = () => {
    setAnswered(true)
  }

  // Intro Page
  if (showIntro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center space-y-6">
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
            .handwritten {
              font-family: 'Caveat', cursive;
            }
          `}</style>

          <div className="flex justify-center">
            <img
              src="https://i.giphy.com/media/v1.Y2lkPTc5MGI3NjExZGZ5bWZqdGZkaXEzaXJqMDN5NG9vNWFxdWExbG5mOGZsMXM5cTRobiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ICOgUNjpvO0PC/giphy.gif"
              alt="Waving cat"
              className="w-32 h-32 object-contain"
            />
          </div>

          <h1 className="handwritten text-5xl font-bold text-rose-600">
            Hello there!
          </h1>

          <p className="text-gray-600 text-lg">
            Let&apos;s make this Valentine&apos;s special. Upload up to 5 of your favorite memories together, or use our cute defaults.
          </p>

          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full px-6 py-3 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              Upload My Photos
            </button>

            {uploadedImages.length > 0 && (
              <div className="flex gap-2 justify-center flex-wrap">
                {uploadedImages.slice(0, 5).map((img, i) => (
                  <img key={i} src={img} alt={`Upload ${i}`} className="w-16 h-16 object-cover rounded-lg border-2 border-pink-300" />
                ))}
              </div>
            )}

            {uploadedImages.length > 0 && (
              <button
                onClick={handleContinueWithUploaded}
                className="w-full px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                Continue with My Photos
              </button>
            )}

            <button
              onClick={handleSkipUpload}
              className="w-full px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all"
            >
              Use Default Images
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Success Page
  if (answered) {
    return (
      <div className="min-h-screen bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2VlZSIgb3BhY2l0eT0iMC41IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] bg-amber-50 flex items-center justify-center p-4 relative overflow-hidden">
        <FloatingHearts hearts={hearts} />
        <div className="relative z-10 text-center space-y-8">
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
            @keyframes celebrate {
              0%, 100% { transform: scale(1) rotate(0deg); }
              25% { transform: scale(1.1) rotate(-3deg); }
              50% { transform: scale(1.15) rotate(3deg); }
              75% { transform: scale(1.1) rotate(-3deg); }
            }
            .celebrate {
              font-family: 'Caveat', cursive;
              animation: celebrate 0.6s ease-in-out infinite;
            }
          `}</style>
          <h1 className="celebrate text-7xl md:text-9xl font-bold text-red-600">
            Yes!
          </h1>
          <p className="text-3xl md:text-4xl text-rose-600 font-bold">
            You&apos;ve made me the happiest!
          </p>
          <p className="text-xl text-rose-700">
            Looking forward to Valentine&apos;s Day with you
          </p>
          <div className="flex justify-center gap-4 text-5xl">
            <span>💕</span>
            <span>🌹</span>
            <span>💖</span>
          </div>
        </div>
      </div>
    )
  }

  // Main Scrapbook Page
  return (
    <div
      className="min-h-screen bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2VlZSIgb3BhY2l0eT0iMC41IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] bg-amber-50 relative overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ minHeight: '100vh', height: '100%' }}
    >
      <FloatingHearts hearts={hearts} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
        @keyframes typewriter {
          0% { width: 0; opacity: 0; }
          10% { opacity: 1; }
          100% { width: 100%; opacity: 1; }
        }
        .written-text {
          font-family: 'Caveat', cursive;
          font-size: clamp(2rem, 8vw, 4rem);
          font-weight: 700;
          color: #dc2626;
          white-space: nowrap;
          overflow: hidden;
          display: inline-block;
          animation: typewriter 3s steps(30, end) forwards;
        }
        .scrapbook-button {
          font-family: 'Caveat', cursive;
          letter-spacing: 0.5px;
        }
      `}</style>

      {/* Decorative Stickers */}
      {stickers.map((sticker) => (
        <div
          key={sticker.id}
          style={{
            position: 'absolute',
            left: `${sticker.x}%`,
            top: `${sticker.y}%`,
            transform: `rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
            zIndex: 5,
          }}
          className="pointer-events-none"
        >
          <img src={sticker.src} alt="decoration" className="w-12 h-12 md:w-16 md:h-16 object-contain drop-shadow-lg" />
        </div>
      ))}

      {/* Polaroid Images */}
      {images.map((image) => (
        <div
          key={image.id}
          onMouseDown={(e) => handleImageMouseDown(e, image.id)}
          style={{
            position: 'absolute',
            left: `${image.x}%`,
            top: `${image.y}%`,
            transform: `rotate(${image.rotation}deg) scale(${image.scale})`,
            cursor: draggedImageId === image.id ? 'grabbing' : 'grab',
            zIndex: 10,
          }}
          className="select-none"
        >
          <div className="bg-white rounded-sm shadow-xl hover:shadow-2xl transition-shadow p-2 pb-8 w-32 md:w-48">
            <img
              src={image.src}
              alt="Memory"
              className="w-full h-24 md:h-40 object-cover"
              draggable={false}
            />
            <div className="mt-2 text-center">
              <p className="text-xs text-gray-400 font-semibold">Memory</p>
            </div>
          </div>
        </div>
      ))}

      {/* Question and Buttons */}
      <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
        <div className="text-center space-y-6 pointer-events-auto">
          <h1 className="written-text">
            Will you be my Valentine?
          </h1>

          {playfulText && (
            <p className="text-xl md:text-2xl text-rose-500 font-bold h-8">
              {playfulText}
            </p>
          )}
          {!playfulText && isMobile && noClickCount > 0 && (
            <p className="text-xl text-rose-500 font-bold h-8">
              Come on...
            </p>
          )}

          <div className="flex flex-col md:flex-row gap-4 items-center justify-center mt-8">
            <button
              ref={yesButtonRef}
              onClick={handleYesClick}
              style={{ transform: `scale(${yesScale})` }}
              className="scrapbook-button px-10 py-4 bg-red-400 hover:bg-red-500 text-white font-bold text-2xl rounded-lg shadow-lg hover:shadow-2xl transition-all border-4 border-red-600"
            >
              Yes
            </button>

            {isMobile ? (
              <button
                ref={noButtonRef}
                onClick={handleNoClick}
                className="scrapbook-button px-8 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-xl rounded-lg shadow-lg border-4 border-blue-600"
              >
                No
              </button>
            ) : (
              <button
                ref={noButtonRef}
                onClick={handleNoClick}
                style={{
                  transform: `translate(${noButtonPos.x}px, ${noButtonPos.y}px)`,
                }}
                className="scrapbook-button px-8 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-xl rounded-lg shadow-lg border-4 border-blue-600"
              >
                No
              </button>
            )}
          </div>

          {isMobile && noClickCount === 0 && (
            <p className="text-rose-400 text-sm font-semibold mt-4">
              Tap the buttons to respond!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

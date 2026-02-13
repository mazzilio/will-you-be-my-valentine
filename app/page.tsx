'use client'

import { useState, useEffect, useRef } from 'react'

interface ScrapbookImage {
  id: string
  src: string
  x: number
  y: number
  rotation: number
  scale: number
  color: string
}

interface Sticker {
  id: string
  src: string
  x: number
  y: number
  rotation: number
  scale: number
}

const initialImages: ScrapbookImage[] = [
  { id: '1', src: 'https://via.placeholder.com/280x280/FFB6C1/ffffff?text=Cute+Memory+1', x: 20, y: 30, rotation: -8, scale: 0.8, color: 'bg-rose-100' },
  { id: '2', src: 'https://via.placeholder.com/280x280/98FF98/ffffff?text=Cute+Memory+2', x: 200, y: 50, rotation: 5, scale: 0.7, color: 'bg-green-100' },
  { id: '3', src: 'https://via.placeholder.com/280x280/ADD8E6/ffffff?text=Cute+Memory+3', x: 100, y: 180, rotation: -12, scale: 0.75, color: 'bg-blue-100' },
  { id: '4', src: 'https://via.placeholder.com/280x280/FFDAB9/ffffff?text=Cute+Memory+4', x: 250, y: 150, rotation: 8, scale: 0.65, color: 'bg-amber-100' },
  { id: '5', src: 'https://via.placeholder.com/280x280/FFD1DC/ffffff?text=Cute+Memory+5', x: 80, y: 280, rotation: -5, scale: 0.8, color: 'bg-pink-100' },
]

const placeholderStickers = [
  { id: 's1', src: 'https://via.placeholder.com/100x100/FF69B4/ffffff?text=Sticker+1' },
  { id: 's2', src: 'https://via.placeholder.com/100x100/FFB6C1/ffffff?text=Sticker+2' },
  { id: 's3', src: 'https://via.placeholder.com/100x100/98FF98/ffffff?text=Sticker+3' },
  { id: 's4', src: 'https://via.placeholder.com/100x100/FFD700/ffffff?text=Sticker+4' },
  { id: 's5', src: 'https://via.placeholder.com/100x100/ADD8E6/ffffff?text=Sticker+5' },
  { id: 's6', src: 'https://via.placeholder.com/100x100/DDA0DD/ffffff?text=Sticker+6' },
]

const playfulTexts = ['are you sure?', '>:(', 'no u', 'come on... 💕', 'pretty please?']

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
    <div className="fixed inset-0 pointer-events-none">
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
  const [images, setImages] = useState<ScrapbookImage[]>(initialImages)
  const [stickers, setStickers] = useState<Sticker[]>([])
  const [draggedImageId, setDraggedImageId] = useState<string | null>(null)
  const [draggedStickerId, setDraggedStickerId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [noButtonX, setNoButtonX] = useState(0)
  const [noButtonY, setNoButtonY] = useState(0)
  const [yesScale, setYesScale] = useState(1)
  const [playfulText, setPlayfulText] = useState('')
  const [textIndex, setTextIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [noClickCount, setNoClickCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [lastHeartTime, setLastHeartTime] = useState(0)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const yesButtonRef = useRef<HTMLButtonElement>(null)
  const heartIdRef = useRef(0)
  const imagesContainerRef = useRef<HTMLDivElement>(null)
  const stickerCountRef = useRef(0)

  // Detect mobile
  useEffect(() => {
    const isMobileDevice = () => window.innerWidth < 768
    setIsMobile(isMobileDevice())
    const handleResize = () => setIsMobile(isMobileDevice())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Heart animation loop
  useEffect(() => {
    const animationInterval = setInterval(() => {
      setHearts((prevHearts) => {
        return prevHearts
          .map((heart) => ({
            ...heart,
            y: heart.y - heart.vy,
            x: heart.x + heart.vx,
            vy: heart.vy + 0.03,
            opacity: heart.opacity - 0.012,
            scale: heart.scale + 0.004,
          }))
          .filter((heart) => heart.opacity > 0)
      })
    }, 50)
    return () => clearInterval(animationInterval)
  }, [])

  const createHeart = (x: number, y: number) => {
    const newHeart: Heart = {
      id: heartIdRef.current++,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.8,
      vy: Math.random() * 0.8 + 0.3,
      opacity: 1,
      scale: 1,
    }
    setHearts((prev) => [...prev, newHeart])
  }

  // Handle image dragging
  const handleImageMouseDown = (e: React.MouseEvent, imageId: string) => {
    if (answered) return
    setDraggedImageId(imageId)
    const image = images.find(img => img.id === imageId)
    if (image && imagesContainerRef.current) {
      const container = imagesContainerRef.current.getBoundingClientRect()
      setDragOffset({
        x: e.clientX - container.left - image.x,
        y: e.clientY - container.top - image.y,
      })
    }
  }

  // Handle sticker dragging from panel
  const handleStickerMouseDown = (e: React.MouseEvent, stickerSrc: string) => {
    if (answered) return
    e.preventDefault()
    const stickerId = `placed-${stickerCountRef.current++}`
    const newSticker: Sticker = {
      id: stickerId,
      src: stickerSrc,
      x: Math.random() * 100,
      y: Math.random() * 100,
      rotation: Math.random() * 20 - 10,
      scale: 0.8,
    }
    setStickers([...stickers, newSticker])
    setDraggedStickerId(stickerId)
  }

  // Handle sticker dragging on paper
  const handleStickerMouseDown2 = (e: React.MouseEvent, stickerId: string) => {
    if (answered) return
    setDraggedStickerId(stickerId)
    const sticker = stickers.find(s => s.id === stickerId)
    if (sticker && imagesContainerRef.current) {
      const container = imagesContainerRef.current.getBoundingClientRect()
      setDragOffset({
        x: e.clientX - container.left - sticker.x,
        y: e.clientY - container.top - sticker.y,
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedImageId && imagesContainerRef.current && !answered) {
      const container = imagesContainerRef.current.getBoundingClientRect()
      setImages(images.map(img =>
        img.id === draggedImageId
          ? {
              ...img,
              x: Math.max(0, Math.min(e.clientX - container.left - dragOffset.x, container.width - 120)),
              y: Math.max(0, Math.min(e.clientY - container.top - dragOffset.y, container.height - 120)),
            }
          : img
      ))
    }

    if (draggedStickerId && imagesContainerRef.current && !answered) {
      const container = imagesContainerRef.current.getBoundingClientRect()
      setStickers(stickers.map(s =>
        s.id === draggedStickerId
          ? {
              ...s,
              x: Math.max(0, Math.min(e.clientX - container.left - dragOffset.x, container.width - 80)),
              y: Math.max(0, Math.min(e.clientY - container.top - dragOffset.y, container.height - 80)),
            }
          : s
      ))
    }
  }

  const handleMouseUp = () => {
    setDraggedImageId(null)
    setDraggedStickerId(null)
  }

  // Mouse move tracking for desktop (hearts and button interactions)
  useEffect(() => {
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastHeartTime > 30) {
        createHeart(e.clientX, e.clientY)
        setLastHeartTime(now)
      }

      // Make no button run away with boundary checking
      if (noButtonRef.current) {
        const buttonRect = noButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2

        const distance = Math.sqrt(
          (e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2
        )

        if (distance < 150) {
          let newX = 0
          let newY = 0
          let validPosition = false

          // Try to find a safe position
          for (let attempt = 0; attempt < 5; attempt++) {
            const angle = Math.atan2(buttonCenterY - e.clientY, buttonCenterX - e.clientX)
            const moveDistance = 100 + attempt * 50
            newX = Math.cos(angle) * moveDistance
            newY = Math.sin(angle) * moveDistance

            // Check if position is within safe bounds (with 50px margin)
            const futureX = buttonCenterX + newX
            const futureY = buttonCenterY + newY
            if (futureX > 50 && futureX < window.innerWidth - 50 && futureY > 50 && futureY < window.innerHeight - 50) {
              validPosition = true
              break
            }
          }

          // If still no valid position, teleport to random safe location
          if (!validPosition) {
            newX = (Math.random() - 0.5) * (window.innerWidth - 200)
            newY = (Math.random() - 0.5) * (window.innerHeight - 200)
          }

          setNoButtonX(newX)
          setNoButtonY(newY)
        }
      }

      // Yes button grows as mouse approaches
      if (containerRef.current) {
        const container = containerRef.current.getBoundingClientRect()
        const containerCenterX = container.left + container.width / 2
        const containerCenterY = container.top + container.height / 2

        const distanceFromCenter = Math.sqrt(
          (e.clientX - containerCenterX) ** 2 + (e.clientY - containerCenterY) ** 2
        )

        const maxDistance = 300
        const scale = Math.max(1, 2 - distanceFromCenter / maxDistance)
        setYesScale(scale)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [isMobile, lastHeartTime])

  const handleNoClick = () => {
    if (isMobile) {
      setNoClickCount((prev) => prev + 1)
      setYesScale(1.5 + noClickCount * 0.5)

      // Create hearts from yes button on mobile
      if (yesButtonRef.current) {
        const rect = yesButtonRef.current.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2

        for (let i = 0; i < 5; i++) {
          setTimeout(() => {
            createHeart(centerX, centerY)
          }, i * 50)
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

  if (answered) {
    return (
      <div
        className="min-h-screen bg-cover bg-center flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden"
        style={{
          backgroundImage: 'url(https://via.placeholder.com/1200x800/FFE4E1/ffffff?text=Success+Scrapbook)',
          backgroundAttachment: 'fixed',
        }}
      >
        <FloatingHearts hearts={hearts} />
        
        {/* Overlay for better text visibility */}
        <div className="absolute inset-0 bg-white/20 pointer-events-none" />
        
        <div className="relative z-10 text-center space-y-8 max-w-2xl">
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
            
            @keyframes celebrate {
              0%, 100% { transform: scale(1) rotate(0deg); }
              25% { transform: scale(1.1) rotate(-2deg); }
              50% { transform: scale(1.15) rotate(2deg); }
              75% { transform: scale(1.1) rotate(-2deg); }
            }
            
            .celebrate-text {
              font-family: 'Caveat', cursive;
              animation: celebrate 0.6s ease-in-out infinite;
              display: inline-block;
            }
          `}</style>

          <div className="space-y-6">
            <h1 className="celebrate-text text-6xl md:text-8xl font-bold text-red-600">
              Yes! 💕
            </h1>
            <p className="text-2xl md:text-3xl text-rose-600 font-semibold">
              You&apos;ve made me the happiest!
            </p>
            <p className="text-lg md:text-xl text-rose-700">
              Looking forward to spending Valentine&apos;s Day with you 💗
            </p>
          </div>

          {/* Decorative stickers around text */}
          <div className="relative h-40 mt-12">
            <div className="absolute -top-10 left-5 text-4xl">🌹</div>
            <div className="absolute -top-5 right-8 text-4xl">💐</div>
            <div className="absolute bottom-0 left-1/4 text-3xl">✨</div>
            <div className="absolute bottom-5 right-1/4 text-3xl">💖</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-rose-50 flex flex-col md:flex-row items-stretch justify-start gap-2 md:gap-4 p-2 md:p-4 relative overflow-hidden pb-48 md:pb-4"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <FloatingHearts hearts={hearts} />
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1); }
        }

        @keyframes typewriter {
          0% { 
            width: 0;
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          100% { 
            width: 100%;
            opacity: 1;
          }
        }

        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }

        .written-text {
          font-family: 'Caveat', cursive;
          font-size: 2.5rem;
          md:font-size: 3.5rem;
          font-weight: 700;
          color: #dc2626;
          position: relative;
          display: inline-block;
          white-space: nowrap;
          overflow: hidden;
          animation: typewriter 3s steps(30, end) forwards;
        }

        .written-text::after {
          content: '';
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background-color: #dc2626;
          animation: blink 1s step-end infinite;
          animation-delay: 3s;
        }

        .scrapbook-button {
          position: relative;
          transform-origin: center;
          font-family: 'Caveat', cursive;
          letter-spacing: 0.5px;
        }

        .scrapbook-button::before {
          content: '';
          position: absolute;
          inset: -2px;
          background: inherit;
          border: inherit;
          border-radius: inherit;
          opacity: 0.1;
          transform: rotate(1deg);
          z-index: -1;
        }
      `}</style>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-start w-full pt-2 md:pt-0 gap-4 md:gap-6">
        {/* Scrapbook Paper with Image Background */}
        <div
          ref={imagesContainerRef}
          className="relative w-full max-w-sm md:max-w-md lg:max-w-lg h-80 md:h-96 cursor-grab active:cursor-grabbing rounded-lg shadow-2xl overflow-hidden"
          style={{
            backgroundImage: 'url(https://via.placeholder.com/800x600/FFF8DC/ddd?text=Your+Scrapbook)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Polaroid Images */}
          {images.map((image) => (
            <div
              key={image.id}
              onMouseDown={(e) => handleImageMouseDown(e, image.id)}
              style={{
                transform: `translate(${image.x}px, ${image.y}px) rotate(${image.rotation}deg) scale(${image.scale})`,
                position: 'absolute',
                cursor: draggedImageId === image.id ? 'grabbing' : 'grab',
              }}
              className="select-none"
            >
              <div className="w-24 md:w-32 bg-white rounded-sm shadow-lg hover:shadow-xl transition-shadow" style={{ padding: '4px 4px 24px 4px' }}>
                <div className="w-full h-20 md:h-24 overflow-hidden">
                  <img
                    src={image.src}
                    alt={`Memory ${image.id}`}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                <div className="mt-1 px-1 text-center">
                  <p className="text-xs text-gray-300 font-semibold">Memory</p>
                </div>
              </div>
            </div>
          ))}

          {/* Stickers on Paper */}
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              onMouseDown={(e) => handleStickerMouseDown2(e, sticker.id)}
              style={{
                transform: `translate(${sticker.x}px, ${sticker.y}px) rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
                position: 'absolute',
                cursor: draggedStickerId === sticker.id ? 'grabbing' : 'grab',
              }}
              className="select-none rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <img
                src={sticker.src}
                alt="Sticker"
                className="w-14 h-14 md:w-16 md:h-16 object-cover rounded-lg"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Question and Buttons Section */}
        <div ref={containerRef} className="flex flex-col items-center justify-center gap-4 md:gap-6 w-full max-w-sm md:max-w-md">
          <h1 className="written-text animate-float text-center text-2xl md:text-4xl">
            Will you be my Valentine?
          </h1>

          {/* Playful Text */}
          {playfulText && (
            <p className="text-base md:text-lg text-rose-500 font-semibold animate-heartbeat h-6">
              {playfulText}
            </p>
          )}
          {!playfulText && isMobile && noClickCount > 0 && (
            <p className="text-base md:text-lg text-rose-500 font-semibold h-6">
              Come on, you know you want to... 💕
            </p>
          )}

          {/* Buttons */}
          <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-center justify-center w-full">
            <button
              ref={yesButtonRef}
              onClick={handleYesClick}
              style={{ transform: `scale(${yesScale})` }}
              className="scrapbook-button px-6 md:px-8 py-2 md:py-3 bg-red-400 hover:bg-red-500 text-white font-bold text-base md:text-lg rounded-lg shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer hover:scale-105 z-10 border-3 border-red-600"
            >
              Yes 💕
            </button>

            {isMobile ? (
              <button
                ref={noButtonRef}
                onClick={handleNoClick}
                className="scrapbook-button px-4 md:px-6 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-base md:text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-600"
              >
                No
              </button>
            ) : (
              <button
                ref={noButtonRef}
                onClick={handleNoClick}
                style={{
                  transform: `translate(${noButtonX}px, ${noButtonY}px)`,
                }}
                className="scrapbook-button fixed px-4 md:px-6 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-base md:text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-600"
              >
                No
              </button>
            )}
          </div>

          {isMobile && noClickCount === 0 && (
            <p className="text-center text-rose-400 text-xs md:text-sm font-semibold">
              Tap the buttons to respond! 💕
            </p>
          )}
        </div>
      </div>

      {/* Desktop Sticker Panel */}
      <div className="hidden md:flex flex-col gap-3 p-4 bg-white/90 backdrop-blur rounded-lg shadow-lg min-w-[110px] h-fit max-h-96 overflow-y-auto sticky top-4">
        <p className="text-xs font-bold text-gray-700 text-center">Stickers</p>
        <div className="border-t border-gray-300 pt-2" />
        {placeholderStickers.map((stickerOption) => (
          <div
            key={stickerOption.id}
            onMouseDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
            className="cursor-grab hover:scale-110 transition-transform active:cursor-grabbing"
            title="Drag to paper"
          >
            <img
              src={stickerOption.src}
              alt="Sticker option"
              className="w-full h-20 object-cover rounded-lg border-2 border-pink-300 hover:border-pink-500"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Mobile Sticker Drawer */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur rounded-t-2xl shadow-2xl p-3 border-t-4 border-pink-400 max-h-40 overflow-y-auto z-50">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <p className="text-xs font-bold text-gray-700 whitespace-nowrap flex items-center">Tap sticker →</p>
            {placeholderStickers.map((stickerOption) => (
              <div
                key={stickerOption.id}
                onMouseDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
                className="cursor-grab hover:scale-110 transition-transform active:cursor-grabbing flex-shrink-0"
              >
                <img
                  src={stickerOption.src}
                  alt="Sticker"
                  className="w-16 h-16 object-cover rounded-lg border-2 border-pink-300 hover:border-pink-500"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

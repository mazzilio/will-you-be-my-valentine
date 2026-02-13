'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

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

interface Heart {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  opacity: number
  scale: number
}

const placeholderStickers = [
  { id: 's1', src: 'https://via.placeholder.com/100x100/FF69B4/ffffff?text=Heart' },
  { id: 's2', src: 'https://via.placeholder.com/100x100/FFB6C1/ffffff?text=Star' },
  { id: 's3', src: 'https://via.placeholder.com/100x100/98FF98/ffffff?text=Flower' },
  { id: 's4', src: 'https://via.placeholder.com/100x100/FFD700/ffffff?text=Sun' },
  { id: 's5', src: 'https://via.placeholder.com/100x100/ADD8E6/ffffff?text=Cloud' },
  { id: 's6', src: 'https://via.placeholder.com/100x100/DDA0DD/ffffff?text=Love' },
]

const playfulTexts = ['are you sure?', '>:(', 'no u', 'come on...', 'pretty please?']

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

export default function ValentinePage() {
  const router = useRouter()
  const [images, setImages] = useState<ScrapbookImage[]>([])
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([])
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
  const yesButtonRef = useRef<HTMLButtonElement>(null)
  const heartIdRef = useRef(0)
  const imagesContainerRef = useRef<HTMLDivElement>(null)
  const stickerCountRef = useRef(0)

  // Load images from localStorage
  useEffect(() => {
    const savedImages = localStorage.getItem('valentineImages')
    if (savedImages) {
      try {
        const parsed = JSON.parse(savedImages)
        const scrapbookImages: ScrapbookImage[] = parsed.map((src: string, index: number) => ({
          id: `img-${index}`,
          src,
          x: 40 + (index % 3) * 200,
          y: 50 + Math.floor(index / 3) * 220,
          rotation: (Math.random() - 0.5) * 20,
          scale: 0.7 + Math.random() * 0.2,
        }))
        setImages(scrapbookImages)
      } catch (e) {
        console.error('Failed to load images', e)
      }
    }
  }, [])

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
      x: Math.random() * 200,
      y: Math.random() * 200,
      rotation: Math.random() * 20 - 10,
      scale: 0.8,
    }
    setStickers([...stickers, newSticker])
    setDraggedStickerId(stickerId)
  }

  // Handle already placed sticker dragging
  const handlePlacedStickerMouseDown = (e: React.MouseEvent, stickerId: string) => {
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

  // Mouse move tracking for desktop
  useEffect(() => {
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastHeartTime > 30) {
        createHeart(e.clientX, e.clientY)
        setLastHeartTime(now)
      }

      // Make no button move smoothly away from cursor
      if (noButtonRef.current) {
        const buttonRect = noButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2

        const distance = Math.sqrt(
          (e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2
        )

        if (distance < 120) {
          // Calculate direction away from cursor
          const angle = Math.atan2(buttonCenterY - e.clientY, buttonCenterX - e.clientX)
          
          // Smooth movement: move gradually based on how close cursor is
          const moveSpeed = 0.3
          const pushDistance = (120 - distance) * moveSpeed
          
          const moveX = Math.cos(angle) * pushDistance
          const moveY = Math.sin(angle) * pushDistance

          // Calculate new position with boundary constraints
          const newX = noButtonX + moveX
          const newY = noButtonY + moveY
          
          // Get button dimensions for boundary checking
          const buttonWidth = buttonRect.width
          const buttonHeight = buttonRect.height
          const margin = 20 // Keep button 20px away from edges
          
          // Constrain to viewport bounds
          const maxX = window.innerWidth - buttonCenterX - buttonWidth / 2 - margin
          const minX = -buttonCenterX + buttonWidth / 2 + margin
          const maxY = window.innerHeight - buttonCenterY - buttonHeight / 2 - margin
          const minY = -buttonCenterY + buttonHeight / 2 + margin
          
          const constrainedX = Math.max(minX, Math.min(maxX, newX))
          const constrainedY = Math.max(minY, Math.min(maxY, newY))

          setNoButtonX(constrainedX)
          setNoButtonY(constrainedY)
        }
      }

      // Yes button grows as mouse approaches
      if (yesButtonRef.current) {
        const buttonRect = yesButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2

        const distanceFromButton = Math.sqrt(
          (e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2
        )

        const maxDistance = 300
        const scale = Math.max(1, 2 - distanceFromButton / maxDistance)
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
      router.push('/no')
    }
  }

  const handleYesClick = () => {
    router.push('/woohoo')
  }

  if (answered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-200 via-rose-100 to-pink-300 flex items-center justify-center p-4">
        <FloatingHearts hearts={hearts} />
        <div className="text-center space-y-8 max-w-2xl relative z-10">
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
            }
          `}</style>

          <div className="space-y-6">
            <h1 className="celebrate-text text-6xl md:text-8xl font-bold text-red-600">
              Yes!
            </h1>
            <p className="text-2xl md:text-3xl text-rose-600 font-semibold">
              You&apos;ve made me the happiest!
            </p>
            <p className="text-lg md:text-xl text-rose-700">
              Looking forward to spending Valentine&apos;s Day with you
            </p>
          </div>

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
      className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-rose-50 flex flex-col md:flex-row relative overflow-hidden"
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
          font-size: 3rem;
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
          font-family: 'Caveat', cursive;
          letter-spacing: 0.5px;
        }

        @media (max-width: 768px) {
          .written-text {
            font-size: 2rem;
          }
        }
      `}</style>

      {/* Decorative elements */}
      <div className="absolute top-10 left-8 opacity-20 text-green-400 text-6xl pointer-events-none">✿</div>
      <div className="absolute bottom-20 right-12 opacity-20 text-red-300 text-5xl pointer-events-none">🍓</div>
      <div className="absolute top-1/3 right-10 opacity-15 text-green-300 text-4xl pointer-events-none">🌿</div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-screen p-4 gap-6 relative z-10">
        {/* Scrapbook Paper */}
        <div
          ref={imagesContainerRef}
          className="relative w-full max-w-3xl aspect-[4/3] cursor-grab active:cursor-grabbing rounded-lg shadow-2xl overflow-hidden bg-amber-50"
          style={{ 
            backgroundImage: `linear-gradient(#d4a574 1px, transparent 1px), linear-gradient(90deg, #d4a574 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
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
              <div className="w-32 md:w-40 bg-white rounded-sm shadow-lg hover:shadow-xl transition-shadow" style={{ padding: '6px 6px 32px 6px' }}>
                <div className="w-full h-24 md:h-32 overflow-hidden">
                  <img
                    src={image.src}
                    alt={`Memory ${image.id}`}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                <div className="mt-2 px-2 text-center">
                  <p className="text-xs text-gray-400 font-semibold">Memory</p>
                </div>
              </div>
            </div>
          ))}

          {/* Placed Stickers */}
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              onMouseDown={(e) => handlePlacedStickerMouseDown(e, sticker.id)}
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
                className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-lg"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Question and Buttons */}
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
          <h1 className="written-text animate-float text-center">
            Will you be my Valentine?
          </h1>

          {playfulText && (
            <p className="text-lg md:text-xl text-rose-500 font-semibold animate-heartbeat h-6">
              {playfulText}
            </p>
          )}
          {!playfulText && isMobile && noClickCount > 0 && (
            <p className="text-lg md:text-xl text-rose-500 font-semibold h-6">
              Come on, you know you want to...
            </p>
          )}

          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center justify-center w-full">
            <div
              ref={yesButtonRef as any}
              onClick={handleYesClick}
              style={{ transform: `scale(${yesScale})` }}
              className="cursor-pointer hover:scale-110 transition-all duration-200 z-10"
            >
              <img
                src="https://via.placeholder.com/200x200/FF69B4/ffffff?text=YES+%F0%9F%92%95"
                alt="Yes"
                className="w-32 md:w-40 h-32 md:h-40 object-cover rounded-full shadow-2xl border-4 border-white transform hover:rotate-3"
                draggable={false}
              />
            </div>

            {isMobile ? (
              <div
                ref={noButtonRef as any}
                onClick={handleNoClick}
                className="cursor-pointer hover:scale-110 transition-all duration-150"
              >
                <img
                  src="https://via.placeholder.com/200x200/87CEEB/ffffff?text=NO+%F0%9F%98%9E"
                  alt="No"
                  className="w-24 md:w-32 h-24 md:h-32 object-cover rounded-full shadow-lg border-4 border-white"
                  draggable={false}
                />
              </div>
            ) : (
              <div
                ref={noButtonRef as any}
                onClick={handleNoClick}
                style={{
                  position: 'relative',
                  transform: `translate(${noButtonX}px, ${noButtonY}px)`,
                }}
                className="cursor-pointer hover:scale-110 transition-all duration-150"
              >
                <img
                  src="https://via.placeholder.com/200x200/87CEEB/ffffff?text=NO+%F0%9F%98%9E"
                  alt="No"
                  className="w-24 md:w-32 h-24 md:h-32 object-cover rounded-full shadow-lg border-4 border-white transform hover:-rotate-3"
                  draggable={false}
                />
              </div>
            )}
          </div>

          {isMobile && noClickCount === 0 && (
            <p className="text-center text-rose-400 text-sm font-semibold">
              Tap the buttons to respond!
            </p>
          )}
        </div>
      </div>

      {/* Desktop Sticker Panel - Scrapbook Style */}
      <div className="hidden md:flex flex-col gap-3 p-4 bg-amber-50 rounded-lg shadow-2xl min-w-[140px] max-h-[500px] overflow-y-auto absolute right-4 top-1/2 -translate-y-1/2 z-20 border-4 border-white" style={{ fontFamily: 'Caveat, cursive', backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)' }}>
        <p className="text-lg font-bold text-rose-600 text-center transform -rotate-1">Stickers!</p>
        <div className="border-t-2 border-dashed border-rose-300 pt-2" />
        {placeholderStickers.map((stickerOption, index) => (
          <div
            key={stickerOption.id}
            onMouseDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
            className="cursor-grab hover:scale-110 transition-transform active:cursor-grabbing relative"
            style={{ transform: `rotate(${(index % 2 === 0 ? -2 : 2)}deg)` }}
            title="Drag to paper"
          >
            <img
              src={stickerOption.src}
              alt="Sticker"
              className="w-full h-20 object-cover rounded-sm shadow-md border-2 border-white"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Mobile Sticker Drawer - Scrapbook Style */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 bg-amber-50 backdrop-blur rounded-t-3xl shadow-2xl p-3 border-t-4 border-white max-h-40 overflow-y-auto z-20" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)' }}>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <p className="text-sm font-bold text-rose-600 whitespace-nowrap flex items-center" style={{ fontFamily: 'Caveat, cursive' }}>Tap sticker!</p>
            {placeholderStickers.map((stickerOption, index) => (
              <div
                key={stickerOption.id}
                onMouseDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
                className="cursor-grab hover:scale-110 transition-transform active:cursor-grabbing flex-shrink-0"
                style={{ transform: `rotate(${(index % 2 === 0 ? -3 : 3)}deg)` }}
              >
                <img
                  src={stickerOption.src}
                  alt="Sticker"
                  className="w-16 h-16 object-cover rounded-sm border-2 border-white shadow-md"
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

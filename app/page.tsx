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

const initialImages: ScrapbookImage[] = [
  { id: '1', src: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=300&h=300&fit=crop', x: 20, y: 30, rotation: -8, scale: 0.8, color: 'bg-rose-100' },
  { id: '2', src: 'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?w=300&h=300&fit=crop', x: 200, y: 50, rotation: 5, scale: 0.7, color: 'bg-green-100' },
  { id: '3', src: 'https://images.unsplash.com/photo-1518764222651-44a8bd0df309?w=300&h=300&fit=crop', x: 100, y: 180, rotation: -12, scale: 0.75, color: 'bg-blue-100' },
  { id: '4', src: 'https://images.unsplash.com/photo-1523889052226-36bda360fada?w=300&h=300&fit=crop', x: 250, y: 150, rotation: 8, scale: 0.65, color: 'bg-amber-100' },
  { id: '5', src: 'https://images.unsplash.com/photo-1508748593623-7fc7a38a0c45?w=300&h=300&fit=crop', x: 80, y: 280, rotation: -5, scale: 0.8, color: 'bg-pink-100' },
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
          className="text-pink-500"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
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
  const [draggedImageId, setDraggedImageId] = useState<string | null>(null)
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

  // Detect mobile
  useEffect(() => {
    const isMobileDevice = () => window.innerWidth < 768
    setIsMobile(isMobileDevice())
    const handleResize = () => setIsMobile(isMobileDevice())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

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
  }

  const handleMouseUp = () => {
    setDraggedImageId(null)
  }

  // Heart animation loop
  useEffect(() => {
    const animationInterval = setInterval(() => {
      setHearts((prevHearts) => {
        return prevHearts
          .map((heart) => ({
            ...heart,
            y: heart.y - heart.vy,
            x: heart.x + heart.vx,
            vy: heart.vy + 0.1,
            opacity: heart.opacity - 0.02,
            scale: heart.scale + 0.01,
          }))
          .filter((heart) => heart.opacity > 0)
      })
    }, 30)
    return () => clearInterval(animationInterval)
  }, [])

  const createHeart = (x: number, y: number) => {
    const newHeart: Heart = {
      id: heartIdRef.current++,
      x,
      y,
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 2 + 1,
      opacity: 1,
      scale: 1,
    }
    setHearts((prev) => [...prev, newHeart])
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

      // Make no button run away
      if (noButtonRef.current) {
        const buttonRect = noButtonRef.current.getBoundingClientRect()
        const buttonCenterX = buttonRect.left + buttonRect.width / 2
        const buttonCenterY = buttonRect.top + buttonRect.height / 2

        const distance = Math.sqrt(
          (e.clientX - buttonCenterX) ** 2 + (e.clientY - buttonCenterY) ** 2
        )

        if (distance < 150) {
          const angle = Math.atan2(buttonCenterY - e.clientY, buttonCenterX - e.clientX)
          const moveDistance = 100
          const newX = Math.cos(angle) * moveDistance
          const newY = Math.sin(angle) * moveDistance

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
      <div className="min-h-screen bg-gradient-to-br from-pink-200 via-rose-100 to-pink-300 flex items-center justify-center p-4">
        <div className="text-center space-y-8 max-w-2xl">
          <div className="relative h-64 md:h-80 w-full">
            <img
              src="https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=600&h=600&fit=crop"
              alt="Happy Valentine"
              className="w-full h-full object-cover rounded-3xl shadow-2xl"
            />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold text-rose-600 animate-pulse">
              Yes! 💕
            </h1>
            <p className="text-2xl md:text-3xl text-rose-500 font-semibold">
              You&apos;ve made me the happiest! 🥰
            </p>
            <p className="text-lg text-rose-700">
              Looking forward to spending Valentine&apos;s Day with you 💗
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-rose-50 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <FloatingHearts hearts={hearts} />
      
      {/* Decorative scrapbook elements */}
      <div className="absolute top-10 left-8 opacity-20 text-green-400 text-6xl">✿</div>
      <div className="absolute bottom-20 right-12 opacity-20 text-red-300 text-5xl">🍓</div>
      <div className="absolute top-1/3 right-10 opacity-15 text-green-300 text-4xl">🌿</div>
      
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1); }
        }

        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg) translateY(0px); }
          25% { transform: rotate(1deg) translateY(-2px); }
          50% { transform: rotate(-1deg) translateY(-4px); }
          75% { transform: rotate(0.5deg) translateY(-2px); }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }

        .animate-wiggle {
          animation: wiggle 2s ease-in-out infinite;
        }

        .scrapbook-image {
          filter: drop-shadow(2px 4px 6px rgba(0, 0, 0, 0.1));
          border: 3px solid white;
          background: white;
        }
      `}</style>

      <div
        ref={containerRef}
        className="flex flex-col items-center justify-center gap-8 md:gap-12 max-w-2xl w-full"
      >
        {/* Scrapbook Image Grid - Draggable */}
        <div
          ref={imagesContainerRef}
          className="relative w-full max-w-4xl h-96 md:h-[32rem] mb-12 bg-gradient-to-br from-green-100 to-amber-100 rounded-2xl p-6 border-4 border-dashed border-green-300 cursor-grab active:cursor-grabbing"
        >
          {images.map((image) => (
            <div
              key={image.id}
              onMouseDown={(e) => handleImageMouseDown(e, image.id)}
              style={{
                transform: `translate(${image.x}px, ${image.y}px) rotate(${image.rotation}deg) scale(${image.scale})`,
                position: 'absolute',
                cursor: draggedImageId === image.id ? 'grabbing' : 'grab',
              }}
              className={`scrapbook-image h-40 md:h-48 w-40 md:w-48 overflow-hidden rounded-xl ${image.color} border-4 border-white shadow-lg hover:shadow-xl transition-shadow select-none`}
            >
              <img
                src={image.src}
                alt={`Memory ${image.id}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          ))}

          {/* Masking tape decorations */}
          <div className="absolute top-2 left-10 w-20 h-4 bg-yellow-200 opacity-40 transform -rotate-12 pointer-events-none" />
          <div className="absolute top-16 right-8 w-24 h-4 bg-pink-200 opacity-40 transform rotate-6 pointer-events-none" />
          <div className="absolute bottom-4 left-1/3 w-20 h-4 bg-blue-200 opacity-40 transform -rotate-3 pointer-events-none" />
        </div>

        {/* Main Question - Below Images */}
        <div className="text-center space-y-4 md:space-y-6 w-full max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold text-red-600 animate-float" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.08)' }}>
            Will you be my Valentine?
          </h1>

          {/* Playful Text */}
          {playfulText && (
            <p className="text-lg md:text-xl text-rose-500 font-semibold animate-heartbeat h-6">
              {playfulText}
            </p>
          )}
          {!playfulText && isMobile && noClickCount > 0 && (
            <p className="text-lg md:text-xl text-rose-500 font-semibold h-6">
              Come on, you know you want to... 💕
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center justify-center w-full">
          {/* Yes Button */}
          <button
            ref={yesButtonRef}
            onClick={handleYesClick}
            style={{ transform: `scale(${yesScale})` }}
            className="px-8 md:px-12 py-3 md:py-4 bg-gradient-to-r from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white font-bold text-lg md:text-2xl rounded-full shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer hover:scale-105 z-10 border-3 border-red-500"
          >
            Yes 💕
          </button>

          {/* No Button - Desktop Only Absolute, Mobile Static */}
          {isMobile ? (
            <button
              ref={noButtonRef}
              onClick={handleNoClick}
              className="px-6 md:px-10 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-lg md:text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-500"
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
              className="fixed px-6 md:px-10 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-lg md:text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-500"
            >
              No
            </button>
          )}
        </div>

        {/* Mobile Instructions */}
        {isMobile && noClickCount === 0 && (
          <p className="text-center text-rose-400 text-sm md:text-base mt-8 font-semibold">
            Tap the buttons to respond! 💕
          </p>
        )}
      </div>
    </div>
  )
}

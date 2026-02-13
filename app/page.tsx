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
  { id: '1', src: 'https://via.placeholder.com/280x280/FFB6C1/ffffff?text=Cute+Memory+1', x: 20, y: 30, rotation: -8, scale: 0.8, color: 'bg-rose-100' },
  { id: '2', src: 'https://via.placeholder.com/280x280/98FF98/ffffff?text=Cute+Memory+2', x: 200, y: 50, rotation: 5, scale: 0.7, color: 'bg-green-100' },
  { id: '3', src: 'https://via.placeholder.com/280x280/ADD8E6/ffffff?text=Cute+Memory+3', x: 100, y: 180, rotation: -12, scale: 0.75, color: 'bg-blue-100' },
  { id: '4', src: 'https://via.placeholder.com/280x280/FFDAB9/ffffff?text=Cute+Memory+4', x: 250, y: 150, rotation: 8, scale: 0.65, color: 'bg-amber-100' },
  { id: '5', src: 'https://via.placeholder.com/280x280/FFD1DC/ffffff?text=Cute+Memory+5', x: 80, y: 280, rotation: -5, scale: 0.8, color: 'bg-pink-100' },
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
          font-size: 3.5rem;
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

      <div
        ref={containerRef}
        className="flex flex-col items-center justify-center gap-8 md:gap-12 max-w-2xl w-full"
      >
        {/* Scrapbook Image Grid - Draggable */}
        <div
          ref={imagesContainerRef}
          className="relative w-full max-w-4xl h-96 md:h-[32rem] mb-12 bg-amber-50 rounded-lg p-8 cursor-grab active:cursor-grabbing shadow-2xl"
          style={{ boxShadow: '0 10px 30px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)' }}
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
              className="select-none"
            >
              {/* Polaroid Frame */}
              <div className="w-40 md:w-48 bg-white rounded-sm shadow-lg hover:shadow-xl transition-shadow" style={{ padding: '8px 8px 40px 8px' }}>
                <div className="w-full h-32 md:h-40 overflow-hidden">
                  <img
                    src={image.src}
                    alt={`Memory ${image.id}`}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                {/* Polaroid label area */}
                <div className="mt-3 px-2 text-center">
                  <p className="text-xs text-gray-400 font-semibold">Memory {image.id}</p>
                </div>
              </div>
            </div>
          ))}


        </div>

        {/* Main Question - Below Images */}
        <div className="text-center space-y-4 md:space-y-6 w-full max-w-2xl">
          <h1 className="written-text animate-float">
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
            className="scrapbook-button px-8 md:px-12 py-3 md:py-4 bg-red-400 hover:bg-red-500 text-white font-bold text-lg md:text-2xl rounded-lg shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer hover:scale-105 z-10 border-3 border-red-600"
          >
            Yes 💕
          </button>

          {/* No Button - Desktop Only Absolute, Mobile Static */}
          {isMobile ? (
            <button
              ref={noButtonRef}
              onClick={handleNoClick}
              className="scrapbook-button px-6 md:px-10 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-lg md:text-xl rounded-lg shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-600"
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
              className="scrapbook-button fixed px-6 md:px-10 py-2 md:py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-lg md:text-xl rounded-lg shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border-3 border-blue-600"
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

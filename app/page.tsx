'use client'

import { useState, useEffect, useRef } from 'react'

const valentineImages = [
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=500&h=500&fit=crop',
  'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?w=500&h=500&fit=crop',
  'https://images.unsplash.com/photo-1518764222651-44a8bd0df309?w=500&h=500&fit=crop',
  'https://images.unsplash.com/photo-1523889052226-36bda360fada?w=500&h=500&fit=crop',
  'https://images.unsplash.com/photo-1508748593623-7fc7a38a0c45?w=500&h=500&fit=crop',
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
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [mouseX, setMouseX] = useState(0)
  const [mouseY, setMouseY] = useState(0)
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

  // Image rotation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % valentineImages.length)
    }, 3000)
    return () => clearInterval(interval)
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

  // Mouse move tracking for desktop
  useEffect(() => {
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      setMouseX(e.clientX)
      setMouseY(e.clientY)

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
  }, [isMobile])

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
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-pink-900 to-rose-800 flex flex-col items-center justify-center p-4 md:p-8">
      <FloatingHearts hearts={hearts} />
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
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }

        .glow-text {
          text-shadow: 0 0 20px rgba(236, 72, 153, 0.5);
        }
      `}</style>

      <div
        ref={containerRef}
        className="flex flex-col items-center justify-center gap-8 md:gap-12 max-w-2xl w-full"
      >
        {/* Rotating Images */}
        <div className="relative h-64 md:h-80 w-64 md:w-80">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-rose-400 rounded-3xl blur-2xl opacity-50 animate-pulse" />
          <div className="relative h-full w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-pink-300">
            <img
              src={valentineImages[currentImageIndex]}
              alt="Valentine"
              className="w-full h-full object-cover transition-opacity duration-500"
            />
          </div>
        </div>

        {/* Main Question */}
        <div className="text-center space-y-6 md:space-y-8">
          <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-300 to-pink-300 glow-text animate-float">
            Will you be my Valentine?
          </h1>

          {/* Playful Text */}
          {playfulText && (
            <p className="text-xl md:text-2xl text-pink-200 font-semibold animate-heartbeat h-8">
              {playfulText}
            </p>
          )}
          {!playfulText && isMobile && noClickCount > 0 && (
            <p className="text-xl md:text-2xl text-pink-200 font-semibold h-8">
              Come on, you know you want to... 💕
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center justify-center w-full relative h-32 md:h-24">
          {/* Yes Button */}
          <button
            ref={yesButtonRef}
            onClick={handleYesClick}
            style={{ transform: `scale(${yesScale})` }}
            className="px-8 md:px-12 py-3 md:py-4 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-lg md:text-2xl rounded-full shadow-lg hover:shadow-2xl transition-all duration-200 cursor-pointer transform hover:scale-105 z-10"
          >
            Yes 💕
          </button>

          {/* No Button */}
          <button
            ref={noButtonRef}
            onClick={handleNoClick}
            style={{
              transform: `translate(${noButtonX}px, ${noButtonY}px)`,
            }}
            className="px-6 md:px-10 py-2 md:py-3 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white font-bold text-lg md:text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer absolute md:static"
          >
            No
          </button>
        </div>

        {/* Mobile Instructions */}
        {isMobile && noClickCount === 0 && (
          <p className="text-center text-pink-200 text-sm md:text-base mt-8">
            Tap the buttons to respond! 💕
          </p>
        )}
      </div>
    </div>
  )
}

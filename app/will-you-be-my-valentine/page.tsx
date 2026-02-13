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
  accessory?: {
    src: string
    isFalling?: boolean
    isAppearing?: boolean
  }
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
  { id: 's1', src: '/stickers/star.png' },
  { id: 's2', src: '/stickers/strawberry.png' },
  { id: 's3', src: '/stickers/note.png' },
  { id: 's4', src: '/stickers/flower.png' },
  { id: 's5', src: '/stickers/apple.png' },
  { id: 's6', src: '/stickers/ticket.png' },
  { id: 's7', src: '/stickers/cats.png' },
  { id: 's8', src: '/stickers/cherry.png' },
  { id: 's9', src: '/stickers/flower1.png' },
  { id: 's10', src: '/stickers/miffy.png' },
  { id: 's11', src: '/stickers/star1.png' },
  { id: 's12', src: '/stickers/twig.png' },
]

const accessories = [
  '/pins/clip1.png',
  '/pins/clip.png',
  '/pins/clip2.png',
  '/pins/clip3.png',
  '/pins/clip4.png',
  '/pins/pin1.png',
  '/pins/pin2.png',
  '/pins/bow.png',
  '/pins/bow1.png',
]

const getRandomAccessory = () => {
  return accessories[Math.floor(Math.random() * accessories.length)]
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
  const [showAlert, setShowAlert] = useState(false)
  const [imagesMoved, setImagesMoved] = useState(0)
  const [stickersAdded, setStickersAdded] = useState(0)
  const [alertPosition, setAlertPosition] = useState({ x: 0, y: 0 })
  const [isDraggingAlert, setIsDraggingAlert] = useState(false)
  const [alertDragOffset, setAlertDragOffset] = useState({ x: 0, y: 0 })
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const yesButtonRef = useRef<HTMLButtonElement>(null)
  const heartIdRef = useRef(0)
  const imagesContainerRef = useRef<HTMLDivElement>(null)
  const positionsAdjustedRef = useRef(false)
  const stickerCountRef = useRef(0)
  const alertRef = useRef<HTMLDivElement>(null)

  // Load images from localStorage
  useEffect(() => {
    let savedImages = localStorage.getItem('valentineImages')
    if (!savedImages) {
      savedImages = localStorage.getItem('valentineDefaults')
    }
    if (savedImages) {
      try {
        const parsed = JSON.parse(savedImages)
        const scrapbookImages: ScrapbookImage[] = parsed.map((src: string, index: number) => ({
          id: `img-${index}`,
          src,
          x: 40 + (index % 3) * 200,
          y: 50 + Math.floor(index / 3) * 220,
          rotation: 0,
          scale: 0.8,
          accessory: undefined,
        }))
        
        setImages(scrapbookImages)
        
        // Initialize random values and accessories after mount (client-side only)
        setTimeout(() => {
          setImages(prevImages => prevImages.map(img => ({
            ...img,
            rotation: (Math.random() - 0.5) * 20,
            scale: 0.7 + Math.random() * 0.2,
            accessory: {
              src: getRandomAccessory(),
              isFalling: false,
              isAppearing: true,
            },
          })))
        }, 100)
      } catch (e) {
        console.error('Failed to load images', e)
      }
    }
  }, [])

  // Center initial polaroid positions inside the interactive board (run once)
  useEffect(() => {
    if (images.length === 0) return
    if (positionsAdjustedRef.current) return

      const adjust = () => {
      const container = imagesContainerRef.current
      if (!container) {
        requestAnimationFrame(adjust)
        return
      }

      const rect = container.getBoundingClientRect()
      const cols = Math.min(3, images.length)
      // Mobile polaroids are much smaller so more can fit (approx 6 across)
      const polaroidW = window.innerWidth < 768 ? 56 : 160
      const polaroidH = window.innerWidth < 768 ? 72 : 220
      const gapX = polaroidW + 24
      const startX = rect.width / 2 - ((cols - 1) / 2) * gapX - polaroidW / 2
      const startY = rect.height * 0.18

      const newImages = images.map((img, index) => {
        const col = index % 3
        const row = Math.floor(index / 3)
        return {
          ...img,
          x: Math.max(8, startX + col * gapX),
          y: Math.max(8, startY + row * (polaroidH + 20)),
        }
      })

      positionsAdjustedRef.current = true
      setImages(newImages)
    }

    adjust()
  }, [images.length, isMobile])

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

  // Handle image dragging (supports pointer events)
  const handleImageMouseDown = (e: any, imageId: string) => {
    if (answered) return
    setDraggedImageId(imageId)
    
    // Trigger accessory fall animation
    setImages(images.map(img =>
      img.id === imageId && img.accessory
        ? { ...img, accessory: { ...img.accessory, isFalling: true, isAppearing: false } }
        : img
    ))
    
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
  const handlePlacedStickerMouseDown = (e: any, stickerId: string) => {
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

  // Handle alert dragging
  const handleAlertMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    setIsDraggingAlert(true)
    if (alertRef.current) {
      const rect = alertRef.current.getBoundingClientRect()
      setAlertDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingAlert && imagesContainerRef.current) {
      const container = imagesContainerRef.current.getBoundingClientRect()
      setAlertPosition({
        x: e.clientX - container.left - alertDragOffset.x,
        y: e.clientY - container.top - alertDragOffset.y,
      })
    }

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
    // Add new accessory when drag ends
    if (draggedImageId) {
      setImagesMoved(prev => prev + 1)
      setTimeout(() => {
        setImages(prevImages => prevImages.map(img =>
          img.id === draggedImageId
            ? { ...img, accessory: { src: getRandomAccessory(), isFalling: false, isAppearing: true } }
            : img
        ))
      }, 300)
    }
    
    setDraggedImageId(null)
    setDraggedStickerId(null)
    setIsDraggingAlert(false)
  }
  
  // Show alert after user has moved 3 images or added 3 stickers
  useEffect(() => {
    const totalInteractions = imagesMoved + stickersAdded
    if (totalInteractions >= 3 && !showAlert && !answered) {
      setTimeout(() => {
        setShowAlert(true)
      }, 500)
    }
  }, [imagesMoved, stickersAdded, showAlert, answered])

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

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-rose-50 flex flex-col md:flex-row relative overflow-hidden"
      onMouseMove={handleMouseMove}
      onPointerMove={handleMouseMove as any}
      onMouseUp={handleMouseUp}
      onPointerUp={handleMouseUp as any}
      onMouseLeave={handleMouseUp}
      onPointerLeave={handleMouseUp as any}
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
        
        @keyframes accessoryFall {
          0% {
            transform: translate(-50%, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 200px) rotate(180deg);
            opacity: 0;
          }
        }
        
        @keyframes accessoryAppear {
          0% {
            transform: translate(-50%, -20px) scale(0);
            opacity: 0;
          }
          50% {
            transform: translate(-50%, -5px) scale(1.2);
          }
          100% {
            transform: translate(-50%, 0) scale(1);
            opacity: 1;
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }
        
        .accessory-fall {
          animation: accessoryFall 0.6s ease-in forwards;
        }
        
        .accessory-appear {
          animation: accessoryAppear 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        }
        
        @keyframes scaleIn {
          0% {
            transform: scale(0.7);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        .animate-scale-in {
          animation: scaleIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        }
        
        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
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

      {/* Decorative sticker elements - scattered across entire page */}
      <img 
        src="/stickers/flower.png" 
        alt="" 
        className="absolute max-w-[70px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ top: '5%', left: '3%', '--rotate-start': '12deg', '--duration': '6s', '--delay': '0s' } as any}
      />
      <img 
        src="/stickers/cats.png" 
        alt="" 
        className="absolute max-w-[85px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ top: '12%', right: '5%', '--rotate-start': '-6deg', '--duration': '5s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/star.png" 
        alt="" 
        className="absolute max-w-[65px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ bottom: '15%', left: '8%', '--rotate-start': '-12deg', '--duration': '7s', '--delay': '2s' } as any}
      />
      <img 
        src="/stickers/flower1.png" 
        alt="" 
        className="absolute max-w-[80px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ bottom: '8%', right: '4%', '--rotate-start': '6deg', '--duration': '6.5s', '--delay': '0.5s' } as any}
      />
      <img 
        src="/stickers/cherry.png" 
        alt="" 
        className="absolute max-w-[60px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ top: '48%', left: '2%', '--rotate-start': '-3deg', '--duration': '5.5s', '--delay': '1.5s' } as any}
      />
      <img 
        src="/stickers/strawberry.png" 
        alt="" 
        className="absolute max-w-[68px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ top: '25%', right: '12%', '--rotate-start': '12deg', '--duration': '6s', '--delay': '2.5s' } as any}
      />
      <img 
        src="/stickers/miffy.png" 
        alt="" 
        className="absolute max-w-[72px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ bottom: '32%', right: '3%', '--rotate-start': '-6deg', '--duration': '7s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/star1.png" 
        alt="" 
        className="absolute max-w-[58px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ top: '65%', left: '6%', '--rotate-start': '25deg', '--duration': '5s', '--delay': '0s' } as any}
      />
      <img 
        src="/stickers/flower2.png" 
        alt="" 
        className="absolute max-w-[55px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ top: '38%', right: '18%', '--rotate-start': '-15deg', '--duration': '6.5s', '--delay': '3s' } as any}
      />
      <img 
        src="/stickers/hearts.png" 
        alt="" 
        className="absolute max-w-[63px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ bottom: '42%', left: '15%', '--rotate-start': '8deg', '--duration': '6s', '--delay': '2s' } as any}
      />
      <img 
        src="/stickers/heart1.png" 
        alt="" 
        className="absolute max-w-[50px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ top: '78%', right: '22%', '--rotate-start': '-25deg', '--duration': '7s', '--delay': '0.5s' } as any}
      />
      <img 
        src="/stickers/star2.png" 
        alt="" 
        className="absolute max-w-[56px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ bottom: '55%', left: '22%', '--rotate-start': '35deg', '--duration': '5.5s', '--delay': '1.5s' } as any}
      />
      <img 
        src="/stickers/flower.png" 
        alt="" 
        className="absolute max-w-[62px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ top: '90%', left: '45%', '--rotate-start': '-18deg', '--duration': '6s', '--delay': '2.5s' } as any}
      />
      <img 
        src="/stickers/star.png" 
        alt="" 
        className="absolute max-w-[54px] opacity-20 sticker-wiggle z-0 pointer-events-none"
        style={{ top: '3%', left: '50%', '--rotate-start': '22deg', '--duration': '7s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/cherry.png" 
        alt="" 
        className="absolute max-w-[58px] opacity-20 sticker-float z-0 pointer-events-none"
        style={{ bottom: '68%', right: '35%', '--rotate-start': '-8deg', '--duration': '5.5s', '--delay': '3s' } as any}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-screen p-4 gap-6 relative z-10 bg-transparent">
        
        {/* Instructional Text */}
        {!showAlert && !answered && (
          <div className="text-center mb-4 animate-fade-in">
            <p className="text-lg md:text-2xl font-mono tracking-wide text-[#6b6b6b] mb-2">
              Decorate your board!
            </p>
            <p className="text-sm md:text-base font-mono text-[#a8a8a8]">
              Drag stickers and move polaroids to create your scrapbook
            </p>
          </div>
        )}
        
        {/* Scrapbook Paper */}
        {/* Outer corkboard background */}
        <div
          className="w-full max-w-4xl flex items-center justify-center"
          style={{
            backgroundImage: `url('/bg/corkboard.png')`,
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            padding: '24px',
          }}
        >
          {/* Inner board area (smaller than corkboard) - this is the interactive surface */}
          <div
            ref={imagesContainerRef}
            className="relative w-full max-w-3xl aspect-[4/3] cursor-grab active:cursor-grabbing rounded-lg overflow-hidden bg-transparent"
            style={{ boxSizing: 'border-box' }}
          >
          
          {/* Alert Dialog - Positioned on corkboard */}
          {showAlert && !answered && (
            <div 
              ref={alertRef}
              onMouseDown={handleAlertMouseDown}
              className="absolute z-50 bg-[#f5f0e8] border-4 border-[#a8a8a8] rounded-sm shadow-2xl animate-scale-in cursor-move"
              style={{
                width: '280px',
                left: alertPosition.x || '50%',
                top: alertPosition.y || '50%',
                transform: alertPosition.x ? 'none' : 'translate(-50%, -50%)',
              }}
            >
              {/* Alert Header */}
              <div className="text-center py-2 px-3 border-b-2 border-[#a8a8a8]">
                <h2 className="text-xl font-mono tracking-widest text-[#ffc0cb]">
                  Alert
                </h2>
              </div>

              {/* Inner Content Box */}
              <div className="bg-white border-2 border-[#a8a8a8] rounded-sm p-3 m-2">
                {/* Letter Image */}
                <div className="flex justify-center mb-3">
                  <img 
                    src="/images/letter.png" 
                    alt="Letter" 
                    className="w-16 h-16 object-contain animate-float"
                    draggable={false}
                  />
                </div>

                {/* Question Text */}
                <p className="text-center text-sm font-mono tracking-wide text-[#b8b8b8] mb-3">
                  read your message?
                </p>

                {/* Playful Text */}
                {playfulText && (
                  <p className="text-center text-xs text-[#ffc0cb] font-mono animate-heartbeat mb-2">
                    {playfulText}
                    </p>
                  )}
                {!playfulText && isMobile && noClickCount > 0 && (
                  <p className="text-center text-xs text-[#ffc0cb] font-mono mb-2">
                    Come on, you know you want to...
                  </p>
                )}

                {/* Buttons */}
                <div className="flex flex-row gap-2 items-center justify-center w-full">
                  {/* YES Button */}
                  <button
                    ref={yesButtonRef as any}
                    onClick={handleYesClick}
                    style={{ transform: `scale(${yesScale})` }}
                    className="scrapbook-button px-4 py-2 bg-[#f5f0e8] text-[#b8b8b8] text-sm font-mono tracking-widest hover:bg-[#ebe6de] transition-all duration-200 border-2 border-[#d8d8d8] rounded-sm shadow-md hover:shadow-lg"
                  >
                    YES
                  </button>

                  {/* NO Button */}
                  {isMobile ? (
                    <button
                      ref={noButtonRef as any}
                      onClick={handleNoClick}
                      className="scrapbook-button px-4 py-2 bg-[#ffc0cb] text-[#b8b8b8] text-sm font-mono tracking-widest hover:bg-[#ffb0bb] transition-all duration-200 border-2 border-[#ffb0c0] rounded-sm shadow-md hover:shadow-lg"
                    >
                      NO
                    </button>
                  ) : (
                    <button
                      ref={noButtonRef as any}
                      onClick={handleNoClick}
                      style={{
                        position: 'relative',
                        transform: `translate(${noButtonX}px, ${noButtonY}px)`,
                      }}
                      className="scrapbook-button px-4 py-2 bg-[#ffc0cb] text-[#b8b8b8] text-sm font-mono tracking-widest hover:bg-[#ffb0bb] transition-all duration-200 border-2 border-[#ffb0c0] rounded-sm shadow-md hover:shadow-lg"
                    >
                      NO
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Polaroid Images */}
          {images.map((image) => (
            <div
              key={image.id}
              onMouseDown={(e) => handleImageMouseDown(e, image.id)}
              onPointerDown={(e) => handleImageMouseDown(e, image.id)}
              style={{
                transform: `translate(${image.x}px, ${image.y}px) rotate(${image.rotation}deg) scale(${image.scale})`,
                position: 'absolute',
                cursor: draggedImageId === image.id ? 'grabbing' : 'grab',
              }}
              className="select-none relative"
            >
              {/* Accessory (clip/pin/bow) */}
              {image.accessory && !image.accessory.isFalling && (
                <img
                  src={image.accessory.src}
                  alt="Accessory"
                  className={`absolute -top-2 md:-top-3 left-1/2 -translate-x-1/2 w-6 md:w-10 h-6 md:h-10 object-contain pointer-events-none z-10 ${
                    image.accessory.isAppearing ? 'accessory-appear' : ''
                  }`}
                  draggable={false}
                />
              )}
              
              {/* Falling accessory */}
              {image.accessory && image.accessory.isFalling && (
                <img
                  src={image.accessory.src}
                  alt="Falling Accessory"
                  className="absolute -top-2 md:-top-3 left-1/2 -translate-x-1/2 w-6 md:w-10 h-6 md:h-10 object-contain pointer-events-none z-10 accessory-fall"
                  draggable={false}
                />
              )}
              
              <div className="w-16 md:w-40 bg-white rounded-sm shadow-lg hover:shadow-xl transition-shadow p-0.5 md:p-2 relative">
                <div className="w-full h-18 md:h-32 overflow-hidden">
                  <img
                    src={image.src}
                    alt={`Memory ${image.id}`}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                <div className="mt-0.5 md:mt-2 px-1 md:px-2 text-center">
                  <p className="text-[8px] md:text-xs text-gray-400 font-semibold">Memory</p>
                </div>
              </div>
            </div>
          ))}

          {/* Placed Stickers */}
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              onMouseDown={(e) => handlePlacedStickerMouseDown(e, sticker.id)}
              onPointerDown={(e) => handlePlacedStickerMouseDown(e, sticker.id)}
              style={{
                transform: `translate(${sticker.x}px, ${sticker.y}px) rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
                position: 'absolute',
                cursor: draggedStickerId === sticker.id ? 'grabbing' : 'grab',
                touchAction: 'none',
              }}
              className="select-none"
            >
              <img
                src={sticker.src}
                alt="Sticker"
                className="w-20 h-20 md:w-28 md:h-28 object-contain"
                draggable={false}
              />
            </div>
          ))}
          </div>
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
            onPointerDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
            className="cursor-grab hover:scale-110 transition-transform active:cursor-grabbing relative"
            style={{ transform: `rotate(${(index % 2 === 0 ? -2 : 2)}deg)` }}
            title="Drag to paper"
          >
            <img
              src={stickerOption.src}
              alt="Sticker"
              className="w-full h-20 object-contain"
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
                onPointerDown={(e) => handleStickerMouseDown(e, stickerOption.src)}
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

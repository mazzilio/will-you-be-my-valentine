'use client'

import { useState, useEffect, useRef } from 'react'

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
          }}
          className="text-pink-400"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </div>
      ))}
    </div>
  )
}

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1518764222651-44a8bd0df309?w=300&h=300&fit=crop',
]

const playfulTexts = ['are you sure?', '>:(', 'no u', 'come on...', 'pretty please?']

export default function Page() {
  const [showIntro, setShowIntro] = useState(true)
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [valentineNote, setValentineNote] = useState('')
  const [personalNote, setPersonalNote] = useState('')
  const [hearts, setHearts] = useState<Heart[]>([])
  const [lastHeartTime, setLastHeartTime] = useState(0)
  const [noButtonPos, setNoButtonPos] = useState({ x: 0, y: 0 })
  const [yesScale, setYesScale] = useState(1)
  const [playfulText, setPlayfulText] = useState('')
  const [textIndex, setTextIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [noClickCount, setNoClickCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const noButtonRef = useRef<HTMLButtonElement>(null)
  const yesButtonRef = useRef<HTMLButtonElement>(null)
  const heartIdRef = useRef(0)

  // Load from localStorage
  useEffect(() => {
    const savedImages = localStorage.getItem('valentineImages')
    const savedValentineNote = localStorage.getItem('valentineNote')
    const savedPersonalNote = localStorage.getItem('personalNote')
    const hasSeenIntro = localStorage.getItem('hasSeenIntro')
    
    if (savedImages) setUploadedImages(JSON.parse(savedImages))
    if (savedValentineNote) setValentineNote(savedValentineNote)
    if (savedPersonalNote) setPersonalNote(savedPersonalNote)
    if (hasSeenIntro) setShowIntro(false)
  }, [])

  // Save to localStorage
  useEffect(() => {
    if (uploadedImages.length > 0) {
      localStorage.setItem('valentineImages', JSON.stringify(uploadedImages))
    }
  }, [uploadedImages])

  useEffect(() => {
    if (valentineNote) localStorage.setItem('valentineNote', valentineNote)
  }, [valentineNote])

  useEffect(() => {
    if (personalNote) localStorage.setItem('personalNote', personalNote)
  }, [personalNote])

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Heart animation
  useEffect(() => {
    const interval = setInterval(() => {
      setHearts(prev => prev
        .map(h => ({
          ...h,
          y: h.y - h.vy,
          x: h.x + h.vx,
          vy: h.vy + 0.03,
          opacity: h.opacity - 0.012,
          scale: h.scale + 0.004,
        }))
        .filter(h => h.opacity > 0)
      )
    }, 50)
    return () => clearInterval(interval)
  }, [])

  const createHeart = (x: number, y: number) => {
    setHearts(prev => [...prev, {
      id: heartIdRef.current++,
      x, y,
      vx: (Math.random() - 0.5) * 0.8,
      vy: Math.random() * 0.8 + 0.3,
      opacity: 1,
      scale: 1,
    }])
  }

  // Mouse tracking for hearts and button behavior
  useEffect(() => {
    if (isMobile || answered) return

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastHeartTime > 50) {
        createHeart(e.clientX, e.clientY)
        setLastHeartTime(now)
      }

      // No button runs away
      if (noButtonRef.current) {
        const rect = noButtonRef.current.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        const distance = Math.sqrt((e.clientX - centerX) ** 2 + (e.clientY - centerY) ** 2)

        if (distance < 150) {
          const angle = Math.atan2(centerY - e.clientY, centerX - e.clientX)
          let newX = Math.cos(angle) * 100
          let newY = Math.sin(angle) * 100

          const futureX = centerX + newX
          const futureY = centerY + newY

          if (futureX < 50 || futureX > window.innerWidth - 50 || futureY < 50 || futureY > window.innerHeight - 50) {
            newX = (Math.random() - 0.5) * (window.innerWidth - 200)
            newY = (Math.random() - 0.5) * (window.innerHeight - 200)
          }

          setNoButtonPos({ x: newX, y: newY })
        }
      }

      // Yes button grows
      if (yesButtonRef.current) {
        const rect = yesButtonRef.current.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        const distance = Math.sqrt((e.clientX - centerX) ** 2 + (e.clientY - centerY) ** 2)
        const scale = Math.max(1, 2 - distance / 300)
        setYesScale(scale)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [isMobile, answered, lastHeartTime])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(file => {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImages(prev => [...prev, event.target!.result as string])
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const handleSkipUpload = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    setShowIntro(false)
  }

  const handleContinueWithImages = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    setShowIntro(false)
  }

  const handleNoClick = () => {
    if (isMobile) {
      setNoClickCount(prev => prev + 1)
      setYesScale(1.5 + noClickCount * 0.5)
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

  if (showIntro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 flex items-center justify-center p-4">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Caveat:wght@400;700&display=swap');
          body { font-family: 'Patrick Hand', cursive; }
        `}</style>
        
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border-4 border-dashed border-pink-300 relative">
          <div className="absolute -top-6 -right-6 text-6xl animate-bounce">
            <img src="https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif" alt="Waving cat" className="w-20 h-20 rounded-full border-4 border-white shadow-lg" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-6 text-rose-600" style={{ fontFamily: 'Caveat, cursive' }}>
            Welcome!
          </h1>

          <p className="text-lg text-center mb-6 text-gray-700">
            Let&apos;s make this Valentine&apos;s special! Want to add your own photos to the scrapbook?
          </p>

          <div className="space-y-4">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-gradient-to-r from-pink-400 to-rose-400 text-white py-3 px-6 rounded-lg font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            >
              Upload Photos
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            {uploadedImages.length > 0 && (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">{uploadedImages.length} photo(s) uploaded!</p>
                <button
                  onClick={handleContinueWithImages}
                  className="w-full bg-gradient-to-r from-green-400 to-teal-400 text-white py-3 px-6 rounded-lg font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                >
                  Continue with My Photos
                </button>
              </div>
            )}

            <button
              onClick={handleSkipUpload}
              className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-all"
            >
              Use Default Images
            </button>
          </div>
        </div>
      </div>
    )
  }

  const imagesToUse = uploadedImages.length > 0 ? uploadedImages : DEFAULT_IMAGES

  if (answered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-100 to-red-100 flex items-center justify-center p-4 relative overflow-hidden">
        <FloatingHearts hearts={hearts} />
        
        {/* Dotted pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }} />

        <div className="relative z-10 text-center space-y-8 max-w-2xl">
          <style>{`
            @keyframes celebrate { 0%, 100% { transform: scale(1) rotate(0deg); } 50% { transform: scale(1.1) rotate(3deg); } }
            .celebrate { animation: celebrate 0.6s ease-in-out infinite; }
          `}</style>

          <h1 className="celebrate text-7xl font-bold text-red-600" style={{ fontFamily: 'Caveat, cursive', textShadow: '3px 3px 0 rgba(0,0,0,0.1)' }}>
            Yes! 💕
          </h1>
          <p className="text-3xl text-rose-600 font-semibold" style={{ fontFamily: 'Patrick Hand, cursive' }}>
            You&apos;ve made me the happiest!
          </p>
          <div className="text-xl text-rose-700" style={{ fontFamily: 'Patrick Hand, cursive' }}>
            <p>Looking forward to</p>
            <p>spending Valentine&apos;s Day with you 💗</p>
          </div>

          {/* Scattered decorative elements */}
          <div className="absolute top-10 left-10 text-5xl opacity-60">🌹</div>
          <div className="absolute top-20 right-20 text-4xl opacity-60">💐</div>
          <div className="absolute bottom-20 left-20 text-5xl opacity-60">✨</div>
          <div className="absolute bottom-10 right-10 text-4xl opacity-60">💖</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-pink-50 to-blue-50 relative overflow-y-auto">
      <FloatingHearts hearts={hearts} />
      
      {/* Dotted grid background */}
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'radial-gradient(circle, #cbd5e0 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Caveat:wght@400;700&family=Shadows+Into+Light&display=swap');
        
        .handwritten { font-family: 'Caveat', cursive; }
        .notebook { font-family: 'Patrick Hand', cursive; }
        .doodle { font-family: 'Shadows Into+Light', cursive; }
        
        .lined-paper {
          background-image: 
            linear-gradient(transparent, transparent 23px, #e8d7c3 23px, #e8d7c3 24px),
            linear-gradient(90deg, #d4a574 1px, transparent 1px);
          background-size: 100% 24px, 40px 100%;
          background-position: 0 0, 0 0;
        }

        .tape-top {
          position: relative;
        }
        
        .tape-top::before {
          content: '';
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%) rotate(-2deg);
          width: 120px;
          height: 20px;
          background: rgba(255, 220, 180, 0.6);
          border: 1px solid rgba(200, 170, 140, 0.3);
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .polaroid-pin {
          filter: drop-shadow(2px 4px 6px rgba(0,0,0,0.2));
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-8">
        {/* Scattered uploaded images as polaroids */}
        {imagesToUse.map((src, index) => {
          const positions = [
            { top: '8%', left: '5%', rotation: -8 },
            { top: '12%', right: '8%', rotation: 12 },
            { top: '25%', left: '10%', rotation: -5 },
            { top: '60%', right: '5%', rotation: 6 },
            { top: '70%', left: '8%', rotation: -10 },
          ]
          const pos = positions[index % positions.length]

          return (
            <div
              key={index}
              className="absolute polaroid-pin hidden md:block"
              style={{
                ...pos,
                transform: `rotate(${pos.rotation}deg)`,
              }}
            >
              <div className="bg-white p-3 pb-12 shadow-xl" style={{ width: '180px' }}>
                <img src={src} alt={`Memory ${index + 1}`} className="w-full h-40 object-cover" />
                <p className="text-center mt-2 text-sm text-gray-500 notebook">{`${index + 1}`}</p>
              </div>
            </div>
          )
        })}

        {/* Main content area */}
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Valentine Note Card */}
          <div className="relative tape-top">
            <div className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-lg p-6 shadow-lg border-4 border-white transform -rotate-1">
              <div className="absolute top-4 right-4 text-3xl">💕</div>
              <h2 className="text-2xl font-bold mb-4 text-rose-600 handwritten">My Valentine&apos;s Note for You:</h2>
              <textarea
                value={valentineNote}
                onChange={(e) => setValentineNote(e.target.value)}
                placeholder="Write your Valentine's message here... ✨"
                className="w-full h-32 bg-transparent border-2 border-dashed border-rose-300 rounded p-3 notebook text-lg resize-none focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Main Question */}
          <div className="text-center py-8">
            <h1 className="text-5xl md:text-6xl font-bold text-red-600 handwritten mb-6 animate-pulse">
              Will you be my Valentine?
            </h1>

            {playfulText && (
              <p className="text-2xl text-rose-500 font-semibold notebook mb-4">
                {playfulText}
              </p>
            )}
            {!playfulText && isMobile && noClickCount > 0 && (
              <p className="text-2xl text-rose-500 font-semibold notebook mb-4">
                Come on, you know you want to... 💕
              </p>
            )}

            {/* Buttons */}
            <div className="flex flex-col md:flex-row gap-6 items-center justify-center mt-8">
              <button
                ref={yesButtonRef}
                onClick={handleYesClick}
                style={{ transform: `scale(${yesScale})` }}
                className="px-10 py-4 bg-gradient-to-r from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white font-bold text-2xl rounded-2xl shadow-lg hover:shadow-2xl transition-all notebook border-4 border-red-500"
              >
                Yes 💕
              </button>

              {isMobile ? (
                <button
                  ref={noButtonRef}
                  onClick={handleNoClick}
                  className="px-8 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-xl rounded-2xl shadow-lg notebook border-4 border-blue-600"
                >
                  No
                </button>
              ) : (
                <button
                  ref={noButtonRef}
                  onClick={handleNoClick}
                  style={{ transform: `translate(${noButtonPos.x}px, ${noButtonPos.y}px)` }}
                  className="fixed px-8 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-xl rounded-2xl shadow-lg notebook border-4 border-blue-600"
                >
                  No
                </button>
              )}
            </div>
          </div>

          {/* Personal Notes Section */}
          <div className="relative tape-top">
            <div className="bg-amber-50 rounded-lg p-6 shadow-lg border-l-4 border-amber-400 transform rotate-1">
              <div className="absolute top-4 right-4 text-3xl">📝</div>
              <h2 className="text-2xl font-bold mb-4 text-amber-700 handwritten">Things I love about you:</h2>
              <textarea
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Add your personal thoughts here... 💭"
                className="w-full h-40 lined-paper bg-transparent border-2 border-dashed border-amber-300 rounded p-4 notebook text-lg resize-none focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Decorative doodles */}
          <div className="hidden md:block">
            <div className="absolute top-40 left-20 text-3xl opacity-40 transform -rotate-12">⭐</div>
            <div className="absolute top-60 right-32 text-4xl opacity-40 transform rotate-12">💫</div>
            <div className="absolute bottom-40 left-32 text-3xl opacity-40 transform rotate-6">💝</div>
            <div className="absolute bottom-60 right-20 text-4xl opacity-40 transform -rotate-6">🌸</div>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function HelloPage() {
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const [hasDefaults, setHasDefaults] = useState(false)

  useEffect(() => {
    const savedImages = localStorage.getItem('valentineImages')
    if (savedImages) {
      try {
        const parsed: string[] = JSON.parse(savedImages)
        // Only treat data URLs (user uploads) as "uploadedImages" so remote defaults don't show here
        const userImages = parsed.filter((src) => typeof src === 'string' && src.startsWith('data:'))
        if (userImages.length > 0) setUploadedImages(userImages)
      } catch (e) {
        console.error('Failed to parse savedImages', e)
      }
    }
  }, [])

  useEffect(() => {
    const defaults = localStorage.getItem('valentineDefaults')
    setHasDefaults(Boolean(defaults))
  }, [])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          const newImages = [...uploadedImages, event.target.result as string]
          setUploadedImages(newImages)
          localStorage.setItem('valentineImages', JSON.stringify(newImages))
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const handleRemoveImage = (index: number) => {
    const newImages = [...uploadedImages]
    newImages.splice(index, 1)
    setUploadedImages(newImages)

    if (newImages.length > 0) {
      localStorage.setItem('valentineImages', JSON.stringify(newImages))
    } else {
      localStorage.removeItem('valentineImages')
    }
  }

  const handleContinue = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    router.push('/will-you-be-my-valentine')
  }

  const handleUseDefaults = () => {
    const defaultImages = [
      'https://via.placeholder.com/280x280/FFB6C1/ffffff?text=Memory+1',
      'https://via.placeholder.com/280x280/98FF98/ffffff?text=Memory+2',
      'https://via.placeholder.com/280x280/ADD8E6/ffffff?text=Memory+3',
      'https://via.placeholder.com/280x280/FFDAB9/ffffff?text=Memory+4',
      'https://via.placeholder.com/280x280/FFD1DC/ffffff?text=Memory+5',
      'https://via.placeholder.com/280x280/E6E6FA/ffffff?text=Memory+6',
      'https://via.placeholder.com/280x280/FFE4B5/ffffff?text=Memory+7',
      'https://via.placeholder.com/280x280/F0E68C/ffffff?text=Memory+8',
      'https://via.placeholder.com/280x280/DDA0DD/ffffff?text=Memory+9',
      'https://via.placeholder.com/280x280/B0E0E6/ffffff?text=Memory+10',
    ]
    localStorage.setItem('valentineDefaults', JSON.stringify(defaultImages))
    localStorage.setItem('hasSeenIntro', 'true')
    router.push('/will-you-be-my-valentine')
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FFF8DC 0%, #FFE4E1 50%, #FFEFD5 100%)',
        backgroundImage: `
          repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px),
          repeating-linear-gradient(90deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)
        `
      }}
    >
      {/* Decorative sticker elements - scattered across entire page */}
      <img 
        src="/stickers/flower.png" 
        alt="" 
        className="absolute max-w-[70px] opacity-20 sticker-float z-0"
        style={{ top: '5%', left: '3%', '--rotate-start': '12deg', '--duration': '6s', '--delay': '0s' } as any}
      />
      <img 
        src="/stickers/cats.png" 
        alt="" 
        className="absolute max-w-[85px] opacity-20 sticker-wiggle z-0"
        style={{ top: '12%', right: '5%', '--rotate-start': '-6deg', '--duration': '5s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/star.png" 
        alt="" 
        className="absolute max-w-[65px] opacity-20 sticker-float z-0"
        style={{ bottom: '15%', left: '8%', '--rotate-start': '-12deg', '--duration': '7s', '--delay': '2s' } as any}
      />
      <img 
        src="/stickers/flower1.png" 
        alt="" 
        className="absolute max-w-[80px] opacity-20 sticker-wiggle z-0"
        style={{ bottom: '8%', right: '4%', '--rotate-start': '6deg', '--duration': '6.5s', '--delay': '0.5s' } as any}
      />
      <img 
        src="/stickers/cherry.png" 
        alt="" 
        className="absolute max-w-[60px] opacity-20 sticker-float z-0"
        style={{ top: '48%', left: '2%', '--rotate-start': '-3deg', '--duration': '5.5s', '--delay': '1.5s' } as any}
      />
      <img 
        src="/stickers/strawberry.png" 
        alt="" 
        className="absolute max-w-[68px] opacity-20 sticker-wiggle z-0"
        style={{ top: '25%', right: '12%', '--rotate-start': '12deg', '--duration': '6s', '--delay': '2.5s' } as any}
      />
      <img 
        src="/stickers/miffy.png" 
        alt="" 
        className="absolute max-w-[72px] opacity-20 sticker-float z-0"
        style={{ bottom: '32%', right: '3%', '--rotate-start': '-6deg', '--duration': '7s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/star1.png" 
        alt="" 
        className="absolute max-w-[58px] opacity-20 sticker-wiggle z-0"
        style={{ top: '65%', left: '6%', '--rotate-start': '25deg', '--duration': '5s', '--delay': '0s' } as any}
      />
      <img 
        src="/stickers/flower2.png" 
        alt="" 
        className="absolute max-w-[55px] opacity-20 sticker-float z-0"
        style={{ top: '38%', right: '18%', '--rotate-start': '-15deg', '--duration': '6.5s', '--delay': '3s' } as any}
      />
      <img 
        src="/stickers/hearts.png" 
        alt="" 
        className="absolute max-w-[63px] opacity-20 sticker-wiggle z-0"
        style={{ bottom: '42%', left: '15%', '--rotate-start': '8deg', '--duration': '6s', '--delay': '2s' } as any}
      />
      <img 
        src="/stickers/heart1.png" 
        alt="" 
        className="absolute max-w-[50px] opacity-20 sticker-float z-0"
        style={{ top: '78%', right: '22%', '--rotate-start': '-25deg', '--duration': '7s', '--delay': '0.5s' } as any}
      />
      <img 
        src="/stickers/star2.png" 
        alt="" 
        className="absolute max-w-[56px] opacity-20 sticker-wiggle z-0"
        style={{ bottom: '55%', left: '22%', '--rotate-start': '35deg', '--duration': '5.5s', '--delay': '1.5s' } as any}
      />
      <img 
        src="/stickers/flower.png" 
        alt="" 
        className="absolute max-w-[62px] opacity-20 sticker-float z-0"
        style={{ top: '90%', left: '45%', '--rotate-start': '-18deg', '--duration': '6s', '--delay': '2.5s' } as any}
      />
      <img 
        src="/stickers/star.png" 
        alt="" 
        className="absolute max-w-[54px] opacity-20 sticker-wiggle z-0"
        style={{ top: '3%', left: '50%', '--rotate-start': '22deg', '--duration': '7s', '--delay': '1s' } as any}
      />
      <img 
        src="/stickers/cherry.png" 
        alt="" 
        className="absolute max-w-[58px] opacity-20 sticker-float z-0"
        style={{ bottom: '68%', right: '35%', '--rotate-start': '-8deg', '--duration': '5.5s', '--delay': '3s' } as any}
      />

      <div className="max-w-3xl w-full text-center space-y-8 relative z-10">
        {/* Waving Cat with Polaroid Frame */}
        <div className="flex justify-center mb-8">
          <div 
            className="bg-white p-3 shadow-2xl transform hover:rotate-2 transition-transform"
            style={{ paddingBottom: '40px' }}
          >
            <img
              src="https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif"
              alt="Waving cat"
              className="w-48 h-48 object-contain"
            />
            <p className="text-center text-sm text-gray-400 mt-2" style={{ fontFamily: 'Caveat, cursive' }}>
              Wave hello!
            </p>
          </div>
        </div>

        {/* Title with handwritten style */}
        <h1 
          className="text-5xl md:text-6xl font-bold text-rose-600 transform -rotate-1"
          style={{ 
            fontFamily: 'Caveat, cursive',
            textShadow: '2px 2px 0px rgba(0,0,0,0.05)'
          }}
        >
          Hello! Let's Create Your Valentine
        </h1>

        {/* Upload Section - Window Style */}
        <div 
          className="w-full max-w-2xl mx-auto bg-[#d8b5e8] border-4 border-[#6b4d7a] rounded-lg shadow-[8px_8px_0px_rgba(0,0,0,0.3)] relative"
        >
          {/* Title Bar */}
          <div className="bg-[#d8b5e8] border-b-4 border-[#6b4d7a] rounded-t-md p-3 flex items-center gap-2">
            {/* Window Buttons */}
            <div className="flex gap-2">
              <div className="w-4 h-4 rounded-full bg-[#ff6b6b] border-2 border-[#cc5555]"></div>
              <div className="w-4 h-4 rounded-full bg-[#f9e65c] border-2 border-[#c7b749]"></div>
              <div className="w-4 h-4 rounded-full bg-[#5cdb5c] border-2 border-[#49af49]"></div>
            </div>
            {/* Upload Photos Title */}
            <h2 className="text-sm md:text-3xl font-mono tracking-widest text-[#2d1f3d] flex-1 text-center -ml-8 md:-ml-16">
              UPLOAD PHOTOS
            </h2>
          </div>

          {/* Inner Content Area */}
          <div className="bg-[#fffbea] p-6 md:p-8 rounded-b-md">
            {/* Camera Icon */}
            <div className="flex justify-center mb-6">
              <div 
                className="cursor-pointer hover:scale-105 transition-transform"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg 
                  width="100" 
                  height="80" 
                  viewBox="0 0 100 80" 
                  className="drop-shadow-lg"
                >
                  <rect 
                    x="10" 
                    y="20" 
                    width="80" 
                    height="50" 
                    rx="6" 
                    fill="#ffc0cb" 
                    stroke="#d8a0b0" 
                    strokeWidth="3"
                  />
                  <rect 
                    x="35" 
                    y="10" 
                    width="30" 
                    height="15" 
                    rx="4" 
                    fill="#ffc0cb" 
                    stroke="#d8a0b0" 
                    strokeWidth="3"
                  />
                  <circle 
                    cx="50" 
                    cy="45" 
                    r="15" 
                    fill="white" 
                    stroke="#d8a0b0" 
                    strokeWidth="3"
                  />
                  <circle 
                    cx="50" 
                    cy="45" 
                    r="10" 
                    fill="#d8a0b0"
                  />
                  <circle 
                    cx="75" 
                    cy="30" 
                    r="4" 
                    fill="white"
                  />
                </svg>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Upload Message */}
            <p className="text-center text-xl md:text-2xl font-mono tracking-wide text-[#6b6b6b] mb-6">
              add your special photos?
            </p>

            {uploadedImages.length > 0 && (
              <div className="mb-6">
                <p className="text-center text-lg font-mono text-[#d8a0b0] mb-4">
                  {uploadedImages.length} photo{uploadedImages.length !== 1 ? 's' : ''} uploaded!
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {uploadedImages.map((img, idx) => (
                    <div 
                      key={idx} 
                      className="relative bg-white p-2 shadow-[4px_4px_0px_rgba(0,0,0,0.2)] border-3 border-[#d8d8d8]"
                    >
                      <button
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="absolute -top-2 -right-2 w-7 h-7 bg-[#ff6b6b] text-white rounded-sm flex items-center justify-center text-xs font-mono font-bold hover:bg-[#ff5555] transition shadow-md"
                      >
                        X
                      </button>

                      <img 
                        src={img} 
                        alt={`Upload ${idx + 1}`} 
                        className="w-20 h-20 object-cover" 
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => (uploadedImages.length > 0 || hasDefaults) && handleContinue()}
                disabled={!(uploadedImages.length > 0 || hasDefaults)}
                className="px-8 py-4 bg-[#ffc0cb] text-[#2d1f3d] text-xl font-mono tracking-widest font-bold hover:bg-[#ffb0bb] transition-all duration-200 border-3 border-[#d8a0b0] rounded-md shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:shadow-[6px_6px_0px_rgba(0,0,0,0.2)] hover:translate-x-[-2px] hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed active:shadow-[2px_2px_0px_rgba(0,0,0,0.2)] active:translate-x-[2px] active:translate-y-[2px]"
              >
                CONTINUE
              </button>

              <button
                onClick={handleUseDefaults}
                className="px-8 py-4 bg-[#fff9d4] text-[#2d1f3d] text-xl font-mono tracking-widest font-bold hover:bg-[#fff5c0] transition-all duration-200 border-3 border-[#d8ca8e] rounded-md shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:shadow-[6px_6px_0px_rgba(0,0,0,0.2)] hover:translate-x-[-2px] hover:translate-y-[-2px] active:shadow-[2px_2px_0px_rgba(0,0,0,0.2)] active:translate-x-[2px] active:translate-y-[2px]"
              >
                USE DEFAULTS
              </button>
            </div>
          </div>
        </div>

        <style jsx global>{`
          @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
        `}</style>
      </div>
    </div>
  )
}

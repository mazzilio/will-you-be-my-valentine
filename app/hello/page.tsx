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
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 text-4xl opacity-20">✿</div>
      <div className="absolute top-20 right-20 text-5xl opacity-20">💕</div>
      <div className="absolute bottom-20 left-20 text-4xl opacity-20">✨</div>
      <div className="absolute bottom-10 right-10 text-5xl opacity-20">🌸</div>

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

        <p className="text-2xl md:text-3xl text-gray-700" style={{ fontFamily: 'Caveat, cursive' }}>
          Want to add your own special photos?
        </p>

        {/* Upload Section with scrapbook styling */}
        <div 
          className="bg-amber-50 rounded-lg p-8 shadow-2xl border-4 border-white relative"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)'
          }}
        >
          {/* Washi tape decoration */}
          <div className="absolute -top-3 left-10 w-20 h-6 bg-pink-200 opacity-60 transform -rotate-12" />
          <div className="absolute -top-3 right-10 w-20 h-6 bg-blue-200 opacity-60 transform rotate-12" />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="hidden"
          />
          
          <div
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer hover:scale-105 transition-transform"
          >
            <img
              src="https://via.placeholder.com/300x120/FFB6C1/ffffff?text=Upload+Your+Photos+%F0%9F%93%B7"
              alt="Upload"
              className="w-full max-w-md mx-auto rounded-lg shadow-lg border-4 border-white"
              draggable={false}
            />
          </div>

          {uploadedImages.length > 0 && (
            <div className="mt-6">
              <p className="text-green-600 font-bold mb-4 text-xl" style={{ fontFamily: 'Caveat, cursive' }}>
                {uploadedImages.length} photo{uploadedImages.length !== 1 ? 's' : ''} uploaded!
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                {uploadedImages.map((img, idx) => (
                  <div 
                    key={idx} 
                    className="relative bg-white p-2 shadow-lg transform hover:scale-110 transition-transform"
                    style={{ 
                      transform: `rotate(${(idx % 2 === 0 ? -3 : 3)}deg)`,
                      paddingBottom: '30px'
                    }}
                  >
                    <button
                      onClick={() => handleRemoveImage(idx)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute -top-2 -right-2 w-7 h-7 md:w-8 md:h-8 bg-pink-300 text-white rounded-full flex items-center justify-center shadow-md hover:bg-pink-400 transition"
                      style={{ fontFamily: 'Caveat, cursive' }}
                    >
                      ✕
                    </button>

                    <img 
                      src={img} 
                      alt={`Upload ${idx + 1}`} 
                      className="w-20 h-20 object-cover rounded-sm" 
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons as circular images */}
        <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
          <div
            onClick={() => (uploadedImages.length > 0 || hasDefaults) && handleContinue()}
            aria-disabled={!(uploadedImages.length > 0 || hasDefaults)}
            className={`cursor-pointer hover:scale-110 transition-transform ${!(uploadedImages.length > 0 || hasDefaults) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <img
              src="https://via.placeholder.com/180x180/FF69B4/ffffff?text=Continue+%E2%9E%A1%EF%B8%8F"
              alt="Continue"
              className="w-36 h-36 md:w-44 md:h-44 rounded-full shadow-2xl border-4 border-white"
              draggable={false}
            />
          </div>

          <div
            onClick={handleUseDefaults}
            className="cursor-pointer hover:scale-110 transition-transform"
          >
            <img
              src="https://via.placeholder.com/180x180/87CEEB/ffffff?text=Use+Defaults+%E2%9C%A8"
              alt="Use defaults"
              className="w-36 h-36 md:w-44 md:h-44 rounded-full shadow-2xl border-4 border-white"
              draggable={false}
            />
          </div>
        </div>

        <style jsx global>{`
          @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
        `}</style>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function HelloPage() {
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const savedImages = localStorage.getItem('valentineImages')
    if (savedImages) setUploadedImages(JSON.parse(savedImages))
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

  const handleContinue = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    router.push('/will-you-be-my-valentine')
  }

  const handleUseDefaults = () => {
    localStorage.setItem('hasSeenIntro', 'true')
    router.push('/will-you-be-my-valentine')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        {/* Waving Cat GIF */}
        <div className="flex justify-center mb-8">
          <img
            src="https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif"
            alt="Waving cat"
            className="w-48 h-48 object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-6xl font-bold text-rose-600" style={{ fontFamily: 'Caveat, cursive' }}>
          Hello! Let's Create Your Valentine
        </h1>

        <p className="text-xl md:text-2xl text-gray-700" style={{ fontFamily: 'Caveat, cursive' }}>
          Want to add your own special photos?
        </p>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border-4 border-dashed border-pink-300">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="hidden"
          />
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-4 px-6 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
            style={{ fontFamily: 'Caveat, cursive', fontSize: '1.5rem' }}
          >
            Upload Your Photos
          </button>

          {uploadedImages.length > 0 && (
            <div className="mt-6">
              <p className="text-green-600 font-semibold mb-3">
                {uploadedImages.length} photo{uploadedImages.length !== 1 ? 's' : ''} uploaded!
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {uploadedImages.map((img, idx) => (
                  <div key={idx} className="w-20 h-20 rounded-lg overflow-hidden border-2 border-pink-300 shadow-md">
                    <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <button
            onClick={handleContinue}
            disabled={uploadedImages.length === 0}
            className="px-8 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-200 disabled:cursor-not-allowed"
            style={{ fontFamily: 'Caveat, cursive', fontSize: '1.3rem' }}
          >
            Continue with My Photos
          </button>
          
          <button
            onClick={handleUseDefaults}
            className="px-8 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
            style={{ fontFamily: 'Caveat, cursive', fontSize: '1.3rem' }}
          >
            Use Default Photos
          </button>
        </div>

        <style jsx global>{`
          @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
        `}</style>
      </div>
    </div>
  )
}

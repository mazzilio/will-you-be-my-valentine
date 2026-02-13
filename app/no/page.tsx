'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function NoPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col items-center justify-center p-4">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Creepster&family=Caveat:wght@700&display=swap');
        
        @keyframes glare {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
        
        .menacing-text {
          font-family: 'Caveat', cursive;
          animation: glare 2s ease-in-out infinite;
        }
      `}</style>

      <div className="text-center space-y-8 max-w-2xl">
        {/* Menacing Cat Image */}
        <div className="relative">
          <img
            src="https://i.imgflip.com/4/2hgfw.jpg"
            alt="Menacing cat"
            className="w-64 h-64 md:w-80 md:h-80 mx-auto rounded-2xl shadow-2xl object-cover border-4 border-red-600"
          />
        </div>

        {/* Wrong Answer Text */}
        <div className="space-y-4">
          <h1 className="menacing-text text-5xl md:text-7xl font-bold text-red-500">
            Wrong Answer
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 font-semibold">
            There is only one correct choice...
          </p>
        </div>

        {/* Try Again Button */}
        <button
          onClick={() => router.push('/will-you-be-my-valentine')}
          className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xl rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer hover:scale-105 border-2 border-red-800"
          style={{ fontFamily: 'Caveat, cursive' }}
        >
          Try Again (Choose Wisely)
        </button>
      </div>
    </div>
  )
}
